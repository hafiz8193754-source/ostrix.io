import { SiteHeader } from "@/components/layout/SiteHeader";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Mail,
  MessageCircle,
  Phone,
  Stethoscope,
  UserPlus,
  Wallet,
} from "lucide-react";

import { BRAND } from "@/lib/brand";
import { COMPANY, whatsappLink } from "@/lib/company";
import { publicPageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContactForm } from "@/components/contact/ContactForm";

const DESCRIPTION = `Contact ${BRAND.name} on WhatsApp or by email about booking a doctor, payments, refunds, prescriptions or joining as a doctor.`;

export const metadata: Metadata = publicPageMetadata({
  title: "Contact",
  description: DESCRIPTION,
  path: "/contact",
});

function displayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("44") && digits.length === 12) return `+44 ${digits.slice(2, 6)} ${digits.slice(6)}`;
  return raw;
}

// Pakistan's Rescue emergency number, matching the "call 1122" note on this page.
const EMERGENCY_NUMBER = "1122";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base";
const inlineLink = `rounded font-semibold text-accent underline-offset-2 hover:underline ${focusRing}`;

type CardLink = { href: string; label: string; external?: boolean };

function OptionCard({
  icon: Icon,
  title,
  body,
  detail,
  links,
  tone = "accent",
  testId,
}: {
  icon: typeof Mail;
  title: string;
  body: string;
  detail?: string;
  links: CardLink[];
  tone?: "accent" | "whatsapp";
  testId?: string;
}) {
  return (
    <div data-testid={testId} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-bg-surface p-5 shadow-card">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            tone === "whatsapp" ? "bg-whatsapp text-whatsapp-ink" : "bg-accent-soft text-accent"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <h3 className="font-display text-lg font-semibold text-text-primary">{title}</h3>
      </div>
      <p className="text-sm leading-relaxed text-text-secondary">{body}</p>
      {detail && <p className="break-all text-sm font-medium text-text-primary">{detail}</p>}
      <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-1">
        {links.map((l) => {
          const cls = `inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-accent hover:underline underline-offset-2 rounded ${focusRing}`;
          const inner = (
            <>
              {l.label} <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          );
          return (
            <li key={l.label}>
              {l.external ? (
                <a href={l.href} className={cls} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {inner}
                </a>
              ) : (
                <Link href={l.href} className={cls}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "Which payment methods can I use?",
    a: (
      <>
        You can pay the consultation fee by Easypaisa, JazzCash or bank transfer. After you book, My care shows the payment details and the amount. See the{" "}
        <Link href="/payment-terms" className={inlineLink}>
          Payment Terms
        </Link>
        .
      </>
    ),
  },
  {
    q: "When do I get a refund?",
    a: (
      <>
        You get a full refund if the doctor cancels or does not join the visit, and a refund if you cancel at least 24 hours before the appointment. There is no refund if
        you cancel less than 24 hours before, if you do not attend, or for a completed visit. Approved refunds go back to the same account or wallet you paid from. See the{" "}
        <Link href="/refund" className={inlineLink}>
          Refund Policy
        </Link>
        .
      </>
    ),
  },
  {
    q: "How do I cancel a booking?",
    a: (
      <>
        You can cancel from your account, or email us from the address on your account. There is no reschedule option, so to change the time, cancel and book a new slot.
        Details are in the{" "}
        <Link href="/payment-terms" className={inlineLink}>
          Cancellation Policy
        </Link>
        .
      </>
    ),
  },
  {
    q: "How do I get my prescription?",
    a: (
      <>
        Your visit takes place online by video, and your signed prescription is available as a PDF in{" "}
        <Link href="/my-care" className={inlineLink}>
          My care
        </Link>
        . Doctiva does not deliver medicines. See the{" "}
        <Link href="/payment-terms" className={inlineLink}>
          Delivery Policy
        </Link>
        .
      </>
    ),
  },
  {
    q: "I am a doctor. How do I join Doctiva?",
    a: (
      <>
        Register on the{" "}
        <Link href="/doctor/register" className={inlineLink}>
          doctor sign-up page
        </Link>
        . We check every doctor&apos;s PMDC registration before a profile goes live. For questions about joining, choose &quot;Joining as a doctor&quot; in the form.
      </>
    ),
  },
];

export default function ContactPage() {
  const email = COMPANY.email.trim();
  const phone = COMPANY.phone.trim();
  const whatsapp = COMPANY.whatsapp.trim();
  const base = siteUrl();

  const contactPoints = [
    email ? { "@type": "ContactPoint", contactType: "customer support", email } : null,
    phone ? { "@type": "ContactPoint", contactType: "customer support", telephone: phone } : null,
  ].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact — ${BRAND.name}`,
    url: `${base}/contact`,
    description: DESCRIPTION,
    mainEntity: {
      "@type": "Organization",
      name: BRAND.name,
      url: base,
      contactPoint: contactPoints,
    },
  };

  return (
    <div className="flex min-h-screen flex-col text-text-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <SiteHeader />

      <main className="flex-1">
        {/* Compact header band */}
        <section className="bg-footer-bg px-5 py-8 text-center sm:py-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-footer-accent">Contact</p>
            <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">Contact {BRAND.name}</h1>
            <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">
              Need help with a booking, a payment or your prescription? Pick an option below, send us a message
              {email ? (
                <>
                  , or email{" "}
                  <a
                    href={`mailto:${email}`}
                    className="rounded font-semibold text-white underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent"
                  >
                    {email}
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        </section>

        {/* Options + form */}
        <section aria-labelledby="contact-options" className="px-5 py-8 sm:py-12">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-8">
            <div className="min-w-0">
              <h2 id="contact-options" className="font-display text-2xl font-bold">
                How can we help?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Choose the option that matches your question, or write to us using the form.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <OptionCard
                  icon={CalendarCheck}
                  title="Book or manage a visit"
                  body="Start a new online visit, or open My care to see your bookings, payment status and prescriptions."
                  links={[
                    { href: "/triage", label: "Start a visit" },
                    { href: "/my-care", label: "My care" },
                  ]}
                />
                <OptionCard
                  icon={Wallet}
                  title="Payments & refunds"
                  body="Pay by Easypaisa, JazzCash or bank transfer. Read how payments, cancellations and refunds work."
                  links={[
                    { href: "/payment-terms", label: "Payment terms" },
                    { href: "/refund", label: "Refund policy" },
                  ]}
                />
                <OptionCard
                  icon={UserPlus}
                  title="For doctors"
                  body="Join Doctiva to see patients online. Register and submit your details for PMDC verification."
                  links={[
                    { href: "/doctor/register", label: "Join as a doctor" },
                    { href: "/login", label: "Doctor login" },
                  ]}
                />
                {email && (
                  <OptionCard
                    icon={Mail}
                    title="Email us"
                    body="Send us the details and any screenshots, and we will reply by email."
                    detail={email}
                    links={[{ href: `mailto:${email}`, label: "Write an email", external: true }]}
                    testId="contact-email"
                  />
                )}
                {whatsapp && (
                  <OptionCard
                    icon={MessageCircle}
                    title="WhatsApp"
                    body="Chat with our team for help with booking and payments."
                    detail={displayPhone(whatsapp)}
                    links={[{ href: whatsappLink(), label: "Open WhatsApp", external: true }]}
                    tone="whatsapp"
                    testId="contact-whatsapp"
                  />
                )}
                {phone && (
                  <OptionCard
                    icon={Phone}
                    title="Phone"
                    body="Prefer to call? Reach us on the number below."
                    detail={displayPhone(phone)}
                    links={[{ href: `tel:${phone.replace(/[^\d+]/g, "")}`, label: "Call us", external: true }]}
                    testId="contact-phone"
                  />
                )}
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 px-4 py-3.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />
                <p className="text-sm leading-relaxed text-text-primary">
                  <span className="font-semibold text-red-700">Not for emergencies.</span> If this is an emergency, call{" "}
                  <a href={`tel:${EMERGENCY_NUMBER}`} className={`rounded font-semibold underline ${focusRing}`}>
                    {EMERGENCY_NUMBER}
                  </a>{" "}
                  or go to the nearest hospital now. We cannot respond to urgent medical needs through these channels.
                </p>
              </div>
            </div>

            <div id="contact-form" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-border bg-bg-surface p-5 shadow-card sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Stethoscope className="h-5 w-5" aria-hidden />
                  </span>
                  <h2 id="contact-form-title" className="font-display text-2xl font-bold">
                    Send us a message
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">Fill in the form and we&apos;ll reply to your email.</p>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="contact-faq" aria-labelledby="contact-faq-title" className="border-t border-border-subtle bg-bg-surface px-5 py-8 sm:py-12">
          <div className="mx-auto max-w-4xl">
            <h2 id="contact-faq-title" className="font-display text-2xl font-bold sm:text-3xl">
              Common questions
            </h2>
            <div className="mt-5 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-bg-base">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group">
                  <summary
                    className={`flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-text-primary hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:px-5 [&::-webkit-details-marker]:hidden`}
                  >
                    {q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-accent transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="px-4 pb-4 text-sm leading-relaxed text-text-secondary sm:px-5">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
