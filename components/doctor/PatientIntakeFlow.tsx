"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Brain, Utensils, Sparkles, Bone, Baby, Flower2, Eye, Smile, HeartPulse, Lock, type LucideIcon } from "lucide-react";

import { OstrixLogo } from "@/components/brand/OstrixLogo";
import { VoiceRecordButton } from "@/components/shared/VoiceRecordButton";
import { CLINICAL_DISCLAIMER } from "@/lib/clinicalSafety";
import { cn } from "@/lib/utils";

export interface IntakeSummary {
  whatsWrong: string;
  duration: string;
  severity: "mild" | "moderate" | "severe" | "";
  hasFever: boolean | null;
  existingConditions: string;
  currentMedicines: string;
  allergies: string;
  age: string;
  isPregnant: boolean | null;
}

export function buildIntakeSummaryText(intake: IntakeSummary): string {
  return [
    intake.whatsWrong,
    intake.duration ? `Duration: ${intake.duration}.` : "",
    intake.severity ? `Severity: ${intake.severity}.` : "",
    intake.hasFever !== null ? `Fever: ${intake.hasFever ? "yes" : "no"}.` : "",
    intake.existingConditions ? `Existing conditions: ${intake.existingConditions}.` : "",
    intake.currentMedicines ? `Current medicines: ${intake.currentMedicines}.` : "",
    intake.allergies ? `Allergies: ${intake.allergies}.` : "",
    intake.age ? `Age: ${intake.age}.` : "",
    intake.isPregnant !== null ? `Pregnant: ${intake.isPregnant ? "yes" : "no"}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

interface Category {
  label: string;
  whatsWrong: string;
  icon: LucideIcon;
}

const CATEGORIES: Category[] = [
  { label: "Headache & Migraine", whatsWrong: "Bad headache / migraine", icon: Brain },
  { label: "Stomach Problems", whatsWrong: "Stomach pain and digestion issues", icon: Utensils },
  { label: "Skin Issues", whatsWrong: "Skin rash or irritation", icon: Sparkles },
  { label: "Bone & Joint Pain", whatsWrong: "Bone or joint pain", icon: Bone },
  { label: "Children's Health", whatsWrong: "Child is unwell", icon: Baby },
  { label: "Women's Health", whatsWrong: "Women's health concern", icon: Flower2 },
  { label: "Eye Problems", whatsWrong: "Eye problem", icon: Eye },
  { label: "Dental Issues", whatsWrong: "Dental problem", icon: Smile },
  { label: "Mental Health", whatsWrong: "Stress, anxiety, or low mood", icon: HeartPulse },
];

// The question bubble. Fixed-size avatar column and a min-w-0 text column so
// every question lines up the same way regardless of length or viewport.
function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full items-start gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center">
        <OstrixLogo size="xs" />
      </div>
      <div
        data-testid="intake-question"
        className="min-w-0 max-w-[560px] flex-1 break-words rounded-[18px] rounded-tl-sm border border-border bg-bg-surface px-4 py-3 text-[15px] leading-[1.6] text-text-primary sm:px-5 sm:py-3.5"
      >
        {children}
      </div>
    </div>
  );
}

function StepShell({ children, stepKey }: { children: React.ReactNode; stepKey: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);
  return (
    <motion.div
      key={stepKey}
      ref={ref}
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex w-full max-w-[600px] flex-col gap-3"
    >
      {children}
    </motion.div>
  );
}

// Text answer row: input, mic and Send live inside one rounded field so the
// Send button never gets pushed to the screen edge. 44px tap targets, and the
// row respects the iOS safe area at the bottom.
function timeGreeting(firstName?: string) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return firstName ? `Good ${part}, ${firstName}` : `Good ${part}`;
}

function Composer({
  value,
  onChange,
  onSubmit,
  placeholder,
  accessToken,
  allowEmpty = false,
  inputMode,
  voice = true,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  placeholder: string;
  accessToken: string;
  allowEmpty?: boolean;
  inputMode?: "numeric" | "text";
  voice?: boolean;
}) {
  const disabled = !allowEmpty && !value.trim();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) onSubmit();
      }}
      className="flex w-full items-center gap-1.5 rounded-2xl border border-border bg-bg-elevated p-1.5 pl-4 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <label htmlFor="symptom-input" className="sr-only">
        Describe your problem
      </label>
      <input
        id="symptom-input"
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode={inputMode}
        placeholder={placeholder}
        className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-text-primary outline-none placeholder:text-text-muted"
      />
      {voice && <VoiceRecordButton accessToken={accessToken} onTranscribed={(t) => onChange(value ? `${value} ${t}` : t)} />}
      <button
        type="submit"
        disabled={disabled}
        aria-label={disabled ? "Send, enter a problem first" : "Send"}
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
          disabled ? "cursor-not-allowed bg-accent-soft text-accent" : "bg-accent text-white hover:bg-accent-hover"
        )}
      >
        <ArrowUp className="h-5 w-5" aria-hidden />
      </button>
    </form>
  );
}

interface PatientIntakeFlowProps {
  accessToken: string;
  firstName?: string;
  onComplete: (summaryText: string, structured: IntakeSummary) => void;
}

const HOW_IT_WORKS = [
  { step: "1", title: "Describe your symptoms" },
  { step: "2", title: "Get matched to the right doctor" },
  { step: "3", title: "Consult by video or chat" },
];

const INITIAL: IntakeSummary = {
  whatsWrong: "",
  duration: "",
  severity: "",
  hasFever: null,
  existingConditions: "",
  currentMedicines: "",
  allergies: "",
  age: "",
  isPregnant: null,
};

// One message, then straight to a doctor. No follow-up / history questions:
// the patient types (or picks) their problem and is routed immediately. The
// doctor takes history during the consultation.
export function PatientIntakeFlow({ accessToken, firstName, onComplete }: PatientIntakeFlowProps) {
  const [draft, setDraft] = useState("");

  function finish(text: string) {
    const whatsWrong = text.trim();
    if (!whatsWrong) return;
    const final = { ...INITIAL, whatsWrong };
    onComplete(buildIntakeSummaryText(final), final);
  }

  return (
    <div className="flex w-full flex-col gap-4 pb-28">
      <StepShell stepKey={1}>
        <div>
          <p className="font-display text-2xl font-bold text-text-primary">{timeGreeting(firstName)}</p>
          <p className="mt-1 text-sm text-text-secondary">How are you feeling today?</p>
        </div>
        <Bubble>Tell us your problem in one line. We&apos;ll connect you to the right doctor right away.</Bubble>
        <Composer value={draft} onChange={setDraft} onSubmit={() => finish(draft)} placeholder="e.g. stomach pain, a skin rash, or a fever and cough" accessToken={accessToken} />
        <p className="flex items-center gap-2 text-xs text-text-secondary">
          <Lock className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
          Private &amp; secure · Licensed doctors · Fast replies
        </p>
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, index) => (
            <button
              key={c.label}
              type="button"
              onClick={() => finish(c.whatsWrong)}
              aria-label={`Describe ${c.label}`}
              className={cn(
                "flex min-h-[72px] items-center gap-3 rounded-xl border border-border bg-bg-surface px-3 py-3 text-left text-sm font-medium text-text-primary transition motion-safe:hover:-translate-y-0.5 hover:border-accent hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transform-none",
                index === CATEGORIES.length - 1 && "sm:col-span-2 lg:col-span-1"
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <c.icon className="h-4 w-4" aria-hidden />
              </span>
              {c.label}
            </button>
          ))}
        </div>
        <p className="max-w-[560px] text-[11px] leading-relaxed text-text-secondary">{CLINICAL_DISCLAIMER}</p>
        <ol className="grid gap-2 sm:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <li key={item.step} className="rounded-xl border border-border bg-bg-surface px-3 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent">Step {item.step}</p>
              <p className="mt-1 text-sm font-medium text-text-primary">{item.title}</p>
            </li>
          ))}
        </ol>
      </StepShell>
    </div>
  );
}
