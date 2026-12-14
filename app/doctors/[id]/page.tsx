import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";

import { PublicHeader } from "@/components/booking/PublicHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DoctorAvatar } from "@/components/booking/DoctorAvatar";
import { BookingForm } from "@/components/booking/BookingForm";
import { createAnonAuthClient } from "@/lib/serverAuth";
import { doctorPhoto, getApprovedDoctor, getDoctorSlots } from "@/lib/publicDoctors";
import { doctorName, specialtyLabel } from "@/lib/doctorDisplay";
import { formatPkr } from "@/lib/fees";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return { title: "Doctor" };
  const doctor = await getApprovedDoctor(createAnonAuthClient(), params.id);
  if (!doctor) return { title: "Doctor" };
  const title = doctorName(doctor.full_name);
  const description = `${title}, ${specialtyLabel(doctor.specialization)} in ${doctor.city}. Book an online or walk-in visit on Doctiva.`;
  const url = `${siteUrl()}/doctors/${doctor.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} — Doctiva`, description, url, type: "profile", siteName: "Doctiva" },
    twitter: { card: "summary_large_image", title: `${title} — Doctiva`, description },
  };
}

export default async function DoctorProfilePage({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const db = createAnonAuthClient();
  const doctor = await getApprovedDoctor(db, params.id);
  if (!doctor) notFound();
  const days = await getDoctorSlots(db, doctor.id);
  // Facts from the verified profile only. No ratings or reviews.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: doctorName(doctor.full_name),
    url: `${siteUrl()}/doctors/${doctor.id}`,
    medicalSpecialty: specialtyLabel(doctor.specialization),
    address: { "@type": "PostalAddress", addressLocality: doctor.city, ...(doctor.country ? { addressCountry: doctor.country } : {}) },
    ...(doctor.languages?.length ? { knowsLanguage: doctor.languages } : {}),
  };

  return (
    <div className="min-h-screen bg-bg-base">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PublicHeader />
      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-5 px-4 py-6 md:grid-cols-[1fr_1.2fr]">
        <section className="flex min-w-0 flex-col gap-4">
          <Link href="/doctors" className="inline-flex min-h-[44px] items-center gap-1 self-start text-sm font-medium text-text-secondary hover:text-text-primary">
            <ArrowLeft className="h-4 w-4" /> All doctors
          </Link>
          <div className="flex min-w-0 items-center gap-4">
            <DoctorAvatar name={doctor.full_name} url={doctorPhoto(doctor)} className="h-20 w-20 text-2xl sm:h-24 sm:w-24" />
            <div className="min-w-0">
              <h1 className="break-words font-display text-2xl font-bold text-text-primary">{doctorName(doctor.full_name)}</h1>
              <p className="text-base text-text-secondary">{specialtyLabel(doctor.specialization)}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-accent"><BadgeCheck className="h-4 w-4" /> Licensed</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-bg-surface p-4 text-sm">
            <div><dt className="text-text-muted">Registration number</dt><dd className="font-semibold text-text-primary">{doctor.pmdc_number}</dd></div>
            <div className="col-span-2"><dt className="text-text-muted">Consultation fee</dt><dd className="font-semibold text-text-primary">{doctor.consultation_fee_pkr > 0 ? `${formatPkr(doctor.consultation_fee_pkr)} by Easypaisa, JazzCash, or bank transfer` : "Not listed"}</dd></div>
            <div><dt className="text-text-muted">Experience</dt><dd className="font-semibold text-text-primary">{doctor.experience_years} years</dd></div>
            <div><dt className="text-text-muted">City</dt><dd className="font-semibold text-text-primary">{doctor.city}</dd></div>
            {doctor.country && <div><dt className="text-text-muted">Country</dt><dd className="font-semibold text-text-primary">{doctor.country}</dd></div>}
            <div className="col-span-2"><dt className="text-text-muted">Qualifications</dt><dd className="break-words text-text-primary">{doctor.qualifications}</dd></div>
            {doctor.clinic_name && <div className="col-span-2"><dt className="text-text-muted">Clinic</dt><dd className="break-words text-text-primary">{doctor.clinic_name}</dd></div>}
            {doctor.languages?.length ? <div className="col-span-2"><dt className="text-text-muted">Languages</dt><dd className="text-text-primary">{doctor.languages.join(", ")}</dd></div> : null}
          </dl>
          {doctor.bio && <p className="whitespace-pre-line break-words text-base text-text-secondary">{doctor.bio}</p>}
        </section>

        <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-bg-surface p-4">
          <h2 className="font-display text-lg font-semibold text-text-primary">Book a time</h2>
          <BookingForm doctor={doctor} initialDays={days} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
