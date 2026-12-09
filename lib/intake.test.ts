import { describe, expect, it } from "vitest";
import { formatIntakeForAI, intakeAllergies, patientSafePrescription, stripDraftOnlyFields } from "@/lib/intake";
import { normalizeDraft } from "@/lib/clinicalAI";
import { appointmentIntakeSchema } from "@/lib/schemas";
import type { AppointmentIntake, Prescription } from "@/types";

const intake: AppointmentIntake = {
  appointment_id: "a", patient_id: "p", doctor_id: "d", age: 34, gender: "female", weight_kg: 62,
  main_symptoms: "fever and sore throat", duration: "3 days", severity: 6, existing_conditions: null,
  allergies: "Penicillin, none", current_medicines: "", additional_notes: null, created_at: "", updated_at: "",
};

describe("intake", () => {
  it("lists every field and marks missing ones", () => {
    const t = formatIntakeForAI(intake);
    expect(t).toContain("Weight: 62 kg");
    expect(t).toContain("Existing conditions: not provided");
    expect(formatIntakeForAI(null, "cough")).toContain("NOT FILLED");
  });
  it("splits allergies and drops 'none'", () => {
    expect(intakeAllergies(intake)).toEqual(["Penicillin"]);
  });
  it("validates the form", () => {
    expect(appointmentIntakeSchema.safeParse({ main_symptoms: "fever", severity: "11" }).success).toBe(false);
    const ok = appointmentIntakeSchema.safeParse({ main_symptoms: "fever", age: "30", weight_kg: "", gender: "" });
    expect(ok.success && ok.data.age === 30 && ok.data.weight_kg === null && ok.data.gender === null).toBe(true);
  });
  it("never gives a patient the AI draft", () => {
    const rx = {
      ai_generated_prescription: { diagnosis: "x" }, doctor_edited_prescription: { diagnosis: "y" },
      final_prescription: { diagnosis: "z", information_to_ask: ["q"] }, warnings: ["w"], drug_interactions: ["i"],
    } as unknown as Prescription;
    const safe = patientSafePrescription(rx);
    expect(safe.ai_generated_prescription).toEqual({});
    expect(safe.doctor_edited_prescription).toBeNull();
    expect(safe.final_prescription).toEqual({ diagnosis: "z", drug_interaction_warnings: [], contraindication_flags: [] });
    expect(safe.warnings).toEqual([]);
  });
  it("normalizes model output and keeps questions only in the draft", () => {
    const d = normalizeDraft({ diagnosis: "URTI", medications: [{ name: "Paracetamol" } as never], information_to_ask: ["Pregnant?"] });
    expect(d.medications[0].route).toBe("oral");
    expect(d.information_to_ask).toEqual(["Pregnant?"]);
    expect(stripDraftOnlyFields(d)).not.toHaveProperty("information_to_ask");
  });
});
