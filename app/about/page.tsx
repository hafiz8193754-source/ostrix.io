import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, FileSignature, Globe, Siren, Video } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { publicPageMetadata } from "@/lib/seo";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { CompanyInfo } from "@/components/home/CompanyInfo";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = publicPageMetadata({
  title: "About",
  description: `${BRAND.name} is an online doctor service. Describe your symptoms, book a video visit, and receive a prescription your doctor signs.`,
  path: "/about",
});

const POINTS = [
  { icon: Video, title: "A video visit, from home", body: "You describe your symptoms, choose a doctor, and talk by video or audio in your browser. No extra app." },
  { icon: BadgeCheck, title: "Licensed doctors", body: "We verify each doctor's registration before their profile goes live." },
  { icon: FileSignature, title: "A prescription the doctor signs", body: "AI can organise what you wrote. It does not diagnose, and it does not sign. Your doctor reviews the prescription and signs it." },
  { icon: Globe, title: "A UK company", body: "Doctiva is based in the United Kingdom. Your visits and prescriptions stay in your account." },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-5 py-10 pb-24">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label={`${BRAND.name} home`}><Logo size="sm" withWordmark /></Link>
        <Link href="/" className="flex items-center gap-1 text-sm text-text-secondary hover:text-accent"><ArrowLeft className="h-4 w-4" aria-hidden /> Home</Link>
      </div>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">About</p>
        <h1 className="font-display mt-3 text-4xl font-bold sm:text-5xl">A doctor, on a video call, from wherever you are.</h1>
        <p className="mt-4 text-lg leading-relaxed text-text-secondary">
          {BRAND.name} is for people who want to talk to a doctor without travelling to a clinic. You say what is wrong, book a time, and leave with a prescription that doctor has signed.
        </p>
      </header>
      <div className="overflow-hidden rounded-3xl border border-border shadow-card">
        <Image
          src="/images/stock/family-care.webp"
          alt="An older woman and her adult daughter smiling together outdoors."
          width={1800}
          height={1200}
          sizes="(min-width: 768px) 720px, 100vw"
          loading="eager"
          className="aspect-[3/2] w-full object-cover"
        />
      </div>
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
      <CompanyInfo className="rounded-2xl border border-border bg-bg-surface p-5 text-sm" />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg"><Link href="/triage">Start with symptoms</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/doctors">Browse doctors</Link></Button>
      </div>
      <p className="text-xs text-text-muted">Photos are illustrative and do not show Doctiva doctors or patients.</p>
    </div>
    <SiteFooter />
    </div>
  );
}
