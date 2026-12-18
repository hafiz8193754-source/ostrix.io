import { NextResponse } from "next/server";
import { z } from "zod";
import { complete, extractJson } from "@/lib/ai";
import { createAnonAuthClient, createServiceClient, getUserFromRequest, hasServiceRoleKey } from "@/lib/serverAuth";
import { logClinicalAudit } from "@/lib/clinical";
import { findDoctorsNamedIn, matchDoctorsForMessage } from "@/lib/doctorMatch";
import { routeByKeywords, specializationLabel } from "@/lib/routing";
import { specialtyLabel } from "@/lib/specialtyMatch";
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
  let nameSearch: { ids: string[]; nameOnly: boolean } | undefined;
  if (safetyNet) {
    triage = normalizeTriage(
      {
        specialty: FALLBACK_SPECIALTY,
        summary: "Your symptoms may be a medical emergency. Please get help right now.",
        red_flags: [],
      },
      safetyNet
    );
  } else if ((nameSearch = await findDoctorsNamedIn(db, symptoms)).nameOnly && nameSearch.ids.length) {
    // The patient only typed a doctor's name ("Dr Ifrah Ashraf"): no symptoms to analyse, so skip the AI call.
    triage = normalizeTriage({ specialty: FALLBACK_SPECIALTY, urgency: "routine", summary: "Showing the doctor you searched for.", red_flags: [] }, null);
  } else {
    try {
      const raw = await complete({ system: TRIAGE_SYSTEM, content: symptoms, maxTokens: 700, fast: true });
      triage = normalizeTriage(extractJson(raw), null);
    } catch {
      // The model is unavailable: route by keywords (general physician when unclear) instead of failing the search.
      const route = routeByKeywords(symptoms);
      triage = normalizeTriage({ specialty: specializationLabel(route.specialization), urgency: "routine", summary: route.reason, red_flags: [] }, null);
    }
  }

  // Audit entry holds no symptom text or identity.
  await logClinicalAudit(db, null, null, "ai", "symptom_triage", { urgency: triage.urgency, specialty: triage.specialty, safety_net: safetyNet, anonymous: !auth }).catch(() => undefined);

  if (triage.urgency === "emergency") {
    return NextResponse.json({ triage, emergency: true, disclaimer: CLINICAL_DISCLAIMER, doctors: [] });
  }

  if (auth) await runPresenceSweep().catch(() => undefined);
  // Verified doctors only (public_doctors): anyone named in the message first, then the recommended
  // specialty, then General Physicians as the fallback. searchDoctors accepts the label the AI returns.
  const match = await matchDoctorsForMessage(db, { text: symptoms, specialization: triage.specialty, nameSearch });
  // A pure name search shows just the doctor(s) asked for, under their own specialty.
  const nameOnly = match.name_only && match.named.length > 0;
  const doctors = nameOnly ? match.named : match.doctors;
  if (nameOnly) triage = { ...triage, specialty: specialtyLabel(match.named[0].specialization) };
  const matched_specialty = nameOnly ? triage.specialty : specialtyLabel(match.matched_specialty);
  return NextResponse.json({ triage, emergency: false, matched_specialty, doctors, disclaimer: CLINICAL_DISCLAIMER });
}
