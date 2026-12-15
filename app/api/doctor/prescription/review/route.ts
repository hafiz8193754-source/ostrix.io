import { NextResponse } from "next/server";
import { getUserFromRequest, appendMessage } from "@/lib/serverAuth";
import { prescriptionReviewSchema } from "@/lib/schemas";
import {
  verifyDoctorForPrescription,
  approvePrescription,
  rejectPrescription,
  editPrescription,
  logClinicalAudit,
  getPatientById,
  getConsultation,
  getAppointmentWithParties,
  uploadPrescriptionPdf,
  savePrescriptionPdfUrl,
  createPrescriptionRevision,
  storeDoctorSignature,
} from "@/lib/clinical";
import { MAX_SIGNATURE_BYTES, isPngBytes, pngDataUrlToBytes } from "@/lib/signatureStrokes";
import { buildPrescriptionPdf } from "@/lib/prescriptionPdf";
import { createNotification } from "@/lib/notifications";
import { stripDraftOnlyFields } from "@/lib/intake";

// The most safety-critical endpoint in this module. A prescription can NEVER
// reach the patient without passing through here, and this route can only be
// invoked successfully by the exact PMDC-verified doctor assigned to it.
export async function POST(request: Request) {
  const auth = await getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { user, db } = auth;

  const body = await request.json();
  const parsed = prescriptionReviewSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request." }, { status: 400 });
  const { prescription_id, action, edited_prescription, rejection_reason, signature_data, use_saved_signature, save_signature } = parsed.data;

  const verified = await verifyDoctorForPrescription(db, user.id, prescription_id);
  if (!verified)
    return NextResponse.json({ error: "You are not authorized to review this prescription." }, { status: 403 });
  const { doctor, prescription } = verified;

  const OPEN = ["draft", "pending_review", "revised"];
  if (action === "revise") {
    if (prescription.status !== "approved")
      return NextResponse.json({ error: "Only a signed prescription can be revised." }, { status: 409 });
    const revision = await createPrescriptionRevision(db, prescription);
    if (!revision) return NextResponse.json({ error: "Could not create a new version." }, { status: 500 });
    await logClinicalAudit(db, prescription.consultation_id, revision.id, "doctor", "prescription_revision_opened", { supersedes: prescription.id });
    return NextResponse.json({ prescription: revision });
  }
  if (!OPEN.includes(prescription.status))
    return NextResponse.json(
      { error: prescription.status === "approved" ? "This prescription is signed and locked. Create a new version to change it." : "This prescription can no longer be changed." },
      { status: 409 }
    );

  if (action === "approve") {
    let png: Uint8Array;
    if (use_saved_signature) {
      // Reuse the signature saved on the doctor's profile; the server reads it, the browser sends nothing big.
      if (!doctor.signature_url)
        return NextResponse.json({ error: "You have no saved signature yet. Please draw one." }, { status: 400 });
      const { data: saved, error: savedErr } = await db.storage.from("signatures").download(doctor.signature_url);
      const bytes = saved && !savedErr ? new Uint8Array(await saved.arrayBuffer()) : null;
      if (!bytes || !isPngBytes(bytes) || bytes.length > MAX_SIGNATURE_BYTES)
        return NextResponse.json({ error: "Could not load your saved signature. Please draw it again." }, { status: 400 });
      png = bytes;
    } else {
      if (!signature_data || !signature_data.trim())
        return NextResponse.json({ error: "A signature is required to approve a prescription." }, { status: 400 });
      const decoded = pngDataUrlToBytes(signature_data);
      if (!decoded) return NextResponse.json({ error: "The signature must be a valid PNG image." }, { status: 400 });
      png = decoded;
    }
    // A per-prescription copy of the exact signature used, in the private bucket.
    const signaturePath = `${doctor.user_id}/signed/${prescription_id}.png`;
    const { error: sigErr } = await db.storage.from("signatures").upload(signaturePath, png, { upsert: true, contentType: "image/png" });
    if (sigErr) return NextResponse.json({ error: "Could not store the signature." }, { status: 500 });

    // AI-only fields (e.g. "information the doctor should still ask") never go into the signed prescription.
    const finalContent = stripDraftOnlyFields(edited_prescription || prescription.doctor_edited_prescription || prescription.ai_generated_prescription);
    const result = await approvePrescription(db, prescription, { doctor, finalContent, signaturePath });
    if (!result) return NextResponse.json({ error: "Could not approve the prescription." }, { status: 500 });

    await logClinicalAudit(db, prescription.consultation_id, prescription_id, "doctor", "prescription_approved", {
      changedFromAiDraft: JSON.stringify(finalContent) !== JSON.stringify(prescription.ai_generated_prescription),
    });

    // Keep a freshly drawn signature as the doctor's saved one (best effort, never blocks the approval).
    let savedSignaturePath: string | null = null;
    if (!use_saved_signature && save_signature) {
      try {
        savedSignaturePath = await storeDoctorSignature(db, doctor.id, user.id, png);
      } catch {
        savedSignaturePath = null;
      }
    }

    // Best-effort: the approval itself already succeeded above. Storing a
    // durable PDF copy, notifying the patient, and dropping a message into
    // their chat are conveniences — a failure here must never undo the approval.
    try {
      const patient = await getPatientById(db, result.prescription.patient_id);
      if (patient) {
        const pdfBytes = await buildPrescriptionPdf(result.prescription, doctor, patient, png);
        const pdfPath = `${doctor.id}/${result.prescription.id}.pdf`;
        await uploadPrescriptionPdf(db, pdfPath, Buffer.from(pdfBytes));
        await savePrescriptionPdfUrl(db, result.prescription.id, pdfPath);

        if (patient.user_id) {
          await createNotification(db, 
            patient.user_id,
            "prescription_ready",
            "Your prescription is ready",
            `Dr. ${doctor.full_name} has approved your prescription.`,
            "/my-care"
          );

          const consultation = await getConsultation(db, prescription.consultation_id);
          const parties = consultation ? await getAppointmentWithParties(db, consultation.appointment_id) : null;
          const sessionId = parties?.appointment.session_id;
          if (sessionId) {
            await appendMessage(db, sessionId, "agent", {
              role: "agent",
              text: `Dr. ${doctor.full_name} has approved your prescription for "${finalContent.diagnosis}". Open it from your notifications to view or download the PDF.`,
            });
          }
        }
      }
    } catch {
      // Non-fatal — approval stands even if PDF storage/notification/chat delivery fails.
    }

    return NextResponse.json({ prescription: result.prescription, signature_url: savedSignaturePath });
  }

  if (action === "reject") {
    if (!rejection_reason || !rejection_reason.trim())
      return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });

    const result = await rejectPrescription(db, prescription_id, rejection_reason);
    if (!result) return NextResponse.json({ error: "Could not reject the prescription." }, { status: 500 });

    await logClinicalAudit(db, prescription.consultation_id, prescription_id, "doctor", "prescription_rejected", { rejection_reason });
    return NextResponse.json({ prescription: result.prescription });
  }

  // action === "edit" — doctor must still approve after editing (returns to review state)
  if (!edited_prescription) return NextResponse.json({ error: "No changes provided." }, { status: 400 });

  const result = await editPrescription(db, prescription_id, edited_prescription);
  if (!result) return NextResponse.json({ error: "Could not save the edit." }, { status: 500 });

  await logClinicalAudit(db, prescription.consultation_id, prescription_id, "doctor", "prescription_edited", {
    before: prescription.doctor_edited_prescription || prescription.ai_generated_prescription,
    after: edited_prescription,
  });

  return NextResponse.json({ prescription: result.prescription });
}
