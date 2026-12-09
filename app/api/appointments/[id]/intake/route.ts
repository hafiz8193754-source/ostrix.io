import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserFromRequest } from "@/lib/serverAuth";
import { appointmentIntakeSchema } from "@/lib/schemas";
import { getIntake, saveIntake, INTAKE_EDITABLE_STATUSES } from "@/lib/intake";
import { logClinicalAudit } from "@/lib/clinical";
import { enforceRateLimit, rateLimited } from "@/lib/rateLimit";

const idSchema = z.string().uuid();

async function loadAppointment(request: Request, id: string) {
  const auth = await getUserFromRequest(request);
  if (!auth) return { error: NextResponse.json({ error: "Please sign in." }, { status: 401 }) } as const;
  if (!idSchema.safeParse(id).success) return { error: NextResponse.json({ error: "Invalid appointment." }, { status: 400 }) } as const;
  // RLS: only the patient or the assigned doctor can read the appointment row.
  const { data: appointment } = await auth.db
    .from("appointments")
    .select("id, patient_id, doctor_id, status")
    .eq("id", id)
    .maybeSingle();
  const { data: patient } = appointment
    ? await auth.db.from("patients").select("id, user_id").eq("id", appointment.patient_id).maybeSingle()
    : { data: null };
  return { auth, appointment, isPatient: !!patient && patient.user_id === auth.user.id } as const;
}

// Patient or assigned doctor only (RLS on appointment_intakes).
export async function GET(request: Request, { params }: { params: { id: string } }) {
  const r = await loadAppointment(request, params.id);
  if ("error" in r) return r.error;
  const intake = await getIntake(r.auth.db, params.id);
  if (!intake && !r.appointment) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const canEdit = r.isPatient && !!r.appointment && (INTAKE_EDITABLE_STATUSES as readonly string[]).includes(r.appointment.status);
  return NextResponse.json({ intake, can_edit: canEdit });
}

// Only the patient who booked, and only while the visit is still open.
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const r = await loadAppointment(request, params.id);
  if ("error" in r) return r.error;
  const { auth, appointment } = r;
  if (!appointment) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  if (!r.isPatient) return NextResponse.json({ error: "Only the patient can fill this form." }, { status: 403 });
  if (!(INTAKE_EDITABLE_STATUSES as readonly string[]).includes(appointment.status))
    return NextResponse.json({ error: "This visit is closed, so the form can no longer be changed." }, { status: 409 });

  const limited = rateLimited(await enforceRateLimit(request, { name: "intake-save", limit: 30, windowSec: 600, userId: auth.user.id }));
  if (limited) return limited;

  const parsed = appointmentIntakeSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the form." }, { status: 400 });

  const intake = await saveIntake(auth.db, appointment.id, parsed.data, { patient_id: appointment.patient_id, doctor_id: appointment.doctor_id });
  if (!intake) return NextResponse.json({ error: "Could not save the form. Please try again." }, { status: 500 });

  await logClinicalAudit(auth.db, null, null, "patient", "intake_saved", { appointment_id: appointment.id });
  return NextResponse.json({ intake });
}
