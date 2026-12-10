"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardList, Loader2 } from "lucide-react";
import type { AppointmentIntake } from "@/types";

const input =
  "h-12 w-full min-w-0 rounded-xl border border-border bg-bg-elevated px-3 text-base text-text-primary placeholder:text-text-muted outline-none focus-visible:border-accent";
const area = `${input} h-auto min-h-[88px] py-2`;
const label = "flex min-w-0 flex-col gap-1 text-sm font-medium text-text-primary";
const hint = "text-xs font-normal text-text-muted";

type Form = {
  age: string;
  gender: "" | "male" | "female" | "other";
  weight_kg: string;
  main_symptoms: string;
  duration: string;
  severity: number | null;
  existing_conditions: string;
  allergies: string;
  current_medicines: string;
  additional_notes: string;
};

function toForm(i: AppointmentIntake | null, symptoms?: string | null): Form {
  return {
    age: i?.age != null ? String(i.age) : "",
    gender: i?.gender ?? "",
    weight_kg: i?.weight_kg != null ? String(i.weight_kg) : "",
    main_symptoms: i?.main_symptoms ?? symptoms ?? "",
    duration: i?.duration ?? "",
    severity: i?.severity ?? null,
    existing_conditions: i?.existing_conditions ?? "",
    allergies: i?.allergies ?? "",
    current_medicines: i?.current_medicines ?? "",
    additional_notes: i?.additional_notes ?? "",
  };
}

// Patient pre-visit health form for one appointment. Shared by the booking
// confirmation and My care. Only the patient and their doctor can read it.
export function IntakeForm({
  appointmentId,
  accessToken,
  initialSymptoms,
  onSaved,
}: {
  appointmentId: string;
  accessToken: string;
  initialSymptoms?: string | null;
  onSaved?: (intake: AppointmentIntake) => void;
}) {
  const [form, setForm] = useState<Form | null>(null);
  const [canEdit, setCanEdit] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/appointments/${appointmentId}/intake`, { headers: { authorization: `Bearer ${accessToken}` } })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setForm(toForm(d.intake || null, initialSymptoms));
        setCanEdit(d.can_edit !== false);
        if (d.intake) setSavedAt(d.intake.updated_at);
      })
      .catch(() => alive && setForm(toForm(null, initialSymptoms)));
    return () => {
      alive = false;
    };
  }, [appointmentId, accessToken, initialSymptoms]);

  if (!form) return <Loader2 className="h-5 w-5 animate-spin text-text-muted" />;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  async function save() {
    if (!form) return;
    setError(null);
    if (form.main_symptoms.trim().length < 3) return setError("Please describe your main symptoms.");
    setSaving(true);
    try {
      const res = await fetch(`/api/appointments/${appointmentId}/intake`, {
        method: "PUT",
        headers: { "content-type": "application/json", authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ ...form, gender: form.gender || null }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not save the form.");
      setSavedAt(d.intake.updated_at);
      onSaved?.(d.intake);
    } catch (e) {
      setError((e as Error).message);
    }
    setSaving(false);
  }

  return (
    <form
      data-testid="intake-form"
      className="flex min-w-0 flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="flex items-start gap-2">
        <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div>
          <p className="text-base font-semibold text-text-primary">Health form for your doctor</p>
          <p className="text-xs text-text-secondary">Takes 2 minutes. Only you and your doctor can see it. You can edit it until the visit.</p>
        </div>
      </div>

      <fieldset disabled={!canEdit || saving} className="flex min-w-0 flex-col gap-3">
        <div className="grid grid-cols-2 gap-2">
          <label className={label}>
            Age
            <input className={input} inputMode="numeric" value={form.age} onChange={(e) => set("age", e.target.value.replace(/[^\d]/g, ""))} placeholder="Years" />
          </label>
          <label className={label}>
            Weight (kg)
            <input className={input} inputMode="decimal" value={form.weight_kg} onChange={(e) => set("weight_kg", e.target.value.replace(/[^\d.]/g, ""))} placeholder="kg" />
          </label>
        </div>

        <div className={label}>
          Gender
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Gender">
            {(["male", "female", "other"] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={form.gender === g}
                onClick={() => set("gender", form.gender === g ? "" : g)}
                className={`min-h-[44px] rounded-xl border text-sm font-semibold capitalize ${form.gender === g ? "border-accent bg-accent text-accent-fg" : "border-border bg-bg-elevated text-text-primary"}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <label className={label}>
          Main symptoms *
          <textarea className={area} value={form.main_symptoms} onChange={(e) => set("main_symptoms", e.target.value)} placeholder="e.g. fever, sore throat, body aches" required />
        </label>

        <label className={label}>
          How long?
          <input className={input} value={form.duration} onChange={(e) => set("duration", e.target.value)} placeholder="e.g. 3 days" />
        </label>

        <div className={label}>
          <span>
            How bad is it? <span className={hint}>1 = mild, 10 = worst</span>
          </span>
          <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Severity from 1 to 10">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={form.severity === n}
                onClick={() => set("severity", form.severity === n ? null : n)}
                className={`min-h-[44px] rounded-xl border text-sm font-semibold ${
                  form.severity === n
                    ? n >= 8
                      ? "border-red-600 bg-red-600 text-white"
                      : "border-accent bg-accent text-accent-fg"
                    : "border-border bg-bg-elevated text-text-primary"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <label className={label}>
          Existing conditions <span className={hint}>e.g. diabetes, BP, asthma, pregnancy</span>
          <textarea className={area} value={form.existing_conditions} onChange={(e) => set("existing_conditions", e.target.value)} placeholder="None, or list them" />
        </label>
        <label className={label}>
          Allergies <span className={hint}>medicines or foods</span>
          <input className={input} value={form.allergies} onChange={(e) => set("allergies", e.target.value)} placeholder="None, or list them" />
        </label>
        <label className={label}>
          Current medicines
          <textarea className={area} value={form.current_medicines} onChange={(e) => set("current_medicines", e.target.value)} placeholder="Name and dose, e.g. Glucophage 500mg twice daily" />
        </label>
        <label className={label}>
          Anything else for the doctor?
          <textarea className={area} value={form.additional_notes} onChange={(e) => set("additional_notes", e.target.value)} placeholder="Optional" />
        </label>
      </fieldset>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!canEdit && <p className="text-sm text-text-secondary">This visit is closed, so the form can no longer be changed.</p>}
      {canEdit && (
        <button
          type="submit"
          disabled={saving}
          data-testid="intake-save"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-5 text-base font-semibold text-accent-fg disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} {savedAt ? "Update health form" : "Save health form"}
        </button>
      )}
      {savedAt && (
        <p data-testid="intake-saved" className="flex items-center gap-1.5 text-sm text-text-secondary">
          <CheckCircle2 className="h-4 w-4 text-accent" /> Saved. Your doctor will see this before the visit.
        </p>
      )}
    </form>
  );
}
