import { NextResponse } from "next/server";
import { requireVerifiedDoctor } from "@/lib/doctorGuard";
import { intakeDraftSchema } from "@/lib/schemas";
import { getAppointmentWithParties, getOrCreateConsultation, savePrescriptionDraft, logClinicalAudit } from "@/lib/clinical";
import { aiConfigured, generatePrescriptionDraft } from "@/lib/clinicalAI";
import { formatIntakeForAI, getIntake, intakeAllergies, intakeMedicines } from "@/lib/intake";
import { enforceRateLimit, rateLimited } from "@/lib/rateLimit";

export const maxDuration = 300;

// "Generate AI prescription draft" from the patient's intake form.
// Only the verified doctor assigned to this appointment can call it. The
// draft is saved as a doctor-only prescription row; the patient sees nothing
// until the doctor edits, approves and signs it.
export async function POST(request: Request) {
  const guard = await requireVerifiedDoctor(request);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { doctor, db } = guard;

  const parsed = intakeDraftSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const parties = await getAppointmentWithParties(db, parsed.data.appointment_id);
  if (!parties) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  if (parties.doctor.id !== doctor.id)
    return NextResponse.json({ error: "You are not the doctor for this appointment." }, { status: 403 });
  if (["cancelled", "no_show"].includes(parties.appointment.status))
    return NextResponse.json({ error: "This appointment was cancelled." }, { status: 400 });

  if (!aiConfigured())
    return NextResponse.json(
      { error: "AI drafting is not configured on this server yet. You can still write the prescription yourself.", code: "ai_not_configured" },
      { status: 503 }
    );

  const limited = rateLimited(await enforceRateLimit(request, { name: "rx-intake-draft", limit: 10, windowSec: 600, userId: guard.user.id }));
  if (limited) return limited;

  const intake = await getIntake(db, parties.appointment.id);
  if (!intake && !parties.appointment.symptoms_description?.trim())
    return NextResponse.json({ error: "The patient hasn't filled the intake form yet.", code: "no_intake" }, { status: 409 });

  const consultation = await getOrCreateConsultation(db, parties.appointment.id, doctor.id, parties.patient.id);
  if (!consultation) return NextResponse.json({ error: "Could not open the visit record." }, { status: 500 });

  const allergies = Array.from(new Set([...(parties.patient.known_allergies || []), ...intakeAllergies(intake)]));
  const medicines = Array.from(new Set([...(parties.patient.current_medications || []), ...intakeMedicines(intake)]));

  let draft;
  try {
    draft = await generatePrescriptionDraft({
      intakeSummary: formatIntakeForAI(intake, parties.appointment.symptoms_description),
      visitSummary: consultation.ai_visit_summary,
      doctorNotes: consultation.doctor_notes,
      knownAllergies: allergies,
      currentMedications: medicines,
      patientAge: intake?.age ?? parties.patient.age,
      patientGender: intake?.gender ?? parties.patient.gender,
    });
  } catch {
    return NextResponse.json({ error: "Grok could not draft a prescription right now. Please try again." }, { status: 502 });
  }

  const prescription = await savePrescriptionDraft(
    db,
    consultation.id,
    doctor.id,
    parties.patient.id,
    doctor.pmdc_number,
    draft,
    [...draft.drug_interaction_warnings, ...draft.contraindication_flags],
    draft.drug_interaction_warnings
  );
  if (!prescription) return NextResponse.json({ error: "Could not save the draft." }, { status: 500 });

  await logClinicalAudit(db, consultation.id, prescription.id, "ai", "prescription_drafted_from_intake", {
    medicationCount: draft.medications.length,
    intakeFilled: !!intake,
  });

  return NextResponse.json({ prescription });
}
