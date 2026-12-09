// AI-calling helpers shared across doctor API routes — kept separate from
// lib/clinical.ts (pure DB access) and out of individual route.ts files
// (which should only export HTTP handlers) so summary/prescription generation
// logic isn't duplicated or cross-imported between route modules.
import type { SupabaseClient } from "@supabase/supabase-js";

import { complete, extractJson } from "@/lib/ai";
import { saveVisitSummary, logClinicalAudit } from "@/lib/clinical";
import type { PrescriptionData } from "@/types";

const SUMMARY_SYSTEM = `You are a medical documentation assistant. Based on the doctor's notes from a patient consultation, generate a structured visit summary. This is for the DOCTOR's records — it is not sent to the patient without doctor review.

Return ONLY valid JSON:
{
  "chief_complaint": "one sentence",
  "history_of_present_illness": "paragraph",
  "examination_findings": "what the doctor noted",
  "assessment": "doctor's clinical assessment",
  "plan": ["treatment plan items"],
  "medications_discussed": [{ "name": "...", "purpose": "..." }],
  "follow_up": "when and why",
  "red_flags_discussed": ["warning signs told to patient"]
}`;

export async function generateVisitSummary(db: SupabaseClient, consultationId: string, doctorNotes: string): Promise<unknown> {
  // Final clinical write-up stays on XAI_MODEL (grok-4.7 unless overridden).
  const raw = await complete({ system: SUMMARY_SYSTEM, content: doctorNotes, maxTokens: 1200 });
  const summary = extractJson(raw);
  await saveVisitSummary(db, consultationId, JSON.stringify(summary));
  await logClinicalAudit(db, consultationId, null, "ai", "visit_summary_generated", {});
  return summary;
}

const PRESCRIPTION_SYSTEM = `You are assisting a licensed doctor in Pakistan. From the patient's intake form (and the call transcript, visit summary and doctor's notes when available), draft a clear, professional prescription for the doctor to review.

CRITICAL RULES:
- This is ONLY a draft. The final decision and signature belong to the licensed doctor, who reviews and edits every field. It is never sent to a patient directly.
- Keep it practical: use commonly prescribed medicines that are readily available in Pakistan. Write the generic name with a common Pakistani brand in parentheses where helpful, e.g. "Paracetamol 500mg (Panadol)".
- Do NOT suggest rare, experimental, off-label or high-risk medicines. Never include controlled substances (Schedule H / narcotics, benzodiazepines) — if one seems indicated, say so in contraindication_flags instead.
- Dose for the patient's age and weight. If age or weight is missing and the dose depends on it (children, elderly), say so in information_to_ask.
- Respect the patient's allergies, current medicines and existing conditions: never suggest a drug they are allergic to; list every relevant interaction in drug_interaction_warnings and every contraindication (pregnancy, kidney/liver disease, age, etc.) in contraindication_flags.
- Use standard Pakistani prescription format: medicine, dosage, frequency, duration, instructions.
- Suggest tests only when they would change management.
- Red flags (emergency_instructions) must say clearly when the patient should go to hospital immediately.
- If the severity is high (8-10) or any symptom suggests an emergency, say so first in the diagnosis and in emergency_instructions.
- State uncertainty plainly. Never invent a detail the patient or doctor didn't actually give. Anything missing or unclear that the doctor should still ask the patient goes in information_to_ask (short questions).

Return ONLY valid JSON:
{
  "diagnosis": "...",
  "medications": [
    { "name": "generic name + strength (common Pakistani brand)", "dosage": "e.g. 500mg", "frequency": "e.g. 3 times daily", "duration": "e.g. 7 days",
      "route": "oral / topical / injection / etc", "instructions": "e.g. Take after meals with water", "quantity": 21, "warnings": ["specific warnings for this drug"] }
  ],
  "lab_tests": [{ "name": "...", "reason": "..." }],
  "advice": ["lifestyle/care advice items"],
  "follow_up": "when to come back",
  "emergency_instructions": "when to go to ER",
  "treatment_plan": "short step-by-step treatment plan for the doctor to review (rest, fluids, monitoring, when to escalate)",
  "drug_interaction_warnings": ["any interactions with existing medications"],
  "contraindication_flags": ["any flags based on patient profile, and anything uncertain that needs the doctor's attention"],
  "information_to_ask": ["questions the doctor should still ask the patient because the intake is insufficient"]
}`;

interface DraftContext {
  intakeSummary?: string | null;
  callTranscript?: string | null;
  visitSummary: string | null;
  doctorNotes: string | null;
  knownAllergies: string[];
  currentMedications: string[];
  patientAge: number | null;
  patientGender: string | null;
}

export async function generatePrescriptionDraft(ctx: DraftContext): Promise<PrescriptionData> {
  const content = [
    ctx.intakeSummary ? `Patient intake form:\n${ctx.intakeSummary}` : null,
    ctx.callTranscript ? `Call transcript: ${ctx.callTranscript}` : null,
    ctx.visitSummary ? `Visit summary: ${ctx.visitSummary}` : null,
    ctx.doctorNotes ? `Doctor's notes: ${ctx.doctorNotes}` : null,
    `Patient age: ${ctx.patientAge ?? "unknown"}, gender: ${ctx.patientGender ?? "unknown"}`,
    `Known allergies: ${ctx.knownAllergies.length ? ctx.knownAllergies.join(", ") : "none reported"}`,
    `Current medications: ${ctx.currentMedications.length ? ctx.currentMedications.join(", ") : "none reported"}`,
  ]
    .filter(Boolean)
    .join("\n");

  // Final prescription draft stays on XAI_MODEL. Studio intake uses XAI_FAST_MODEL.
  const raw = await complete({
    system: PRESCRIPTION_SYSTEM,
    content,
    maxTokens: 2000,
  });
  return normalizeDraft(extractJson<Partial<PrescriptionData>>(raw));
}

const strList = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => String(x ?? "").trim()).filter(Boolean) : []);
const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));

// The model's JSON is untrusted: coerce it into the exact shape the review UI and schema expect.
export function normalizeDraft(d: Partial<PrescriptionData>): PrescriptionData {
  return {
    diagnosis: str(d.diagnosis),
    medications: (Array.isArray(d.medications) ? d.medications : []).map((m) => ({
      name: str(m?.name),
      dosage: str(m?.dosage),
      frequency: str(m?.frequency),
      duration: str(m?.duration),
      route: str(m?.route) || "oral",
      instructions: str(m?.instructions),
      quantity: Number.isFinite(Number(m?.quantity)) ? Number(m?.quantity) : 1,
      warnings: strList(m?.warnings),
    })),
    lab_tests: (Array.isArray(d.lab_tests) ? d.lab_tests : []).map((t) => ({ name: str(t?.name), reason: str(t?.reason) })).filter((t) => t.name),
    advice: strList(d.advice),
    follow_up: str(d.follow_up),
    emergency_instructions: str(d.emergency_instructions),
    treatment_plan: d.treatment_plan ? str(d.treatment_plan) : undefined,
    drug_interaction_warnings: strList(d.drug_interaction_warnings),
    contraindication_flags: strList(d.contraindication_flags),
    information_to_ask: strList(d.information_to_ask),
  };
}

// True when a Grok (or fallback Claude) key is configured on the server.
export function aiConfigured(): boolean {
  return !!(process.env.XAI_API_KEY?.trim() || process.env.ANTHROPIC_API_KEY?.trim());
}
