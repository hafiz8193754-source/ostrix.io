import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { hasServiceRoleKey, requireServiceClient } from "@/lib/serverAuth";

const patchSchema = z.object({ status: z.enum(["new", "read", "resolved"]) });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const guard = await requireAdmin(request);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  if (!z.string().uuid().safeParse(params.id).success) return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  const parsed = patchSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (!hasServiceRoleKey()) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const { data, error } = await requireServiceClient()
    .from("contact_messages")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .select("id, status")
    .maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Could not update the message." }, { status: 500 });
  return NextResponse.json({ message: data });
}
