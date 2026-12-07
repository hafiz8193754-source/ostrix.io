import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Baby, BadgeCheck, Bone, Brain, Check, Eye, FileSignature, Flower2,
  HeartPulse, Lock, Siren, Smile, Stethoscope, Utensils, Video,
} from "lucide-react";

import { BRAND } from "@/lib/brand";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { FEE_NOTE } from "@/lib/fees";
import { siteUrl } from "@/lib/site";
import { OstrixLogo } from "@/components/brand/OstrixLogo";
import { Button } from "@/components/ui/button";
import { LICENSING_NOTE } from "@/lib/company";
import { CompanyInfo } from "@/components/home/CompanyInfo";
import { HeaderActions, QuickActions } from "@/components/home/QuickActions";

const DESCRIPTION =
  "Video consultations from home with PMDC-registered doctors licensed in Pakistan. Describe your symptoms, book a visit, and receive a prescription your doctor signs.";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} — See a doctor online, from home` },
  description: DESCRIPTION,
  keywords: ["online doctor", "video consultation", "telehealth", "PMDC registered doctor", "signed prescription", "see a doctor from home"],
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
    title: "Tell us what is going on",
    body: "Describe your symptoms in your own words. If something sounds like an emergency, we stop and point you to local emergency care.",
    src: "/images/stock/laptop-home.webp",
    width: 1600,
    height: 1100,
    alt: "Hands typing on a laptop at a bright table.",
  },
  {
    title: "Book a video visit",
    body: "We suggest a specialty. You choose a PMDC-registered doctor, pick a time, and join by video or audio in your browser.",
    src: "/images/stock/doctor-video.webp",
    width: 1600,
    height: 1060,
    alt: "A clinician at a desk on a laptop video call.",
  },
  {
    title: "Leave with a signed prescription",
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
  { icon: Lock, title: "Your record in My care", body: "Appointments and signed prescriptions stay in your account, for you and the doctors you book." },
  { icon: Video, title: "A follow-up when you need one", body: "Book another video visit if you need to be seen again. There is no separate follow-up plan to join." },
];

const FAQS = [
  { q: "What is Ostrix?", a: "Ostrix is a way to see a doctor by video from home. You describe your symptoms, book a PMDC-registered doctor licensed in Pakistan, talk in the app, and receive a prescription that doctor has signed." },
  { q: "Is the AI my doctor?", a: "No. AI helps sort what you wrote and suggest a specialty. It does not diagnose, and it does not issue a prescription. A licensed doctor reviews, edits, and signs every prescription." },
  { q: "What does it cost?", a: FEE_NOTE + " The amount is the one on that doctor's profile. Ostrix does not add a separate platform fee on top." },
  { q: "How do I pay?", a: "By bank transfer. After you book, My care shows the account details. Upload your transfer receipt and the team confirms it. Card payments are not available." },
  { q: "Where are the doctors licensed?", a: LICENSING_NOTE },
  { q: "Can I use Ostrix outside Pakistan?", a: "Yes, if you have an internet connection. Doctors are licensed in Pakistan. If you are somewhere else, check the local rules on online consultations and on using a prescription from another country." },
  { q: "What if it is an emergency?", a: EMERGENCY_NOTICE },
  { q: "Which devices work?", a: "A current browser on a phone, tablet, or computer. For the visit, allow the microphone, and the camera if you want video." },
  { q: "How can a pharmacy check my prescription?", a: "Each signed prescription has a verification code. The pharmacy opens the verify link to confirm it is genuine and unchanged." },
  { q: "I am a doctor. Can I join?", a: "Yes. Register with your PMDC number and credentials. The Ostrix team checks them before your profile can go live." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
      <span aria-hidden className="h-px w-6 bg-accent" /> {children}
    </p>
  );
}

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#care", label: "What we help with" },
  { href: "#what-you-get", label: "What you get" },
  { href: "#for-doctors", label: "For doctors" },
  { href: "#faq", label: "FAQ" },
];

export default function Landing() {
  return (
    <div className="min-h-screen pb-24 text-text-primary sm:pb-8">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-bg-surface focus:px-3 focus:py-2">Skip to content</a>

      <header className="sticky top-0 z-40 border-b border-border-subtle/70 bg-bg-base/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label={`${BRAND.name} home`}><OstrixLogo size="sm" withWordmark /></Link>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-text-secondary lg:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="transition-colors hover:text-accent">{item.label}</a>
            ))}
          </nav>
          <HeaderActions />
        </div>
        <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-3 text-sm font-medium text-text-secondary lg:hidden">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="shrink-0 py-1 hover:text-accent">{item.label}</a>
          ))}
        </nav>
      </header>

      <main id="main">
        <section className="relative overflow-hidden bg-mesh px-5 pb-16 pt-10 sm:pb-24 sm:pt-16">
          <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="home-reveal">
              <p className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-bg-surface/80 px-3 py-1.5 text-xs font-semibold text-accent shadow-card backdrop-blur">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Video visits with PMDC-registered doctors
              </p>
              <h1 className="font-display mt-5 text-[2.5rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                See a doctor online, <span className="text-gradient">from home.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">
                Describe your symptoms, book a video visit, and leave with a prescription your doctor has signed.
              </p>
              <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-text-primary">{FEE_NOTE}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/triage">Start with symptoms <ArrowRight className="h-4 w-4" aria-hidden /></Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/doctors">Browse doctors</Link>
                </Button>
              </div>
              <ul className="mt-6 flex flex-col gap-2 text-sm text-text-secondary sm:flex-row sm:flex-wrap sm:gap-x-5">
                <li className="flex items-center gap-1.5"><Check className="h-4 w-4 shrink-0 text-accent" aria-hidden /> Doctor signs every prescription</li>
                <li className="flex items-center gap-1.5"><Check className="h-4 w-4 shrink-0 text-accent" aria-hidden /> Video visit in your browser</li>
                <li className="flex items-center gap-1.5"><Check className="h-4 w-4 shrink-0 text-accent" aria-hidden /> Licensed in Pakistan</li>
              </ul>
              <p className="mt-5 mr-16 flex max-w-xl items-start gap-2 rounded-xl bg-warm-soft py-2.5 pl-3 pr-3 text-xs leading-relaxed text-text-secondary sm:mr-0">
                <Siren className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warm-strong" aria-hidden />
                <span>{EMERGENCY_NOTICE}</span>
              </p>
              <p className="mt-3 max-w-xl text-xs leading-relaxed text-text-muted">{LICENSING_NOTE}</p>
              <QuickActions />
            </div>
            <figure className="home-reveal home-delay-2 relative mx-auto w-full max-w-[560px]">
              <Image
                src="/images/stock/hero-consult.webp"
                alt="A clinician on a laptop video call with someone who is at home, in a bright room."
                width={1800}
                height={1350}
                priority
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
              />
              <figcaption className="mt-3 text-xs leading-relaxed text-text-muted">
                A video visit, from home. People in photographs are not Ostrix doctors, patients, or staff.
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="hiw-title" className="scroll-mt-24 border-y border-border-subtle bg-bg-surface px-5 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <Eyebrow>How it works</Eyebrow>
            <h2 id="hiw-title" className="font-display mt-3 max-w-2xl text-3xl font-bold sm:text-5xl">Three steps. A real doctor at the end.</h2>
            <p className="mt-4 max-w-xl text-text-secondary">AI only helps organise what you wrote. The doctor makes every medical decision.</p>
            <ol className="mt-12 grid gap-6 lg:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="home-card overflow-hidden rounded-3xl border border-border bg-bg-base shadow-card">
                  <Image src={step.src} alt={step.alt} width={step.width} height={step.height} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[3/2] w-full object-cover" />
                  <div className="p-6">
                    <p className="text-xs font-semibold text-accent">Step {i + 1}</p>
                    <h3 className="font-display mt-1 text-xl font-bold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="care" aria-labelledby="care-title" className="scroll-mt-24 px-5 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_1fr]">
              <div>
                <Eyebrow>What we can help with</Eyebrow>
                <h2 id="care-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">The kinds of visit people book</h2>
                <p className="mt-4 max-w-xl text-text-secondary">Tell us the problem and we suggest a specialty. You still choose the doctor. This is not a diagnosis.</p>
              </div>
              <figure className="overflow-hidden rounded-3xl border border-border shadow-card">
                <Image src="/images/stock/family-care.webp" alt="An older woman and her adult daughter smiling together outdoors." width={1800} height={1200} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[16/9] w-full object-cover" />
                <figcaption className="bg-bg-surface px-4 py-2 text-xs text-text-muted">Care for yourself or someone you look after. The people in this photograph are not Ostrix patients.</figcaption>
              </figure>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CARE.map(({ icon: Icon, title, body }) => (
                <li key={title} className="home-card rounded-2xl border border-border bg-bg-surface p-5 shadow-card">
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

        <section id="what-you-get" aria-labelledby="get-title" className="scroll-mt-24 bg-bg-surface px-5 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <figure className="overflow-hidden rounded-3xl border border-border shadow-card">
              <Image src="/images/stock/stethoscope.webp" alt="Close-up of a stethoscope on teal medical scrubs." width={1400} height={1000} sizes="(min-width: 1024px) 36vw, 100vw" className="aspect-[4/3] w-full object-cover" />
              <figcaption className="bg-bg-base px-4 py-2 text-xs text-text-muted">Illustrative photograph. Not an Ostrix doctor or an Ostrix clinic.</figcaption>
            </figure>
            <div>
              <Eyebrow>What you get</Eyebrow>
              <h2 id="get-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">A visit you can take with you</h2>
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

        <section id="trust" aria-labelledby="trust-title" className="scroll-mt-24 px-5 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <Eyebrow>Why you can trust it</Eyebrow>
            <h2 id="trust-title" className="font-display mt-3 max-w-2xl text-3xl font-bold sm:text-5xl">Clear about who the doctors are</h2>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              <li className="home-card rounded-3xl border border-border bg-bg-surface p-6 shadow-card">
                <BadgeCheck className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="font-display mt-4 text-xl font-bold">Checked before they consult</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{LICENSING_NOTE} The Ostrix team reviews a doctor&apos;s PMDC registration before the profile can go live.</p>
              </li>
              <li className="home-card rounded-3xl border border-border bg-bg-surface p-6 shadow-card">
                <Lock className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="font-display mt-4 text-xl font-bold">A UK company</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">Ostrix is based in the United Kingdom. Your visits and prescriptions stay in your account.</p>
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

        <section id="for-doctors" aria-labelledby="for-doctors-title" className="scroll-mt-24 px-5 pb-20 sm:pb-28">
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-3xl bg-accent p-8 text-accent-fg shadow-lift sm:p-14 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">For doctors</p>
              <h2 id="for-doctors-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">See patients by video, on the hours you set</h2>
              <ul className="mt-6 space-y-3 text-[15px] leading-relaxed opacity-90">
                {[
                  "Register with your PMDC number. The team verifies it before you go live.",
                  "Take the visit in the browser, with notes you write and a prescription you sign.",
                  "Patients pay the fee you set, in Pakistani rupees, by bank transfer.",
                ].map((t) => (
                  <li key={t} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4 lg:items-end">
              <Link href="/doctor/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-bg-surface px-7 text-[15px] font-semibold text-text-primary shadow-card transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bg-surface">
                Register as a doctor <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/doctor/dashboard" className="text-sm underline-offset-4 opacity-80 hover:underline">Already registered? Doctor dashboard</Link>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 border-t border-border-subtle bg-bg-surface px-5 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <Eyebrow>FAQ</Eyebrow>
              <h2 id="faq-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">Questions, before you book</h2>
              <p className="mt-4 text-text-secondary">Written for patients in any country. The doctors themselves are licensed in Pakistan.</p>
            </div>
            <div className="space-y-3 md:pr-36">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group rounded-2xl border border-border bg-bg-base p-5 open:border-accent/40 open:bg-accent-soft/40">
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

        <section className="px-5 py-20">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent px-6 py-16 text-center text-accent-fg shadow-lift sm:py-20">
            <div aria-hidden className="bg-grid absolute inset-0 opacity-20" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold sm:text-5xl">Ready to talk to a doctor?</h2>
              <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed opacity-90">Start with your symptoms. It does not book a visit until you choose a doctor, and the symptom check is free.</p>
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

      <footer className="border-t border-border-subtle bg-bg-surface px-5 py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <OstrixLogo size="sm" withWordmark />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-muted">Online doctor visits, from home. {EMERGENCY_NOTICE}</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-text-muted">{LICENSING_NOTE}</p>
            <CompanyInfo className="mt-4 max-w-sm" />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2.5 text-sm text-text-secondary sm:grid-cols-3">
            <Link href="/triage" className="hover:text-accent">Check symptoms</Link>
            <Link href="/doctors" className="hover:text-accent">Browse doctors</Link>
            <Link href="/studio" className="hover:text-accent">Book a doctor</Link>
            <Link href="/my-care" className="hover:text-accent">My care</Link>
            <Link href="/login" className="hover:text-accent">Sign in</Link>
            <Link href="/doctor/register" className="hover:text-accent">For doctors</Link>
            <Link href="/about" className="hover:text-accent">About Ostrix</Link>
            <a href="#faq" className="hover:text-accent">FAQ</a>
            <Link href="/privacy" className="hover:text-accent">Privacy</Link>
            <Link href="/terms" className="hover:text-accent">Terms</Link>
            <Link href="/refund" className="hover:text-accent">Refunds</Link>
          </nav>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-border-subtle pt-6 text-xs text-text-muted">© {new Date().getFullYear()} {BRAND.name}. United Kingdom.</p>
      </footer>
    </div>
  );
}
