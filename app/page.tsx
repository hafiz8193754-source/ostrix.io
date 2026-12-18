import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Baby, BadgeCheck, Bone, Brain, Check, Eye, FileSignature, Flower2,
  HeartPulse, Lock, Search, Siren, Smile, Stethoscope, Utensils, Video,
} from "lucide-react";

import { BRAND } from "@/lib/brand";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { siteUrl } from "@/lib/site";
import { LICENSING_NOTE, whatsappLink } from "@/lib/company";
import { CompanyInfo } from "@/components/home/CompanyInfo";
import { QuickActions } from "@/components/home/QuickActions";
import { DiscoverDoctors } from "@/components/home/DiscoverDoctors";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const DESCRIPTION =
  "See a doctor online, from home. Describe your symptoms, book a video visit, and receive a prescription your doctor signs.";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} — See a doctor online, from home` },
  description: DESCRIPTION,
  keywords: ["online doctor", "video consultation", "telehealth", "signed prescription", "see a doctor from home"],
  alternates: { canonical: siteUrl() },
  openGraph: {
    title: `${BRAND.name} — See a doctor online, from home`,
    description: DESCRIPTION,
    url: siteUrl(),
    type: "website",
    siteName: BRAND.name,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: `${BRAND.name} — See a doctor online, from home`, description: DESCRIPTION },
};

const STEPS = [
  {
    title: "Describe your symptoms",
    body: "Describe your symptoms in your own words. If something sounds like an emergency, we stop and point you to local emergency care.",
    src: "/images/stock/laptop-home.webp",
    width: 1600,
    height: 1100,
    alt: "Hands typing on a laptop at a bright table.",
  },
  {
    title: "Book a video visit",
    body: "We suggest a specialty. You choose a doctor, pick a time, and join by video or audio in your browser.",
    src: "/images/stock/doctor-video.webp",
    width: 1600,
    height: 1060,
    alt: "A clinician at a desk on a laptop video call.",
  },
  {
    title: "Get a signed prescription",
    body: "Your doctor reviews and digitally signs the prescription. You can download it, and a pharmacy can check the code.",
    src: "/images/stock/medicine.webp",
    width: 1400,
    height: 1000,
    alt: "A weekly pill organizer filled with tablets and capsules.",
  },
];

const CARE = [
  { icon: Stethoscope, title: "Everyday illness", body: "Fever, cough, sore throat, and symptoms that are hard to place." },
  { icon: HeartPulse, title: "Heart and breathing", body: "Ongoing heart or lung concerns, seen by the matching specialist." },
  { icon: Baby, title: "Children", body: "When the person who is unwell is a child, we route you to a pediatrician." },
  { icon: Flower2, title: "Women's health", body: "Periods, pregnancy concerns, and other gynecology visits." },
  { icon: Utensils, title: "Stomach and digestion", body: "Pain, nausea, diarrhoea, constipation, and acidity." },
  { icon: Bone, title: "Bones and joints", body: "Joint pain, back pain, sprains, and similar problems." },
  { icon: Brain, title: "Mental health", body: "Anxiety, low mood, and sleep problems, with a psychiatrist." },
  { icon: Eye, title: "Eyes and ears", body: "Vision changes, ear pain, sinus trouble, and sore throats." },
  { icon: Smile, title: "Teeth and skin", body: "Tooth pain, rashes, acne, and other skin concerns." },
];

const OUTCOMES = [
  { icon: FileSignature, title: "A signed prescription", body: "Your doctor reviews it and signs it digitally. Each one has a code a pharmacy can check on our verify page." },
  { icon: Lock, title: "Your records in My Care", body: "Appointments and signed prescriptions stay in your account, for you and the doctors you book." },
  { icon: Video, title: "Follow-up visits when you need them", body: "Book another video visit if you need to be seen again. There is no separate follow-up plan to join." },
];

const FAQS = [
  { q: "What is Doctiva?", a: "Doctiva is an online doctor service. You describe your symptoms, book a video visit, and receive a prescription your doctor has signed." },
  { q: "Is the AI my doctor?", a: "No. AI helps sort what you wrote and suggest a specialty. It does not diagnose, and it does not issue a prescription. A licensed doctor reviews, edits, and signs every prescription." },
  { q: "What does it cost?", a: "The symptom check is free. You pay the consultation fee shown on that doctor's profile. Doctiva does not add a separate platform fee on top." },
  { q: "How do I pay?", a: "By Easypaisa, JazzCash, or bank transfer. After you book, My care shows the payment details. Submit your transaction reference or ID and upload your receipt or screenshot, and the team confirms it. Card payments are not available." },
  { q: "Who are the doctors?", a: LICENSING_NOTE },
  { q: "What if it is an emergency?", a: EMERGENCY_NOTICE },
  { q: "Which devices work?", a: "A current browser on a phone, tablet, or computer. For the visit, allow the microphone, and the camera if you want video." },
  { q: "How can a pharmacy check my prescription?", a: "Each signed prescription has a verification code. The pharmacy opens the verify link to confirm it is genuine and unchanged." },
  { q: "I am a doctor. Can I join?", a: "Yes. Register with your medical registration. We verify it before your profile goes live." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
      <span aria-hidden className="h-px w-6 bg-accent" /> {children}
    </p>
  );
}


export default function Landing() {
  return (
    <div className="home-readable min-h-screen bg-bg-base text-text-primary">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-bg-surface focus:px-3 focus:py-2">Skip to content</a>

      <SiteHeader />

      <main id="main">
        <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-bg-base lg:flex lg:min-h-[540px] lg:items-center xl:min-h-[560px]">
          {/* Full-bleed photo on desktop (edge to edge). On mobile it is a full-width band above the text. */}
          <div className="relative h-[190px] w-full sm:h-[260px] lg:absolute lg:inset-0 lg:h-auto">
            <Image
              src="/images/stock/hero-online-consultation.webp"
              alt="A patient at home on a sofa during an online video consultation, with a doctor wearing a headset visible on the laptop screen."
              fill
              priority
              quality={90}
              sizes="100vw"
              className="object-cover object-[62%_40%] lg:object-[50%_50%]"
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-10 pt-6 sm:px-8 sm:pt-8 lg:px-10 lg:py-12">
            {/* Desktop: solid white card sits in the calm gap between the patient and the laptop, so it never covers her face or the doctor on the screen. */}
            <div className="home-reveal lg:ml-[33%] lg:w-[36%] lg:min-w-[400px] lg:max-w-[520px] lg:rounded-[24px] lg:border lg:border-border lg:bg-bg-base lg:p-6 lg:shadow-[0_20px_50px_-24px_rgba(17,24,39,0.35)] xl:p-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                <Video className="h-3.5 w-3.5" aria-hidden /> Online doctor consultations
              </p>
              <h1 id="hero-title" className="font-display mt-4 text-[2rem] font-bold leading-[1.15] tracking-[-0.02em] text-text-primary sm:text-4xl lg:mt-4 lg:text-[2.2rem] xl:text-[2.4rem]">
                See a doctor online, <span className="text-accent">from home.</span>
              </h1>
              <p className="mt-4 max-w-lg text-base leading-[1.7] text-text-secondary lg:mt-3 lg:text-[15px]">
                Describe your symptoms, book a video visit with a licensed doctor, and receive a prescription your doctor has signed.
              </p>

              <form action="/doctors" method="get" role="search" aria-label="Search for a doctor" className="mt-6 sm:max-w-xl lg:mt-5 lg:max-w-none">
                <label htmlFor="hero-search" className="sr-only">Doctor name, specialty or city</label>
                <div className="flex h-[52px] items-center rounded-full border border-border bg-bg-surface pl-4 pr-1.5 shadow-sm focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/40">
                  <Search className="h-4 w-4 shrink-0 text-text-muted" aria-hidden />
                  <input
                    id="hero-search"
                    name="q"
                    type="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    maxLength={80}
                    placeholder="Doctor, specialty or city"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-text-primary placeholder:text-text-muted focus:outline-none"
                  />
                  <button type="submit" className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-cta px-4 text-sm font-semibold text-cta-fg transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                    Search
                  </button>
                </div>
              </form>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-4 lg:items-stretch">
                <Link
                  href="/triage"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-cta px-6 text-[15px] font-semibold text-cta-fg shadow-sm transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:min-w-[190px] lg:min-w-0 lg:flex-1"
                >
                  Book a Visit <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href="/doctors"
                  className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-full border border-border bg-bg-surface px-6 text-[15px] font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:min-w-[190px] lg:min-w-0 lg:flex-1"
                >
                  Find a Doctor
                </Link>
              </div>

              <p className="mt-4 text-sm text-text-secondary lg:mt-3">
                Prefer to chat?{" "}
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Message us on WhatsApp
                </a>
              </p>

              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-border-subtle pt-5 text-sm font-medium text-text-primary lg:mt-4 lg:pt-3" aria-label="Why patients use Doctiva">
                <li className="inline-flex items-center gap-2"><BadgeCheck className="h-[18px] w-[18px] text-accent" aria-hidden /> PMDC-verified doctors</li>
                <li className="inline-flex items-center gap-2"><Video className="h-[18px] w-[18px] text-accent" aria-hidden /> Video visits</li>
                <li className="inline-flex items-center gap-2"><FileSignature className="h-[18px] w-[18px] text-accent" aria-hidden /> Doctor-signed prescriptions</li>
              </ul>
              <QuickActions />
            </div>
          </div>
        </section>

        <DiscoverDoctors />

        <section id="how-it-works" aria-labelledby="hiw-title" className="scroll-mt-24 border-y border-border-subtle bg-bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <Eyebrow>How it works</Eyebrow>
            <h2 id="hiw-title" className="font-display mt-3 max-w-2xl text-3xl font-bold sm:text-5xl">See a doctor in three simple steps</h2>
            <p className="mt-4 max-w-xl text-text-secondary">AI only helps organise what you write. Your doctor makes every medical decision.</p>
            <ol className="mt-12 grid gap-6 lg:gap-8 lg:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="home-card overflow-hidden rounded-3xl border border-border bg-bg-base shadow-card">
                  <Image src={step.src} alt={step.alt} width={step.width} height={step.height} sizes="(min-width: 1024px) 30vw, 100vw" loading="eager" className="aspect-[3/2] w-full object-cover" />
                  <div className="p-6 sm:p-7">
                    <p className="text-xs font-semibold text-accent">Step {i + 1}</p>
                    <h3 className="font-display mt-1 text-xl font-bold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="care" aria-labelledby="care-title" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_1fr]">
              <div>
                <Eyebrow>Conditions we help with</Eyebrow>
                <h2 id="care-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">Care for everyday health concerns</h2>
                <p className="mt-4 max-w-xl text-text-secondary">Describe the problem and we suggest a specialty. You choose the doctor. This is not a diagnosis.</p>
              </div>
              <div className="overflow-hidden rounded-3xl border border-border shadow-card">
                <Image src="/images/stock/family-care.webp" alt="An older woman and her adult daughter smiling together outdoors." width={1800} height={1200} sizes="(min-width: 1024px) 40vw, 100vw" loading="eager" className="aspect-[16/9] w-full object-cover" />
              </div>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CARE.map(({ icon: Icon, title, body }) => (
                <li key={title} className="home-card rounded-2xl border border-border bg-bg-surface p-6 shadow-card">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon className="h-5 w-5" aria-hidden /></span>
                  <h3 className="font-display mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-text-muted">
              Other specialties are on the doctor list too, including neurology, endocrinology, urology, and oncology.{" "}
              <Link href="/doctors" className="font-semibold text-accent">Browse doctors</Link>
            </p>
          </div>
        </section>

        <section id="what-you-get" aria-labelledby="get-title" className="scroll-mt-24 bg-bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="overflow-hidden rounded-3xl border border-border shadow-card">
              <Image src="/images/stock/stethoscope.webp" alt="Close-up of a stethoscope on teal medical scrubs." width={1400} height={1000} sizes="(min-width: 1024px) 36vw, 100vw" loading="eager" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div>
              <Eyebrow>What is included</Eyebrow>
              <h2 id="get-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">What you receive after your visit</h2>
              <ul className="mt-8 space-y-5">
                {OUTCOMES.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon className="h-5 w-5" aria-hidden /></span>
                    <div>
                      <h3 className="font-display text-lg font-semibold">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-text-secondary">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="trust" aria-labelledby="trust-title" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <Eyebrow>Trust and safety</Eyebrow>
            <h2 id="trust-title" className="font-display mt-3 max-w-2xl text-3xl font-bold sm:text-5xl">Verified doctors, clear safety guidance</h2>
            <ul className="mt-12 grid gap-5 md:grid-cols-3">
              <li className="home-card rounded-3xl border border-border bg-bg-surface p-6 shadow-card">
                <BadgeCheck className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="font-display mt-4 text-xl font-bold">Registration checked before going live</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">We check each doctor&apos;s registration before their profile goes live. Your visits and prescriptions stay in your account.</p>
              </li>
              <li className="home-card rounded-3xl border border-border bg-bg-surface p-6 shadow-card">
                <Lock className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="font-display mt-4 text-xl font-bold">Support when you need it</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">Email or call if you have a question about a visit or your account.</p>
                <CompanyInfo className="mt-4" />
              </li>
              <li className="home-card rounded-3xl border border-border bg-warm-soft p-6">
                <Siren className="h-6 w-6 text-warm-strong" aria-hidden />
                <h3 className="font-display mt-4 text-xl font-bold">Not an emergency service</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{EMERGENCY_NOTICE}</p>
              </li>
            </ul>
          </div>
        </section>

        <section id="for-doctors" aria-labelledby="for-doctors-title" className="scroll-mt-24 px-5 pb-20 sm:px-8 sm:pb-28 lg:pb-32">
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-3xl bg-accent p-8 text-accent-fg shadow-lift sm:p-14 lg:p-16 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-95">For doctors</p>
              <h2 id="for-doctors-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">Join Doctiva and see patients by video, on your own schedule</h2>
              <ul className="mt-6 space-y-3 text-[15px] leading-relaxed opacity-90">
                {[
                  "Register with your medical registration. We verify it before you go live.",
                  "Take the visit in the browser, with notes you write and a prescription you sign.",
                  "Patients pay the consultation fee you set, shown on your profile.",
                ].map((t) => (
                  <li key={t} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4 lg:items-end">
              <Link href="/doctor/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-bg-surface px-7 text-[15px] font-semibold text-text-primary shadow-card transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bg-surface">
                Register as a doctor <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/doctor/dashboard" className="text-sm underline-offset-4 opacity-95 hover:underline">Already registered? Doctor dashboard</Link>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 border-t border-border-subtle bg-bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <Eyebrow>FAQ</Eyebrow>
              <h2 id="faq-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">Frequently asked questions</h2>
              <p className="mt-4 text-text-secondary">Answers about visits, payment, prescriptions and safety.</p>
            </div>
            <div className="space-y-4 md:pr-36">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group rounded-2xl border border-border bg-bg-base p-5 sm:p-6 open:border-accent/40 open:bg-accent-soft/40">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                    {q}
                    <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bg-surface text-lg leading-none text-accent shadow-card transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent px-6 py-16 text-center text-accent-fg shadow-lift sm:py-20">
            <div aria-hidden className="bg-grid absolute inset-0 opacity-20" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold sm:text-5xl">Ready to see a doctor?</h2>
              <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed opacity-90">Start with your symptoms. Nothing is booked until you choose a doctor, and the symptom check is free.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/triage" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-bg-surface px-7 text-[15px] font-semibold text-text-primary shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bg-surface">
                  Start with symptoms <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/doctors" className="inline-flex h-12 items-center justify-center rounded-xl border border-current/30 px-7 text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bg-surface">
                  Browse doctors
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
