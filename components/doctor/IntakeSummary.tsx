import type { AppointmentIntake } from "@/types";

const row = (k: string, v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? null : (
    <div key={k} className="flex min-w-0 flex-col">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">{k}</dt>
      <dd className="whitespace-pre-wrap break-words text-sm text-text-primary">{v}</dd>
    </div>
  );

// Doctor-side read-only view of the patient's pre-visit health form.
export function IntakeSummary({ intake }: { intake: AppointmentIntake }) {
  return (
    <dl data-testid="intake-summary" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div className="grid grid-cols-3 gap-2 sm:col-span-2">
        {row("Age", intake.age != null ? `${intake.age}y` : "—")}
        {row("Gender", intake.gender ?? "—")}
        {row("Weight", intake.weight_kg != null ? `${intake.weight_kg} kg` : "—")}
      </div>
      <div className="sm:col-span-2">{row("Main symptoms", intake.main_symptoms)}</div>
      {row("Duration", intake.duration)}
      {intake.severity != null && (
        <div className="flex min-w-0 flex-col">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Severity</dt>
          <dd className={`text-sm font-semibold ${intake.severity >= 8 ? "text-red-600" : "text-text-primary"}`}>{intake.severity}/10</dd>
        </div>
      )}
      {row("Existing conditions", intake.existing_conditions)}
      {row("Allergies", intake.allergies || "None reported")}
      {row("Current medicines", intake.current_medicines || "None reported")}
      {row("Additional notes", intake.additional_notes)}
    </dl>
  );
}
