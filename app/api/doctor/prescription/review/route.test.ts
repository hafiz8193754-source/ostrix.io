import { beforeEach, describe, expect, it, vi } from "vitest";

const TINY_PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const pngBytes = () => {
  const head = Buffer.from(TINY_PNG, "base64");
  return Buffer.concat([head, Buffer.alloc(120, 1)]);
};
const goodDataUrl = () => "data:image/png;base64," + pngBytes().toString("base64");

const uploads: { path: string; size: number }[] = [];
const state = { savedDownload: pngBytes() as Buffer | null, doctorSignatureUrl: "doc-user/signature.png" as string | null };

const db = {
  storage: {
    from: () => ({
      upload: async (path: string, body: Uint8Array) => {
        uploads.push({ path, size: body.length });
        return { error: null };
      },
      download: async () => (state.savedDownload ? { data: new Blob([new Uint8Array(state.savedDownload)]), error: null } : { data: null, error: { message: "nope" } }),
    }),
  },
};
const doctor = () => ({ id: "doc-1", user_id: "doc-user", full_name: "Dr Test", signature_url: state.doctorSignatureUrl, specialization: "GP", pmdc_number: "1" });
const prescription = { id: "11111111-1111-4111-8111-111111111111", status: "draft", doctor_id: "doc-1", patient_id: "p1", consultation_id: "c1", version: 1, ai_generated_prescription: {}, doctor_edited_prescription: null };
const approved = vi.fn(async () => ({ prescription: { ...prescription, status: "approved", patient_id: "p1" } }));
const storeSig = vi.fn(async () => "doc-user/signature.png");

vi.mock("@/lib/serverAuth", () => ({ getUserFromRequest: async () => ({ user: { id: "doc-user" }, db }), appendMessage: async () => {} }));
vi.mock("@/lib/clinical", () => ({
  verifyDoctorForPrescription: async () => ({ doctor: doctor(), prescription }),
  approvePrescription: (...a: unknown[]) => approved(...(a as [])),
  rejectPrescription: async () => null,
  editPrescription: async () => null,
  logClinicalAudit: async () => {},
  getPatientById: async () => null,
  getConsultation: async () => null,
  getAppointmentWithParties: async () => null,
  uploadPrescriptionPdf: async () => {},
  savePrescriptionPdfUrl: async () => {},
  createPrescriptionRevision: async () => null,
  storeDoctorSignature: (...a: unknown[]) => storeSig(...(a as [])),
}));
vi.mock("@/lib/prescriptionPdf", () => ({ buildPrescriptionPdf: async () => new Uint8Array() }));
vi.mock("@/lib/notifications", () => ({ createNotification: async () => {} }));
vi.mock("@/lib/intake", () => ({ stripDraftOnlyFields: (x: unknown) => x }));

import { POST } from "./route";

const call = (body: Record<string, unknown>) =>
  POST(new Request("http://x/api/doctor/prescription/review", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer t" }, body: JSON.stringify({ prescription_id: prescription.id, action: "approve", ...body }) }));

describe("approve & sign route", () => {
  beforeEach(() => {
    uploads.length = 0;
    approved.mockClear();
    storeSig.mockClear();
    state.savedDownload = pngBytes();
    state.doctorSignatureUrl = "doc-user/signature.png";
  });

  it("signs with a freshly drawn PNG and stores a per-prescription copy", async () => {
    const res = await call({ signature_data: goodDataUrl() });
    expect(res.status).toBe(200);
    expect(uploads[0].path).toBe("doc-user/signed/" + prescription.id + ".png");
    expect(approved).toHaveBeenCalledOnce();
    expect(storeSig).not.toHaveBeenCalled();
  });

  it("also saves it as the doctor's reusable signature when asked (server side)", async () => {
    const res = await call({ signature_data: goodDataUrl(), save_signature: true });
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(storeSig).toHaveBeenCalledOnce();
    expect(json.signature_url).toBe("doc-user/signature.png");
  });

  it("signs with the saved signature without the browser sending an image", async () => {
    const res = await call({ use_saved_signature: true });
    expect(res.status).toBe(200);
    expect(uploads[0].path).toBe("doc-user/signed/" + prescription.id + ".png");
    expect(storeSig).not.toHaveBeenCalled();
  });

  it("rejects 'use saved' when the doctor has none or the file is missing", async () => {
    state.doctorSignatureUrl = null;
    expect((await call({ use_saved_signature: true })).status).toBe(400);
    state.doctorSignatureUrl = "doc-user/signature.png";
    state.savedDownload = null;
    const res = await call({ use_saved_signature: true });
    expect(res.status).toBe(400);
    expect(approved).not.toHaveBeenCalled();
  });

  it("rejects a missing, non-PNG or fake signature and never approves", async () => {
    expect((await call({})).status).toBe(400);
    expect((await call({ signature_data: "data:image/jpeg;base64,AAAA" })).status).toBe(400);
    expect((await call({ signature_data: "data:image/png;base64," + Buffer.alloc(300, 9).toString("base64") })).status).toBe(400);
    expect(approved).not.toHaveBeenCalled();
  });
});
