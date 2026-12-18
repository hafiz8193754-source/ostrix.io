import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppointmentIntake, Prescription, PrescriptionData } from "@/types";
import type { AppointmentIntakeInput } from "@/lib/schemas";

// Appointment statuses in which the patient may still fill or edit the intake.
export const INTAKE_EDITABLE_STATUSES = ["pending", "confirmed", "in_progress"] as const;

export const INTAKE_SELECT =
  "appointment_id, patient_id, doctor_id, age, gender, weight_kg, main_symptoms, duration, severity, existing_conditions, allergies, current_medicines, additional_notes, created_at, updated_at";

// RLS decides who sees it: only the patient and the assigned doctor.
export async function getIntake(db: SupabaseClient, appointmentId: string): Promise<AppointmentIntake | null> {
  const { data, error } = await db.from("appointment_intakes").select(INTAKE_SELECT).eq("appointment_id", appointmentId).maybeSingle();
  if (error || !data) return null;
  return normalizeIntake(data);
}

export async function listIntakes(db: SupabaseClient, appointmentIds: string[]): Promise<AppointmentIntake[]> {
  if (!appointmentIds.length) return [];
  const { data, error } = await db.from("appointment_intakes").select(INTAKE_SELECT).in("appointment_id", appointmentIds);
  if (error || !data) return [];
  return data.map(normalizeIntake);
}

function normalizeIntake(row: Record<string, unknown>): AppointmentIntake {
  return { ...(row as unknown as AppointmentIntake), weight_kg: row.weight_kg == null ? null : Number(row.weight_kg) };
}

// patient_id / doctor_id are filled by a DB trigger from the appointment.
export async function saveIntake(
  db: SupabaseClient,
  appointmentId: string,
  input: AppointmentIntakeInput,
  ids: { patient_id: string; doctor_id: string }
): Promise<AppointmentIntake | null> {
  const row = {
    appointment_id: appointmentId,
    patient_id: ids.patient_id,
    doctor_id: ids.doctor_id,
    age: input.age ?? null,
    gender: input.gender ?? null,
    weight_kg: input.weight_kg ?? null,
    main_symptoms: input.main_symptoms,
    duration: input.duration ?? null,
    severity: input.severity ?? null,
    existing_conditions: input.existing_conditions ?? null,
    allergies: input.allergies ?? null,
    current_medicines: input.current_medicines ?? null,
    additional_notes: input.additional_notes ?? null,
  };
  const { data, error } = await db.from("appointment_intakes").upsert(row, { onConflict: "appointment_id" }).select(INTAKE_SELECT).single();
  if (error || !data) return null;
  return normalizeIntake(data);
}

const dash = (v: string | number | null | undefined) => (v === null || v === undefined || v === "" ? "not provided" : String(v));

// Plain-text block given to the AI. Every field is listed, so "not provided"
// tells the model what the doctor still needs to ask.
export function formatIntakeForAI(intake: AppointmentIntake | null, fallbackSymptoms?: string | null): string {
  if (!intake) {
    return [
      "Structured intake form: NOT FILLED by the patient.",
      `Symptoms written at booking: ${dash(fallbackSymptoms)}`,
    ].join("\n");
  }
  return [
    `Age: ${dash(intake.age)}`,
    `Gender: ${dash(intake.gender)}`,
    `Weight: ${intake.weight_kg ? `${intake.weight_kg} kg` : "not provided"}`,
    `Main symptoms: ${dash(intake.main_symptoms)}`,
    `Duration: ${dash(intake.duration)}`,
    `Severity (1-10): ${dash(intake.severity)}`,
    `Existing conditions: ${dash(intake.existing_conditions)}`,
    `Allergies: ${dash(intake.allergies)}`,
    `Current medicines: ${dash(intake.current_medicines)}`,
    `Additional notes: ${dash(intake.additional_notes)}`,
  ].join("\n");
}

const splitList = (v: string | null | undefined) =>
  (v || "")
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter((x) => x && !/^(none|no|nil|n\/a|na|-)$/i.test(x));

export const intakeAllergies = (i: AppointmentIntake | null) => splitList(i?.allergies);
export const intakeMedicines = (i: AppointmentIntake | null) => splitList(i?.current_medicines);

// What a patient may receive: the signed content only, never the AI draft,
// the doctor's working copy, or the AI's internal warnings / questions.
export function patientSafePrescription(rx: Prescription): Prescription {
  // The AI's internal interaction/contraindication notes are for the doctor, not the patient.
  const final = rx.final_prescription
    ? { ...stripDraftOnlyFields(rx.final_prescription), drug_interaction_warnings: [], contraindication_flags: [] }
    : null;
  return {
    ...rx,
    ai_generated_prescription: {} as PrescriptionData,
    doctor_edited_prescription: null,
    final_prescription: final,
    warnings: [],
    drug_interactions: [],
  };
}

export function stripDraftOnlyFields(data: PrescriptionData): PrescriptionData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { information_to_ask, ...rest } = data;
  return rest as PrescriptionData;
}
