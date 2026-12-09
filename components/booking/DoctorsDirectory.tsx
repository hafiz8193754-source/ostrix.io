"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Search } from "lucide-react";

import { DoctorAvatar } from "@/components/booking/DoctorAvatar";
import { SPECIALIZATIONS } from "@/components/doctor/registration/types";
import { doctorName, specialtyLabel } from "@/lib/doctorDisplay";
import { formatPkr } from "@/lib/fees";
import { doctorPhoto, type PublicDoctor } from "@/lib/publicDoctors";

// The list arrives server-rendered; search and the specialty filter run in
// the browser so the page never shows a bare loading state to crawlers.
export function DoctorsDirectory({ doctors, initialSpecialty = "" }: { doctors: PublicDoctor[]; initialSpecialty?: string }) {
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return doctors.filter(
      (d) =>
        (!specialty || d.specialization === specialty) &&
        (!term || `${d.full_name} ${d.city} ${d.clinic_name || ""}`.toLowerCase().includes(term))
    );
  }, [doctors, specialty, q]);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="relative block">
          <span className="sr-only">Search by name or city</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or city"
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
        <div data-testid="doctors-empty" className="rounded-2xl border border-border bg-bg-surface p-6 text-base text-text-secondary">
          No verified doctors match this search yet. Try another specialty or clear the search.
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
