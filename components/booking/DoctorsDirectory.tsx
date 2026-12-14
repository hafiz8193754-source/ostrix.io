"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageCircle, Search, Stethoscope } from "lucide-react";

import { DoctorAvatar } from "@/components/booking/DoctorAvatar";
import { SPECIALIZATIONS } from "@/components/doctor/registration/types";
import { doctorMatchesQuery } from "@/lib/discovery";
import { doctorName, specialtyLabel } from "@/lib/doctorDisplay";
import { whatsappLink } from "@/lib/company";
import { formatPkr } from "@/lib/fees";
import { doctorPhoto, type PublicDoctor } from "@/lib/publicDoctors";

// The list arrives server-rendered; search and the specialty filter run in
// the browser so the page never shows a bare loading state to crawlers.
export function DoctorsDirectory({ doctors, initialSpecialty = "", initialQuery = "" }: { doctors: PublicDoctor[]; initialSpecialty?: string; initialQuery?: string }) {
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [q, setQ] = useState(initialQuery);

  const shown = useMemo(() => {
    return doctors.filter((d) => (!specialty || d.specialization === specialty) && doctorMatchesQuery(d, q));
  }, [doctors, specialty, q]);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="relative block">
          <span className="sr-only">Search by name, specialty or city</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Doctor, specialty or city"
            className="h-12 w-full rounded-xl border border-border bg-bg-surface pl-9 pr-3 text-base text-text-primary outline-none focus-visible:border-accent"
          />
        </label>
        <label className="block">
          <span className="sr-only">Specialty</span>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="h-12 w-full rounded-xl border border-border bg-bg-surface px-3 text-base text-text-primary outline-none focus-visible:border-accent"
          >
            <option value="">All specialties</option>
            {SPECIALIZATIONS.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {shown.length === 0 && (
        <div data-testid="doctors-empty" className="rounded-2xl border border-border bg-bg-surface p-5 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-text-primary sm:text-2xl">
            {specialty && !q.trim() ? `No ${specialtyLabel(specialty)} is listed yet` : "No doctors match this search yet"}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-text-secondary">
            {specialty && !q.trim()
              ? "We only list doctors after their registration has been checked, so this specialty is not available to book right now. You can describe your symptoms and we will suggest the right kind of doctor, or message us and we will help."
              : "Try a different word, another specialty or city, or clear the filters. You can also describe your symptoms and we will suggest a specialty."}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/triage" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-[15px] font-semibold text-accent-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
              <Stethoscope className="h-4 w-4" aria-hidden /> Book a Visit <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => { setSpecialty(""); setQ(""); }}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-border px-6 text-[15px] font-semibold text-text-primary hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Show all doctors
            </button>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-6 text-[15px] font-semibold text-text-primary hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
              <MessageCircle className="h-4 w-4" aria-hidden /> Ask us on WhatsApp
            </a>
          </div>
        </div>
      )}

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="doctor-list">
        {shown.map((d) => (
          <li key={d.id}>
            <Link
              href={`/doctors/${d.id}`}
              className="flex min-w-0 gap-4 rounded-2xl border border-border bg-bg-surface p-4 transition-colors hover:border-accent"
            >
              <DoctorAvatar name={d.full_name} url={doctorPhoto(d)} className="h-16 w-16 text-lg" />
              <div className="min-w-0 flex-1">
                <h2 className="flex flex-wrap items-center gap-x-2 text-base font-semibold text-text-primary">
                  <span className="break-words">{doctorName(d.full_name)}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-medium text-accent"><BadgeCheck className="h-4 w-4" aria-hidden /> Licensed</span>
                </h2>
                <p className="text-sm text-text-secondary">{[specialtyLabel(d.specialization), d.city, d.country].filter(Boolean).join(" · ")}</p>
                <p className="text-sm text-text-muted">Reg. {d.pmdc_number}</p>
                <div className="mt-2 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm font-semibold text-text-primary">
                    {d.consultation_fee_pkr > 0 ? formatPkr(d.consultation_fee_pkr) : "Fee not listed"}
                  </span>
                  <span className="inline-flex min-h-[40px] items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-fg">View times</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
