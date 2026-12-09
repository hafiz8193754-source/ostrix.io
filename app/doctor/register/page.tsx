"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { useRequireSession } from "@/lib/useAuthSession";
import { Logo } from "@/components/brand/Logo";
import { CLINICAL_DISCLAIMER } from "@/lib/clinicalSafety";
import { SPECIALIZATIONS } from "@/components/doctor/registration/types";

const DRAFT_KEY = "ostrix_doctor_registration_draft";

interface Draft {
  pmdc_number: string;
  qualifications: string;
  specialization: string;
  account_holder_name: string;
  bank_name: string;
  account_number: string;
  full_name: string;
}

const EMPTY: Draft = {
  pmdc_number: "",
  qualifications: "",
  specialization: "",
  account_holder_name: "",
  bank_name: "",
  account_number: "",
  full_name: "",
};

const PMDC_RE = /^\d{5,7}(-[A-Za-z])?$/;
const ACCOUNT_RE = /^[A-Za-z0-9]{6,34}$/;

function validate(draft: Draft, needsName: boolean): Record<string, string> {
  const errors: Record<string, string> = {};
  if (needsName && draft.full_name.trim().length < 2) errors.full_name = "Enter your name.";
  if (!PMDC_RE.test(draft.pmdc_number.trim())) errors.pmdc_number = "Registration number should look like 12345-P or 123456.";
  if (draft.qualifications.trim().length < 2) errors.qualifications = "Enter your degree, for example MBBS or FCPS.";
  if (!SPECIALIZATIONS.some(([key]) => key === draft.specialization)) errors.specialization = "Pick a specialization.";
  if (draft.account_holder_name.trim().length < 2) errors.account_holder_name = "Enter the account holder name.";
  if (draft.bank_name.trim().length < 2) errors.bank_name = "Enter the bank name.";
  if (!ACCOUNT_RE.test(draft.account_number.replace(/\s+/g, ""))) errors.account_number = "Enter an account number or IBAN using 6–34 letters or numbers.";
  return errors;
}

const fieldClass = "flex flex-col gap-1.5 text-sm";
const inputClass =
  "h-11 rounded-lg border border-border bg-bg-elevated px-3 text-base text-text-primary outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent";

export default function DoctorRegister() {
  const router = useRouter();
  const formId = useId();
  const { session } = useRequireSession();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [knownName, setKnownName] = useState("");
  const [knownEmail, setKnownEmail] = useState("");
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!session) return;
    const meta = session.user.user_metadata || {};
    const email = session.user.email || "";
    setKnownEmail(email);
    (async () => {
      try {
        const res = await fetch("/api/doctor/dashboard", { headers: { authorization: `Bearer ${session.access_token}` } });
        const data = await res.json();
        setHasProfile(!!data.doctor);
      } catch {
        setHasProfile(false);
      }
      let profileName = "";
      try {
        const res = await fetch("/api/profile", { headers: { authorization: `Bearer ${session.access_token}` } });
        if (res.ok) {
          const data = await res.json();
          profileName = String(data.profile?.display_name || "").trim();
        }
      } catch {
        profileName = "";
      }
      const name = profileName || String(meta.full_name || meta.name || meta.display_name || "").trim();
      setKnownName(name);
      try {
        const saved = localStorage.getItem(DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Draft>;
          setDraft({
            ...EMPTY,
            pmdc_number: String(parsed.pmdc_number || ""),
            qualifications: String(parsed.qualifications || ""),
            specialization: String(parsed.specialization || ""),
            account_holder_name: String(parsed.account_holder_name || ""),
            bank_name: String(parsed.bank_name || ""),
            account_number: String(parsed.account_number || ""),
            full_name: name || String(parsed.full_name || ""),
          });
        } else if (name) {
          setDraft((current) => ({ ...current, full_name: name }));
        }
      } catch {
        // A bad draft should not block a new registration.
      }
    })();
  }, [session]);

  useEffect(() => {
    if (!session || hasProfile) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // Draft saving is best-effort.
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [draft, session, hasProfile]);

  function setField(key: keyof Draft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!session) return;
    const needsName = !knownName;
    const nextErrors = validate(draft, needsName);
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) {
      document.getElementById(`${formId}-${first}`)?.focus();
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/doctor/register", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          full_name: knownName || draft.full_name.trim(),
          pmdc_number: draft.pmdc_number.trim(),
          qualifications: draft.qualifications.trim(),
          specialization: draft.specialization,
          account_holder_name: draft.account_holder_name.trim(),
          bank_name: draft.bank_name.trim(),
          account_number: draft.account_number.replace(/\s+/g, ""),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not register.");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // best-effort
      }
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    }
    setSubmitting(false);
  }

  if (!session || hasProfile === null) return null;

  if (hasProfile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-base px-6 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        <h1 className="font-display text-xl font-bold text-text-primary">You're already registered</h1>
        <p className="max-w-md text-sm text-text-secondary">Head to your dashboard to check your verification status.</p>
        <button onClick={() => router.push("/doctor/dashboard")} className="h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          Go to dashboard
        </button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-base px-6 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        <h1 className="font-display text-xl font-bold text-text-primary">Registration submitted</h1>
        <p className="max-w-md text-sm text-text-secondary">
          Our team will verify your registration within 24-48 hours. You&apos;ll be notified once verified. Until then you
          can complete your profile but cannot accept patients or sign prescriptions.
        </p>
        <button onClick={() => router.push("/doctor/dashboard")} className="h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          Go to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-5 py-8 sm:py-10">
      <Logo size="sm" withWordmark />
      <div>
        <h1 className="font-display text-2xl font-bold text-text-primary">Register as a doctor</h1>
        <p className="mt-1 text-sm text-text-secondary">Three details, then we review your registration.</p>
      </div>

      <div>
        <p id={`${formId}-progress`} className="text-xs font-medium text-text-secondary">Step 1 of 1</p>
        <div
          role="progressbar"
          aria-valuenow={1}
          aria-valuemin={1}
          aria-valuemax={1}
          aria-labelledby={`${formId}-progress`}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-elevated"
        >
          <div className="h-full w-full bg-accent" />
        </div>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-8" noValidate>
        <section className="flex flex-col gap-4">
          <h2 className="font-display text-lg font-semibold text-text-primary">Your account</h2>
          {knownName ? (
            <p className="text-sm text-text-secondary">
              Name: <span className="font-medium text-text-primary">{knownName}</span>
            </p>
          ) : (
            <label className={fieldClass} htmlFor={`${formId}-full_name`}>
              Your name
              <input
                id={`${formId}-full_name`}
                value={draft.full_name}
                onChange={(e) => setField("full_name", e.target.value)}
                autoComplete="name"
                aria-invalid={!!errors.full_name}
                aria-describedby={errors.full_name ? `${formId}-full_name-error` : undefined}
                className={inputClass}
              />
              {errors.full_name && <span id={`${formId}-full_name-error`} className="text-xs text-red-600">{errors.full_name}</span>}
            </label>
          )}
          {knownEmail ? (
            <p className="text-sm text-text-secondary">
              Email: <span className="font-medium text-text-primary">{knownEmail}</span>
            </p>
          ) : (
            <p className="text-sm text-red-600">Your account needs an email address before you can register.</p>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-lg font-semibold text-text-primary">Registration and degree</h2>
          <label className={fieldClass} htmlFor={`${formId}-pmdc_number`}>
            PMDC registration number
            <input
              id={`${formId}-pmdc_number`}
              value={draft.pmdc_number}
              onChange={(e) => setField("pmdc_number", e.target.value)}
              autoComplete="off"
              inputMode="text"
              placeholder="12345-P"
              aria-invalid={!!errors.pmdc_number}
              aria-describedby={errors.pmdc_number ? `${formId}-pmdc_number-error` : undefined}
              className={inputClass}
            />
            {errors.pmdc_number && <span id={`${formId}-pmdc_number-error`} className="text-xs text-red-600">{errors.pmdc_number}</span>}
          </label>
          <label className={fieldClass} htmlFor={`${formId}-qualifications`}>
            Degree
            <input
              id={`${formId}-qualifications`}
              value={draft.qualifications}
              onChange={(e) => setField("qualifications", e.target.value)}
              autoComplete="off"
              placeholder="MBBS, FCPS"
              aria-invalid={!!errors.qualifications}
              aria-describedby={errors.qualifications ? `${formId}-qualifications-error` : undefined}
              className={inputClass}
            />
            {errors.qualifications && <span id={`${formId}-qualifications-error`} className="text-xs text-red-600">{errors.qualifications}</span>}
          </label>
          <label className={fieldClass} htmlFor={`${formId}-specialization`}>
            Specialization
            <select
              id={`${formId}-specialization`}
              value={draft.specialization}
              onChange={(e) => setField("specialization", e.target.value)}
              aria-invalid={!!errors.specialization}
              aria-describedby={errors.specialization ? `${formId}-specialization-error` : undefined}
              className={inputClass}
            >
              <option value="">Choose a specialty</option>
              {SPECIALIZATIONS.map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            {errors.specialization && <span id={`${formId}-specialization-error`} className="text-xs text-red-600">{errors.specialization}</span>}
          </label>
        </section>

        <fieldset className="flex flex-col gap-4">
          <legend className="font-display text-lg font-semibold text-text-primary">Bank account for payouts</legend>
          <p className="text-sm text-text-secondary">Only you and the Doctiva team can see these details.</p>
          <label className={fieldClass} htmlFor={`${formId}-account_holder_name`}>
            Account holder name
            <input
              id={`${formId}-account_holder_name`}
              value={draft.account_holder_name}
              onChange={(e) => setField("account_holder_name", e.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={!!errors.account_holder_name}
              aria-describedby={errors.account_holder_name ? `${formId}-account_holder_name-error` : undefined}
              className={inputClass}
            />
            {errors.account_holder_name && <span id={`${formId}-account_holder_name-error`} className="text-xs text-red-600">{errors.account_holder_name}</span>}
          </label>
          <label className={fieldClass} htmlFor={`${formId}-bank_name`}>
            Bank name
            <input
              id={`${formId}-bank_name`}
              value={draft.bank_name}
              onChange={(e) => setField("bank_name", e.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={!!errors.bank_name}
              aria-describedby={errors.bank_name ? `${formId}-bank_name-error` : undefined}
              className={inputClass}
            />
            {errors.bank_name && <span id={`${formId}-bank_name-error`} className="text-xs text-red-600">{errors.bank_name}</span>}
          </label>
          <label className={fieldClass} htmlFor={`${formId}-account_number`}>
            Account number or IBAN
            <input
              id={`${formId}-account_number`}
              value={draft.account_number}
              onChange={(e) => setField("account_number", e.target.value)}
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
              aria-invalid={!!errors.account_number}
              aria-describedby={errors.account_number ? `${formId}-account_number-error` : undefined}
              className={inputClass}
            />
            {errors.account_number && <span id={`${formId}-account_number-error`} className="text-xs text-red-600">{errors.account_number}</span>}
          </label>
        </fieldset>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting || !knownEmail}
          className="h-12 rounded-xl bg-accent text-sm font-semibold text-accent-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit for verification"}
        </button>
      </form>
      <p className="text-center text-[11px] text-text-muted">{CLINICAL_DISCLAIMER}</p>
    </div>
  );
}
