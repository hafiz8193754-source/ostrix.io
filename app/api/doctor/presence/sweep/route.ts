import { NextResponse } from "next/server";
import { runPresenceSweep } from "@/lib/presenceSweep";
import { hasServiceRoleKey, SERVER_NOT_CONFIGURED } from "@/lib/serverAuth";
import { cronAuthorized } from "@/lib/cronAuth";

export async function POST(request: Request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasServiceRoleKey()) return NextResponse.json({ error: SERVER_NOT_CONFIGURED }, { status: 503 });
  const result = await runPresenceSweep();
  return NextResponse.json(result);
}
