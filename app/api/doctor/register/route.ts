import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/serverAuth";
import { doctorRegisterSchema } from "@/lib/schemas";
import { createNotification } from "@/lib/notifications";
import { getDoctorByUserId, isPmdcNumberTaken, logDoctorVerification, registerDoctor } from "@/lib/clinical";
import { getOrCreateProfile } from "@/lib/profiles";
import { enforceRateLimit, rateLimited } from "@/lib/rateLimit";

function accountName(profileName: string | null | undefined, metadata: Record<string, unknown> | undefined, submitted: string | undefined): string {
  const known = String(profileName || metadata?.full_name || metadata?.name || metadata?.display_name || "").trim();
  return known || (submitted || "").trim();
}

export async function POST(request: Request) {
  const auth = await getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { user, db } = auth;
  const limited = rateLimited(await enforceRateLimit(request, { name: "doctor-register", limit: 5, windowSec: 3600, userId: user.id }));
  if (limited) return limited;

  const existing = await getDoctorByUserId(db, user.id);
  if (existing) return NextResponse.json({ error: "You already have a doctor profile." }, { status: 400 });

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (rawBody && typeof rawBody === "object") {
    delete (rawBody as Record<string, unknown>).pmdc_verified;
    delete (rawBody as Record<string, unknown>).registration_status;
    delete (rawBody as Record<string, unknown>).verified_at;
    delete (rawBody as Record<string, unknown>).verified_by;
    delete (rawBody as Record<string, unknown>).is_active;
    delete (rawBody as Record<string, unknown>).email;
  }

  const parsed = doctorRegisterSchema.safeParse(rawBody);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request." }, { status: 400 });

  const email = String(user.email || "").trim();
  if (!email) return NextResponse.json({ error: "Your account needs an email address before you can register." }, { status: 400 });

  let profileName: string | null = null;
  try {
    const profile = await getOrCreateProfile(db, user.id);
    profileName = profile.display_name;
  } catch {
    profileName = null;
  }
  const fullName = accountName(profileName, user.user_metadata as Record<string, unknown> | undefined, parsed.data.full_name);
  if (fullName.length < 2) return NextResponse.json({ error: "Enter your name." }, { status: 400 });

  if (await isPmdcNumberTaken(db, parsed.data.pmdc_number)) {
    return NextResponse.json(
      { error: "This registration number is already registered. Contact support if this is an error." },
      { status: 409 }
    );
  }

  const doctor = await registerDoctor(db, user.id, { ...parsed.data, full_name: fullName, email });
  if (!doctor) return NextResponse.json({ error: "Could not submit your registration. Please try again." }, { status: 500 });

  await logDoctorVerification(db, doctor.id, null, "pending", null);
  try {
    await createNotification(
      db,
      user.id,
      "registration_submitted",
      "Registration submitted",
      "Our team will verify your registration within 24-48 hours. You'll be notified once verified. Until then you can complete your profile but cannot accept patients or sign prescriptions.",
      "/doctor/dashboard"
    );
  } catch {
    // The doctor row already exists. A notification failure must not turn this into a 500.
  }

  return NextResponse.json({
    doctor_id: doctor.id,
    registration_status: doctor.registration_status,
    message:
      "Registration submitted. Our team will verify your registration within 24-48 hours. You'll be notified once verified. Until then you can complete your profile but cannot accept patients or sign prescriptions.",
  });
}
