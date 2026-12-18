import { NextResponse } from "next/server";
import { complete, extractJson } from "@/lib/ai";
import { getUserFromRequest } from "@/lib/serverAuth";
import { symptomAnalysisSchema } from "@/lib/schemas";
import { detectEmergency, firstAidFor, CLINICAL_DISCLAIMER } from "@/lib/clinicalSafety";
import { logClinicalAudit } from "@/lib/clinical";
import { matchDoctorsForMessage } from "@/lib/doctorMatch";
import { runPresenceSweep } from "@/lib/presenceSweep";
import type { SymptomAnalysis, Urgency } from "@/types";
import { ROUTING_SYSTEM, resolveRoute, DEFAULT_SPECIALIZATION } from "@/lib/routing";
import { triageSafetyNet } from "@/lib/triage";
import { enforceRateLimit, rateLimited } from "@/lib/rateLimit";

export const maxDuration = 90;

const SPECIALIZATIONS = [
  "general_physician", "cardiologist", "dermatologist", "orthopedic", "gynecologist",
  "pediatrician", "ent", "dentist", "ophthalmologist", "neurologist", "psychiatrist",
  "urologist", "pulmonologist", "gastroenterologist", "endocrinologist", "oncologist",
  "nephrologist", "rheumatologist", "emergency",
];

const DISPLAY_NAMES: Record<string, string> = {
  general_physician: "General Physician",
  cardiologist: "Cardiologist",
  dermatologist: "Dermatologist",
  orthopedic: "Orthopedic Surgeon",
  gynecologist: "Gynecologist",
  pediatrician: "Pediatrician",
  ent: "ENT Specialist",
  dentist: "Dentist",
  ophthalmologist: "Eye Specialist",
  neurologist: "Neurologist",
  psychiatrist: "Psychiatrist",
  urologist: "Urologist",
  pulmonologist: "Pulmonologist",
  gastroenterologist: "Gastroenterologist",
  endocrinologist: "Endocrinologist",
  oncologist: "Oncologist",
  nephrologist: "Nephrologist",
  rheumatologist: "Rheumatologist",
  emergency: "Emergency Medicine",
};

export async function POST(request: Request) {
  const auth = await getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const limited = rateLimited(await enforceRateLimit(request, { name: "doctor-analyze", limit: 30, windowSec: 3600, userId: auth.user.id }));
  if (limited) return limited;
  const { user, db } = auth;

  const body = await request.json();
  const parsed = symptomAnalysisSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request." }, { status: 400 });
  const { symptoms, patientAge, patientAgeMonths, patientGender, city } = parsed.data;

  // Emergency detection runs BEFORE any AI call — no delay when it matters.
  const detected = detectEmergency(symptoms);
  const safetyNet = detected.isEmergency ? null : triageSafetyNet(symptoms);
  const emergency = safetyNet
    ? { isEmergency: true, matchedKeyword: detected.matchedKeyword }
    : detected;
  const isInfantUnder3Months = patientAgeMonths !== undefined && patientAgeMonths < 3;
  if (emergency.isEmergency || isInfantUnder3Months) {
    await logClinicalAudit(db, null, null, "system", "emergency_detected", {
      symptoms,
      matchedKeyword: emergency.matchedKeyword,
      isInfantUnder3Months,
    });
    return NextResponse.json({
      emergency: true,
      matched_keyword: emergency.matchedKeyword,
      first_aid: isInfantUnder3Months && !emergency.matchedKeyword
        ? "Any symptom in an infant under 3 months old needs immediate medical attention — infants this young can deteriorate very quickly. Do not wait."
        : firstAidFor(emergency.matchedKeyword),
      important_note: CLINICAL_DISCLAIMER,
    });
  }

  // Instant routing: one message -> specialist + doctors. Never ask follow-up
  // questions. If the AI is slow/unavailable, fall back to keyword routing.
  let model: { specialization?: string; urgency?: Urgency; reason?: string } | null = null;
  try {
    const raw = await complete({ system: ROUTING_SYSTEM, content: symptoms, maxTokens: 200, fast: true });
    model = extractJson<{ specialization: string; urgency: Urgency; reason: string }>(raw);
  } catch {
    model = null;
  }
  const route = resolveRoute(symptoms, model);
  const specialization = route.specialization;
  const validUrgency: Urgency[] = ["routine", "soon", "urgent", "emergency"];
  let urgency: Urgency = model?.urgency && validUrgency.includes(model.urgency) ? model.urgency : "soon";
  if (patientAge !== undefined && patientAge < 5 && urgency === "routine") urgency = "urgent";

  const analysis: SymptomAnalysis = {
    specialization,
    urgency,
    reasoning: route.reason,
    questions_for_doctor: [],
    red_flags: [],
    disclaimer: CLINICAL_DISCLAIMER,
  };

  try {
    await runPresenceSweep();
  } catch {
    /* non-blocking */
  }
  // Verified doctors only: anyone named in the message first, then the specialty, then General Physicians.
  const match = await matchDoctorsForMessage(db, { text: symptoms, specialization, city });
  const matching_doctors = match.doctors;
  const fallback_to_general = matching_doctors.length > 0 && match.matched_specialty !== specialization && match.matched_specialty === DEFAULT_SPECIALIZATION;

  await logClinicalAudit(db, null, null, "ai", "symptom_analysis", { symptoms, patientAge, patientGender, analysis });

  return NextResponse.json({
    emergency: false,
    suggested_specialization: specialization,
    suggested_specialization_display: DISPLAY_NAMES[specialization] || specialization,
    urgency: analysis.urgency,
    reasoning: analysis.reasoning,
    important_note: CLINICAL_DISCLAIMER,
    questions_to_ask_doctor: [],
    red_flags: [],
    fallback_to_general,
    matching_doctors,
  });
}
