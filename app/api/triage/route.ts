import { NextResponse } from "next/server";
import { z } from "zod";
import { complete, extractJson } from "@/lib/ai";
import { createAnonAuthClient, createServiceClient, getUserFromRequest, hasServiceRoleKey } from "@/lib/serverAuth";
import { searchDoctors, logClinicalAudit } from "@/lib/clinical";
import { runPresenceSweep } from "@/lib/presenceSweep";
import { CLINICAL_DISCLAIMER } from "@/lib/clinicalSafety";
import { FALLBACK_SPECIALTY, TRIAGE_SYSTEM, normalizeTriage, triageSafetyNet, type TriageResult } from "@/lib/triage";
import { enforceRateLimit, rateLimited } from "@/lib/rateLimit";

export const maxDuration = 60;

const schema = z.object({ symptoms: z.string().trim().min(3, "Describe your symptoms.").max(2000) });
// Signed-out visitors get a shorter limit on text length and a tight per-IP rate limit (paid AI call).
const ANON_MAX_CHARS = 1000;
const ANON_LIMIT = 5;
const ANON_WINDOW_SEC = 600;

export async function POST(request: Request) {
  const auth = await getUserFromRequest(request);
  if (auth) {
    const limited = rateLimited(await enforceRateLimit(request, { name: "triage", limit: 20, windowSec: 3600, userId: auth.user.id }));
    if (limited) return limited;
  } else {
    const limited = rateLimited(await enforceRateLimit(request, { name: "triage-anon", limit: ANON_LIMIT, windowSec: ANON_WINDOW_SEC }));
    if (limited) return limited;
  }
  // Signed-out: read-only access to the same public, verified-doctor data that /doctors already shows.
  const db = auth ? auth.db : hasServiceRoleKey() ? createServiceClient() : createAnonAuthClient();
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request." }, { status: 400 });
  if (!auth && parsed.data.symptoms.length > ANON_MAX_CHARS) {
    return NextResponse.json({ error: `Please keep it under ${ANON_MAX_CHARS} characters, or sign in to write more.` }, { status: 400 });
  }
  const { symptoms } = parsed.data;

  // Deterministic net first: an emergency never waits on (or depends on) the model.
  const safetyNet = triageSafetyNet(symptoms);
  let triage: TriageResult;
  if (safetyNet) {
    triage = normalizeTriage(
      {
        specialty: FALLBACK_SPECIALTY,
        summary: "Your symptoms may be a medical emergency. Please get help right now.",
        red_flags: [],
      },
      safetyNet
    );
  } else {
    try {
      const raw = await complete({ system: TRIAGE_SYSTEM, content: symptoms, maxTokens: 700, fast: true });
      triage = normalizeTriage(extractJson(raw), null);
    } catch {
      return NextResponse.json({ error: "Could not analyse symptoms right now. Please try again." }, { status: 502 });
    }
  }

  // Audit entry holds no symptom text or identity.
  await logClinicalAudit(db, null, null, "ai", "symptom_triage", { urgency: triage.urgency, specialty: triage.specialty, safety_net: safetyNet, anonymous: !auth }).catch(() => undefined);

  if (triage.urgency === "emergency") {
    return NextResponse.json({ triage, emergency: true, disclaimer: CLINICAL_DISCLAIMER, doctors: [] });
  }

  if (auth) await runPresenceSweep().catch(() => undefined);
  let doctors = await searchDoctors(db, { specialization: triage.specialty });
  let matched_specialty = triage.specialty;
  if (!doctors.length && triage.specialty !== FALLBACK_SPECIALTY) {
    doctors = await searchDoctors(db, { specialization: FALLBACK_SPECIALTY });
    matched_specialty = FALLBACK_SPECIALTY;
  }
  return NextResponse.json({ triage, emergency: false, matched_specialty, doctors, disclaimer: CLINICAL_DISCLAIMER });
}
