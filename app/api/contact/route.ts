import { NextResponse } from "next/server";
import { z } from "zod";
import { hasServiceRoleKey, requireServiceClient } from "@/lib/serverAuth";
import { enforceRateLimit, rateLimited } from "@/lib/rateLimit";
import { CONTACT_TOPICS, CONTACT_TOPIC_VALUES } from "@/lib/contact";
import { sendContactNotification } from "@/lib/contactEmail";

// Per-email limit (the proxy in front of Vercel rotates the client IP, so an
// IP-only limit can be bypassed). Stored in api_rate_limits via the service role.
async function emailLimitExceeded(email: string, limit = 3, windowSec = 3600): Promise<boolean> {
  if (!hasServiceRoleKey()) return false;
  try {
    const db = requireServiceClient();
    const key = `contact:email:${email}`;
    const { data } = await db.from("api_rate_limits").select("hits, window_start").eq("bucket", key).maybeSingle();
    const now = Date.now();
    const start = data?.window_start ? new Date(data.window_start as string).getTime() : 0;
    const fresh = !data || now - start >= windowSec * 1000;
    if (!fresh && Number(data.hits) >= limit) return true;
    await db.from("api_rate_limits").upsert({ bucket: key, hits: fresh ? 1 : Number(data!.hits) + 1, window_start: fresh ? new Date(now).toISOString() : data!.window_start });
    return false;
  } catch {
    return false;
  }
}

const optionalText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().trim().max(max).optional());

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  phone: optionalText(30).refine((v) => !v || /^[+()\d\s-]{6,30}$/.test(v), "Please enter a valid phone number."),
  topic: z.enum(CONTACT_TOPIC_VALUES).default("general"),
  message: z.string().trim().min(10, "Please write a message of at least 10 characters.").max(3000, "Message is too long (max 3000 characters)."),
  // Honeypot: hidden from people, filled by bots.
  company: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  const limited = rateLimited(await enforceRateLimit(request, { name: "contact", limit: 5, windowSec: 600 }));
  if (limited) return limited;

  const parsed = contactSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the form." }, { status: 400 });

  // Bot caught: pretend success so it doesn't retry, but store nothing.
  if (parsed.data.company?.trim()) return NextResponse.json({ ok: true });

  if (await emailLimitExceeded(parsed.data.email.toLowerCase()))
    return NextResponse.json({ error: "You have sent several messages recently. Please wait a while, or use WhatsApp." }, { status: 429 });

  if (!hasServiceRoleKey()) return NextResponse.json({ error: "The contact form is not available right now. Please use WhatsApp or email." }, { status: 503 });

  const { name, email, phone, topic, message } = parsed.data;
  const db = requireServiceClient();
  const { data: saved, error } = await db
    .from("contact_messages")
    .insert({ name, email: email.toLowerCase(), phone: phone || null, topic, message })
    .select("created_at")
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not send your message. Please try again, or use WhatsApp or email." }, { status: 500 });

  // Notify the site owner by email. The message is already saved, so a
  // failed email is only logged and the visitor still gets a success.
  try {
    await sendContactNotification({
      name,
      email: email.toLowerCase(),
      phone: phone || null,
      topic,
      topicLabel: CONTACT_TOPICS.find((t) => t.value === topic)?.label,
      message,
      createdAt: saved?.created_at ? new Date(saved.created_at as string) : new Date(),
    });
  } catch (e) {
    console.error("[contact] notification email error:", (e as Error).message);
  }

  return NextResponse.json({ ok: true });
}
