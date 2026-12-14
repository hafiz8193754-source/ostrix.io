import Link from "next/link";
import { ArrowRight, BadgeCheck, FileCheck2, MessageCircle, ShieldCheck, Stethoscope } from "lucide-react";

import { PublicHeader } from "@/components/booking/PublicHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DoctorsDirectory } from "@/components/booking/DoctorsDirectory";
import { createAnonAuthClient } from "@/lib/serverAuth";
import { listApprovedDoctors, type PublicDoctor } from "@/lib/publicDoctors";
import { LICENSING_NOTE, whatsappLink } from "@/lib/company";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { parseQueryParam, parseSpecialtyParam } from "@/lib/discovery";

// Server-rendered so search engines and link previews see the real list
// (or the real "being verified" explanation), never a loading spinner.
export const dynamic = "force-dynamic";

async function loadDoctors(): Promise<PublicDoctor[]> {
  try {
    return await listApprovedDoctors(createAnonAuthClient());
  } catch {
    return [];
  }
}

const STEPS = [
  { icon: FileCheck2, title: "Registration checked", body: "Each doctor registers with their medical council registration number and qualifications." },
  { icon: ShieldCheck, title: "Verified by our team", body: "The Doctiva team checks the registration before the profile is published." },
  { icon: BadgeCheck, title: "Profile goes live", body: "Only verified doctors appear here, with their specialty, city, fee and open times." },
];

function EmptyState() {
  return (
    <section data-testid="doctors-empty" aria-labelledby="verifying-heading" className="flex flex-col gap-6 rounded-2xl border border-border bg-bg-surface p-5 sm:p-8">
      <div>
        <h2 id="verifying-heading" className="font-display text-xl font-semibold text-text-primary sm:text-2xl">Doctors are being verified</h2>
        <p className="mt-2 text-base leading-relaxed text-text-secondary">
          Verified doctor profiles appear on this page as soon as each doctor's registration has been checked. We never list a doctor before that check is complete. You can still start with your symptoms now, or message us and we will help you.
        </p>
      </div>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="rounded-xl border border-border-subtle bg-bg-base p-4">
            <Icon className="h-5 w-5 text-accent" aria-hidden />
            <h3 className="mt-2 text-base font-semibold text-text-primary">{i + 1}. {title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">{body}</p>
          </li>
        ))}
      </ol>
      <p className="text-sm leading-relaxed text-text-secondary">{LICENSING_NOTE}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/triage" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-[15px] font-semibold text-accent-fg">
          <Stethoscope className="h-4 w-4" aria-hidden /> Start with your symptoms <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-6 text-[15px] font-semibold text-text-primary hover:border-accent">
          <MessageCircle className="h-4 w-4" aria-hidden /> Ask us on WhatsApp
        </a>
      </div>
      <p className="text-sm text-text-secondary">
        Are you a doctor? <Link href="/doctor/register" className="font-semibold text-accent underline-offset-4 hover:underline">Join Doctiva</Link> and we will verify your registration.
      </p>
    </section>
  );
}

export default async function DoctorsPage({ searchParams }: { searchParams?: { specialty?: string; specialization?: string; q?: string } }) {
  const doctors = await loadDoctors();
  const initialSpecialty = parseSpecialtyParam(searchParams);
  const initialQuery = parseQueryParam(searchParams?.q);

  return (
    <div className="min-h-screen bg-bg-base">
      <PublicHeader />
      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-text-primary sm:text-3xl">Find a doctor</h1>
          <p className="mt-1 text-base text-text-secondary">Every doctor listed has been checked by the Doctiva team before their profile goes live. Choose a doctor, pick a time, and see them by video from home.</p>
        </div>
        {doctors.length > 0 ? <DoctorsDirectory key={`${initialSpecialty}|${initialQuery}`} doctors={doctors} initialSpecialty={initialSpecialty} initialQuery={initialQuery} /> : <EmptyState />}
        <p className="text-sm text-text-secondary"><span className="font-semibold text-text-primary">Not for emergencies.</span> {EMERGENCY_NOTICE}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
