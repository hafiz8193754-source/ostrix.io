import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Baby, BadgeCheck, Bone, Brain, Check, Eye, FileSignature, Flower2,
  HeartPulse, Lock, Siren, Smile, Stethoscope, Utensils, Video,
} from "lucide-react";

import { BRAND } from "@/lib/brand";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { siteUrl } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { LICENSING_NOTE, whatsappLink } from "@/lib/company";
import { CompanyInfo } from "@/components/home/CompanyInfo";
import { HeaderActions, QuickActions } from "@/components/home/QuickActions";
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
    title: "Tell us what is going on",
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
  { q: "What is Doctiva?", a: "Doctiva is an online doctor service. You describe your symptoms, book a video visit, and receive a prescription your doctor has signed." },
  { q: "Is the AI my doctor?", a: "No. AI helps sort what you wrote and suggest a specialty. It does not diagnose, and it does not issue a prescription. A licensed doctor reviews, edits, and signs every prescription." },
  { q: "What does it cost?", a: "The symptom check is free. You pay the consultation fee shown on that doctor's profile. Doctiva does not add a separate platform fee on top." },
  { q: "How do I pay?", a: "By bank transfer. After you book, My care shows the account details. Upload your transfer receipt and the team confirms it. Card payments are not available." },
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

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#care", label: "What we help with" },
  { href: "#what-you-get", label: "What you get" },
  { href: "#for-doctors", label: "For doctors" },
  { href: "/contact", label: "Contact" },
];

export default function Landing() {
  return (
    <div className="min-h-screen text-text-primary">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-bg-surface focus:px-3 focus:py-2">Skip to content</a>

      <header className="sticky top-0 z-40 border-b border-border-subtle/70 bg-bg-base/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label={`${BRAND.name} home`}><Logo size="sm" compactOnMobile /></Link>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-text-secondary lg:flex">
            {NAV.map((item) => (
              item.href.startsWith("/")
                ? <Link key={item.href} href={item.href} className="transition-colors hover:text-accent">{item.label}</Link>
                : <a key={item.href} href={item.href} className="transition-colors hover:text-accent">{item.label}</a>
            ))}
          </nav>
          <HeaderActions />
        </div>
        <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-3 text-sm font-medium text-text-secondary lg:hidden">
          {NAV.map((item) => (
            item.href.startsWith("/")
              ? <Link key={item.href} href={item.href} className="shrink-0 py-1 hover:text-accent">{item.label}</Link>
              : <a key={item.href} href={item.href} className="shrink-0 py-1 hover:text-accent">{item.label}</a>
          ))}
        </nav>
      </header>

      <main id="main">
        <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#1c2125]">
          {/* Full-bleed, sharp Pexels photo (no blur). Mobile: the photo fills the top band and melts into the same dark tone; desktop: it fills the whole hero. */}
          <div className="absolute inset-x-0 top-0 -z-10 h-[400px] lg:inset-0 lg:h-auto">
            <Image
              src="/images/stock/hero-doctor-on-phone.webp"
              alt="A patient holding a smartphone with a doctor in a white coat on the screen during a video visit."
              fill
              priority
              sizes="100vw"
              className="object-cover object-[18%_50%] lg:object-[50%_52%]"
            />
            {/* Mobile: fade the photo into the section colour. */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-44 bg-[linear-gradient(180deg,rgba(28,33,37,0)_0%,#1c2125_100%)] lg:hidden"
            />
            {/* Desktop: light shade only on the text side, so the phone and doctor stay bright. */}
            <div
              aria-hidden
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,13,17,0)_0%,rgba(8,13,17,0)_36%,rgba(8,13,17,0.58)_50%,rgba(8,13,17,0.66)_100%)] lg:block"
            />
          </div>

          <div className="mx-auto flex max-w-[1600px] flex-col justify-center px-5 pb-14 pt-[320px] sm:pt-[330px] lg:min-h-[clamp(680px,42vw,1000px)] lg:py-12 xl:py-16 lg:pl-[48%] lg:pr-[4%]">
            <div className="home-reveal w-full max-w-xl lg:max-w-none">
              <h1 id="hero-title" className="font-display text-[2.5rem] font-bold leading-[1.1] tracking-[-0.01em] text-white sm:text-5xl lg:text-[2.75rem] xl:text-[3.5rem]">
                See a doctor online, from home.
              </h1>
              {/* Mobile: right padding keeps this line clear of the floating WhatsApp button. */}
              <p className="mt-5 max-w-xl pr-16 text-lg leading-relaxed text-white sm:pr-0 sm:text-xl">
                Describe your symptoms, book a video visit, and leave with a prescription your doctor has signed.
              </p>

              <div className="mt-6 overflow-hidden rounded-[28px] border border-white/15 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.28)] xl:mt-8">
                {/* Mobile: right padding keeps the subtitle clear of the floating WhatsApp button. */}
                <div className="bg-accent py-5 pl-6 pr-20 text-white sm:px-8">
                  <p className="text-lg font-semibold leading-snug sm:text-xl">Start your visit</p>
                  <p className="mt-1 text-sm text-white sm:text-base">
                    Answer a few questions first, or choose a doctor yourself.
                  </p>
                </div>
                <div className="flex flex-col gap-3 px-6 py-6 sm:flex-row sm:px-8 sm:py-7">
                  <Button
                    asChild
                    size="lg"
                    className="h-14 w-full rounded-full px-7 text-base font-semibold sm:flex-1 focus-visible:ring-offset-white"
                  >
                    <Link href="/triage">Start with symptoms <ArrowRight className="h-4 w-4" aria-hidden /></Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-14 w-full rounded-full border-2 border-accent/30 px-7 text-base font-semibold text-accent hover:border-accent sm:flex-1 focus-visible:ring-offset-white"
                  >
                    <Link href="/doctors">Browse doctors</Link>
                  </Button>
                </div>
                {/* Mobile: left-aligned with extra right padding so the floating WhatsApp button (bottom-right) never covers the link. */}
                <div className="border-t border-border-subtle py-4 pl-6 pr-24 text-left text-sm text-text-secondary sm:px-8 sm:text-center">
                  Prefer to chat?{" "}
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Message us on WhatsApp
                  </a>
                </div>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-white sm:text-[15px]" aria-label="Why patients use Doctiva">
                <li className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-[#5EEAD4]" aria-hidden /> Licensed doctors</li>
                <li className="inline-flex items-center gap-2"><Video className="h-4 w-4 text-[#5EEAD4]" aria-hidden /> Video visits</li>
                <li className="inline-flex items-center gap-2"><FileSignature className="h-4 w-4 text-[#5EEAD4]" aria-hidden /> Signed prescriptions</li>
              </ul>
              <QuickActions />
            </div>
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
                  <Image src={step.src} alt={step.alt} width={step.width} height={step.height} sizes="(min-width: 1024px) 30vw, 100vw" loading="eager" className="aspect-[3/2] w-full object-cover" />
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
              <div className="overflow-hidden rounded-3xl border border-border shadow-card">
                <Image src="/images/stock/family-care.webp" alt="An older woman and her adult daughter smiling together outdoors." width={1800} height={1200} sizes="(min-width: 1024px) 40vw, 100vw" loading="eager" className="aspect-[16/9] w-full object-cover" />
              </div>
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
            <div className="overflow-hidden rounded-3xl border border-border shadow-card">
              <Image src="/images/stock/stethoscope.webp" alt="Close-up of a stethoscope on teal medical scrubs." width={1400} height={1000} sizes="(min-width: 1024px) 36vw, 100vw" loading="eager" className="aspect-[4/3] w-full object-cover" />
            </div>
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
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">We check each doctor&apos;s registration before their profile goes live. Your visits and prescriptions stay in your account.</p>
              </li>
              <li className="home-card rounded-3xl border border-border bg-bg-surface p-6 shadow-card">
                <Lock className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="font-display mt-4 text-xl font-bold">Contact</h3>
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

        <section id="for-doctors" aria-labelledby="for-doctors-title" className="scroll-mt-24 px-5 pb-20 sm:pb-28">
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-3xl bg-accent p-8 text-accent-fg shadow-lift sm:p-14 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-95">For doctors</p>
              <h2 id="for-doctors-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">See patients by video, on the hours you set</h2>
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

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 border-t border-border-subtle bg-bg-surface px-5 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <Eyebrow>FAQ</Eyebrow>
              <h2 id="faq-title" className="font-display mt-3 text-3xl font-bold sm:text-5xl">Questions, before you book</h2>
              <p className="mt-4 text-text-secondary">Written for patients wherever they are.</p>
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

      <SiteFooter />
    </div>
  );
}
