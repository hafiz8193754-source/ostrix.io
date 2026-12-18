import { SiteHeader } from "@/components/layout/SiteHeader";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarCheck, ChevronDown, Mail } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { COMPANY } from "@/lib/company";
import { publicPageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContactForm } from "@/components/contact/ContactForm";

const DESCRIPTION = `Contact ${BRAND.name} by email about booking a doctor, payments, refunds or prescriptions.`;

export const metadata: Metadata = publicPageMetadata({
  title: "Contact",
  description: DESCRIPTION,
  path: "/contact",
});

// Pakistan's Rescue emergency number, matching the "call 1122" note on this page.
const EMERGENCY_NUMBER = "1122";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base";
const inlineLink = `rounded font-medium text-accent underline-offset-4 hover:underline ${focusRing}`;
const quietLink = `inline-flex min-h-[32px] items-center gap-1 rounded text-sm font-medium text-accent underline-offset-4 hover:underline ${focusRing}`;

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
];

function InfoRow({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 py-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-surface text-accent">
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <div className="min-w-0 pt-0.5">
        <p className="text-sm font-medium text-text-secondary">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </li>
  );
}

export default function ContactPage() {
  const email = COMPANY.email.trim();
  const phone = COMPANY.phone.trim();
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
        <section className="bg-footer-bg px-5 py-10 text-center sm:py-14">
          <div className="mx-auto max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Contact {BRAND.name}</h1>
            <p className="mt-3 text-base leading-relaxed text-white/75 sm:text-lg">
              Questions about a booking, a payment or your prescription? Send us a message and we&apos;ll reply by email.
            </p>
          </div>
        </section>

        {/* Get in touch + form */}
        <section aria-labelledby="get-in-touch" className="px-5 py-10 sm:py-16">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="min-w-0">
              <h2 id="get-in-touch" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                Get in touch
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                Reach us by email, or manage your visits yourself in your account.
              </p>
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {email && (
                  <InfoRow icon={Mail} label="Email us">
                    <a href={`mailto:${email}`} data-testid="contact-email" className={`break-all rounded text-base font-semibold text-text-primary underline-offset-4 hover:text-accent hover:underline ${focusRing}`}>
                      {email}
                    </a>
                  </InfoRow>
                )}
                <InfoRow icon={CalendarCheck} label="Book or manage a visit">
                  <div className="flex flex-wrap gap-x-5 gap-y-1">
                    <Link href="/triage" className={quietLink}>
                      Start a visit <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                    <Link href="/my-care" className={quietLink}>
                      My care <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </InfoRow>
              </ul>
            </div>

            <div id="contact-form" className="min-w-0">
              <div className="rounded-2xl border border-border bg-bg-surface p-5 shadow-card sm:p-8">
                <h2 id="contact-form-title" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  Send us a message
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">Fill in the form and we&apos;ll reply to your email.</p>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="contact-faq" aria-labelledby="contact-faq-title" className="border-t border-border-subtle bg-bg-surface px-5 py-10 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <h2 id="contact-faq-title" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              Common questions
            </h2>
            <div className="mt-6 divide-y divide-border border-y border-border">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group">
                  <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 py-4 text-base font-medium text-text-primary hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-text-muted transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-text-secondary sm:text-[15px]">{a}</p>
                </details>
              ))}
            </div>

            <div className="mt-10 flex items-start gap-3 rounded-xl border border-border bg-bg-base px-4 py-3.5">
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
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
