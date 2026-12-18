import { describe, expect, it } from "vitest";
import { buildPrescriptionPdf } from "./prescriptionPdf";

const PNG = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64"));
const rx: any = { diagnosis: "Viral fever", medications: [], lab_tests: [], advice: [], follow_up: "", emergency_instructions: "", drug_interaction_warnings: [], contraindication_flags: [] };
const prescription: any = { id: "11111111-1111-4111-8111-111111111111", status: "approved", final_prescription: rx, version: 1, verify_code: null, created_at: "2026-12-15T00:00:00Z", doctor_signed_at: "2026-12-15T00:00:00Z", signed_doctor_name: "Test", signed_pmdc_number: "1" };
const doctor: any = { full_name: "Test", specialization: "GP", pmdc_number: "1" };
const patient: any = { full_name: "Pat" };

describe("prescription PDF with a drawn signature", () => {
  it("embeds the signature image, and a broken image never blocks the PDF", async () => {
    const without = await buildPrescriptionPdf(prescription, doctor, patient);
    const withSig = await buildPrescriptionPdf(prescription, doctor, patient, PNG);
    expect(withSig.length).toBeGreaterThan(without.length);
    const broken = await buildPrescriptionPdf(prescription, doctor, patient, new Uint8Array([1, 2, 3]));
    expect(Buffer.from(broken).subarray(0, 4).toString()).toBe("%PDF");
  });
});
