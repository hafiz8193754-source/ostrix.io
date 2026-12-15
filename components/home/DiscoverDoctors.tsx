import Link from "next/link";
import {
  ArrowRight, Baby, Brain, Droplet, Ear, Flower2, HeartPulse, Pill, Sparkles, Stethoscope, Thermometer, Wind,
  type LucideIcon,
} from "lucide-react";

import { CONDITION_TILES, SPECIALTY_TILES, doctorsHref } from "@/lib/discovery";

const ICONS: Record<string, LucideIcon> = {
  stethoscope: Stethoscope, sparkles: Sparkles, flower: Flower2, baby: Baby, brain: Brain, ear: Ear,
  droplet: Droplet, pill: Pill, thermometer: Thermometer, wind: Wind, heartpulse: HeartPulse,
};

const tileClass =
  "home-card group flex min-h-[72px] items-center gap-3.5 rounded-2xl border border-border bg-bg-surface p-4 shadow-card sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

// Links only. No doctor counts are shown, because tiles must never claim numbers we do not have live.
export function DiscoverDoctors() {
  return (
    <section id="find-by-specialty" aria-labelledby="specialty-title" className="scroll-mt-24 border-b border-border-subtle bg-bg-base px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          <span aria-hidden className="h-px w-6 bg-accent" /> Find a doctor
        </p>
        <h2 id="specialty-title" className="font-display mt-3 text-3xl font-bold sm:text-4xl">Choose a specialty</h2>
        <p className="mt-3 max-w-xl text-text-secondary">Pick the kind of doctor you need and see who is available for a video visit.</p>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {SPECIALTY_TILES.map(({ specialty, title, hint, icon }) => {
            const Icon = ICONS[icon] ?? Stethoscope;
            return (
              <li key={specialty}>
                <Link href={doctorsHref(specialty)} className={`${tileClass} h-full flex-col items-start sm:flex-row sm:items-center`}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon className="h-5 w-5" aria-hidden /></span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold leading-tight text-text-primary">{title}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-text-secondary">{hint}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-text-secondary">
          Need a different specialty?{" "}
          <Link href="/doctors" className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">See all doctors</Link>
        </p>

        <h3 id="condition-title" className="font-display mt-14 text-2xl font-bold sm:text-3xl">Search by condition</h3>
        <p className="mt-2 max-w-xl text-text-secondary">Not sure which specialist? Start from what you are feeling.</p>
        <ul aria-labelledby="condition-title" className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          {CONDITION_TILES.map(({ title, specialty, icon }) => {
            const Icon = ICONS[icon] ?? Stethoscope;
            return (
              <li key={title}>
                <Link href={doctorsHref(specialty)} className={`${tileClass} h-full`}>
                  <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden />
                  <span className="min-w-0 text-sm font-semibold leading-tight text-text-primary">{title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm text-text-secondary">
          Cannot find it?{" "}
          <Link href="/triage" className="inline-flex items-center gap-1 font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            Describe your symptoms <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>{" "}
          and we will suggest a specialty. This is not a diagnosis.
        </p>
      </div>
    </section>
  );
}
