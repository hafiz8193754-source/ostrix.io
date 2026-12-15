import { NextResponse } from "next/server";
import { z } from "zod";
import { requireVerifiedDoctor } from "@/lib/doctorGuard";
import { saveDoctorSignature, storeDoctorSignature } from "@/lib/clinical";
import { pngDataUrlToBytes } from "@/lib/signatureStrokes";

// The doctor's reusable signature (private "signatures" bucket, folder = their user id).
const schema = z.object({
  signature_data: z.string().optional(),
  signature_path: z.string().trim().min(1).optional(),
});

// Short-lived signed link so the doctor's own browser can show their saved signature.
export async function GET(request: Request) {
  const guard = await requireVerifiedDoctor(request);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const path = guard.doctor.signature_url;
  if (!path) return NextResponse.json({ signature_url: null, signed_url: null });
  const { data, error } = await guard.db.storage.from("signatures").createSignedUrl(path, 300);
  if (error || !data?.signedUrl) return NextResponse.json({ signature_url: path, signed_url: null });
  return NextResponse.json({ signature_url: path, signed_url: data.signedUrl }, { headers: { "cache-control": "no-store" } });
}

// Save a drawn signature (PNG data URL) as the doctor's saved signature. The server does the upload.
export async function POST(request: Request) {
  const guard = await requireVerifiedDoctor(request);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  if (parsed.data.signature_data) {
    const png = pngDataUrlToBytes(parsed.data.signature_data);
    if (!png) return NextResponse.json({ error: "The signature must be a valid PNG image." }, { status: 400 });
    const path = await storeDoctorSignature(guard.db, guard.doctor.id, guard.user.id, png);
    if (!path) return NextResponse.json({ error: "Could not save the signature." }, { status: 500 });
    return NextResponse.json({ ok: true, signature_url: path });
  }

  // Legacy: the file was already uploaded. Only the doctor's own folder is accepted.
  const path = parsed.data.signature_path;
  if (!path || !path.startsWith(`${guard.user.id}/`) || path.includes("..")) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (!(await saveDoctorSignature(guard.db, guard.doctor.id, path))) return NextResponse.json({ error: "Could not save the signature." }, { status: 500 });
  return NextResponse.json({ ok: true, signature_url: path });
}
