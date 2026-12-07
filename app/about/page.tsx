import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, FileSignature, Globe, Siren, Video } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { FEE_NOTE } from "@/lib/fees";
import { publicPageMetadata } from "@/lib/seo";
import { LICENSING_NOTE } from "@/lib/company";
import { OstrixLogo } from "@/components/brand/OstrixLogo";
import { Button } from "@/components/ui/button";
import { CompanyInfo } from "@/components/home/CompanyInfo";

export const metadata: Metadata = publicPageMetadata({
  title: "About",
  description: `${BRAND.name} is a UK company offering video consultations with PMDC-registered doctors licensed in Pakistan.`,
  path: "/about",
});

const POINTS = [
  { icon: Video, title: "A video visit, from home", body: "You describe your symptoms, choose a doctor, and talk by video or audio in your browser. No extra app." },
  { icon: BadgeCheck, title: "Doctors licensed in Pakistan", body: LICENSING_NOTE },
  { icon: FileSignature, title: "A prescription the doctor signs", body: "AI can organise what you wrote. It does not diagnose, and it does not sign. Your doctor reviews the prescription and signs it." },
  { icon: Globe, title: "A UK company", body: "Ostrix is based in the United Kingdom. Fees are the doctor's own consultation fee, in Pakistani rupees, paid by bank transfer." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-5 py-10 pb-24">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label={`${BRAND.name} home`}><OstrixLogo size="sm" withWordmark /></Link>
        <Link href="/" className="flex items-center gap-1 text-sm text-text-secondary hover:text-accent"><ArrowLeft className="h-4 w-4" aria-hidden /> Home</Link>
      </div>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">About</p>
        <h1 className="font-display mt-3 text-4xl font-bold sm:text-5xl">A doctor, on a video call, from wherever you are.</h1>
        <p className="mt-4 text-lg leading-relaxed text-text-secondary">
          {BRAND.name} is for people who want to talk to a doctor without travelling to a clinic. You say what is wrong, book a time, and leave with a prescription that doctor has signed.
        </p>
      </header>
      <figure className="overflow-hidden rounded-3xl border border-border shadow-card">
        <Image
          src="/images/stock/family-care.webp"
          alt="An older woman and her adult daughter smiling together outdoors."
          width={1800}
          height={1200}
          sizes="(min-width: 768px) 720px, 100vw"
          className="aspect-[3/2] w-full object-cover"
        />
        <figcaption className="bg-bg-surface px-4 py-3 text-xs leading-relaxed text-text-muted">
          You can book for yourself or for someone you look after. The people in this photograph are not Ostrix patients, and this is not an Ostrix clinic.
        </figcaption>
      </figure>
      <section className="grid gap-4">
        {POINTS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex gap-4 rounded-2xl border border-border bg-bg-surface p-5 shadow-card">
            <Icon className="h-6 w-6 shrink-0 text-accent" aria-hidden />
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">{body}</p>
            </div>
          </div>
        ))}
        <div className="flex gap-4 rounded-2xl border border-border bg-warm-soft p-5">
          <Siren className="h-6 w-6 shrink-0 text-warm-strong" aria-hidden />
          <div>
            <h2 className="font-semibold">Not for emergencies</h2>
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">{EMERGENCY_NOTICE}</p>
          </div>
        </div>
      </section>
      <p className="text-sm leading-relaxed text-text-secondary">{FEE_NOTE}</p>
      <CompanyInfo className="rounded-2xl border border-border bg-bg-surface p-5 text-sm" />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg"><Link href="/triage">Start with symptoms</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/doctors">Browse doctors</Link></Button>
      </div>
    </div>
  );
}
