import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

// Admin-only list of contact form messages. Uses the admin's own token, so the
// "Admins read contact messages" RLS policy is what allows the read.
export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const db = requireServiceClientSafe();
  if (!db) return NextResponse.json({ error: "Server not configured." }, { status: 503 });
  const status = new URL(request.url).searchParams.get("status");
  let query = db
    .from("contact_messages")
    .select("id, name, email, phone, topic, message, status, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status && ["new", "read", "resolved"].includes(status)) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Could not load messages." }, { status: 500 });
  const { count } = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new");
  return NextResponse.json({ messages: data || [], newCount: count ?? 0 });
}

import { hasServiceRoleKey, requireServiceClient } from "@/lib/serverAuth";
function requireServiceClientSafe() {
  return hasServiceRoleKey() ? requireServiceClient() : null;
}
