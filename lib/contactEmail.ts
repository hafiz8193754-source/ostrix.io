// Email notification for new contact-form messages, sent through the Resend
// HTTP API (no SDK needed). Server-only: the recipient and API key never
// reach the browser.

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_NOTIFY_EMAIL = "hafiz8193754@gmail.com";
// doctiva.health is not verified in Resend; adilflow.com is the verified
// sending domain on the account. Override with CONTACT_FROM_EMAIL.
const DEFAULT_FROM = "Doctiva Website <notifications@adilflow.com>";
const ADMIN_URL = "https://doctiva.health/admin";

export interface ContactNotification {
  name: string;
  email: string;
  phone?: string | null;
  topic: string;
  topicLabel?: string;
  message: string;
  createdAt?: Date;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatPkt(date: Date): string {
  return (
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " PKT"
  );
}

export function buildContactEmail(n: ContactNotification) {
  const when = formatPkt(n.createdAt ?? new Date());
  const topic = n.topicLabel || n.topic;
  const rows: [string, string][] = [
    ["Name", n.name],
    ["Email", n.email],
    ["Phone", n.phone || "—"],
    ["Topic", topic],
    ["Time", when],
  ];
  const html = `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#0B1F3A;line-height:1.5">
<h2 style="margin:0 0 12px">New contact message on doctiva.health</h2>
<table cellpadding="6" style="border-collapse:collapse">
${rows.map(([k, v]) => `<tr><td style="color:#46586E;vertical-align:top"><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`).join("\n")}
</table>
<p style="color:#46586E;margin:16px 0 4px"><strong>Message</strong></p>
<div style="white-space:pre-wrap;border:1px solid #E2E8F0;border-radius:8px;padding:12px">${escapeHtml(n.message)}</div>
<p style="margin-top:16px"><a href="${ADMIN_URL}" style="color:#0E7490">Open doctiva.health/admin</a> to view and manage contact messages.</p>
<p style="color:#46586E;font-size:12px">Reply to this email to answer ${escapeHtml(n.name)} directly.</p>
</body></html>`;
  const text = [
    "New contact message on doctiva.health",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message:",
    n.message,
    "",
    `Open ${ADMIN_URL} to view and manage contact messages.`,
  ].join("\n");
  const safeName = n.name.replace(/[\r\n]+/g, " ").slice(0, 80);
  return { subject: `New Doctiva contact message: ${safeName} (${topic})`, html, text };
}

// Sends the notification. Never throws: returns the Resend id on success,
// or null when skipped or failed (the failure is logged without secrets).
export async function sendContactNotification(n: ContactNotification): Promise<string | null> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn("[contact] RESEND_API_KEY not set; notification email skipped.");
    return null;
  }
  const to = process.env.CONTACT_NOTIFY_EMAIL?.trim() || DEFAULT_NOTIFY_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const { subject, html, text } = buildContactEmail(n);
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: n.email, subject, html, text }),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
    if (!res.ok || !body.id) {
      console.error(`[contact] notification email failed: HTTP ${res.status} ${body.name || ""} ${body.message || ""}`.trim());
      return null;
    }
    console.info(`[contact] notification email sent: ${body.id}`);
    return body.id;
  } catch (e) {
    console.error("[contact] notification email error:", (e as Error).message);
    return null;
  }
}
