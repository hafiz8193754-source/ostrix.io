import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, HelpCircle, Mail, MessageCircle, Phone, Stethoscope, UserPlus } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { COMPANY, whatsappLink } from "@/lib/company";
import { publicPageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";
import { HeaderActions } from "@/components/home/QuickActions";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContactForm } from "@/components/contact/ContactForm";

const DESCRIPTION = `Contact ${BRAND.name} on WhatsApp, by email or by phone about booking a doctor, payments, prescriptions or joining as a doctor.`;

export const metadata: Metadata = publicPageMetadata({
  title: "Contact",
  description: DESCRIPTION,
  path: "/contact",
});

const NAV = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#care", label: "What we help with" },
  { href: "/#what-you-get", label: "What you get" },
  { href: "/#for-doctors", label: "For doctors" },
  { href: "/contact", label: "Contact" },
];

function displayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("44") && digits.length === 12) return `+44 ${digits.slice(2, 6)} ${digits.slice(6)}`;
  return raw;
}

// Pakistan's Rescue emergency number, matching the "call 1122" note on this page.
const EMERGENCY_NUMBER = "1122";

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

      <header className="sticky top-0 z-40 border-b border-border-subtle/70 bg-bg-base/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label={`${BRAND.name} home`}>
            <Logo size="sm" compactOnMobile />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-text-secondary lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === "/contact" ? "page" : undefined}
                className={item.href === "/contact" ? "text-accent" : "transition-colors hover:text-accent"}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <HeaderActions />
        </div>
        <nav aria-label="On this site" className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-3 text-sm font-medium text-text-secondary lg:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === "/contact" ? "page" : undefined}
              className={item.href === "/contact" ? "shrink-0 py-1 text-accent" : "shrink-0 py-1 hover:text-accent"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-mesh px-5 pb-10 pt-10 sm:pb-14 sm:pt-16">
          <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Contact</p>
            <h1 className="font-display mt-3 text-4xl font-bold sm:text-5xl">We&apos;re here to help.</h1>
            <p className="mt-4 text-lg leading-relaxed text-text-secondary">
              Questions about booking a visit, bank-transfer payment, your prescription, or joining {BRAND.name} as a doctor? Message or email us and
              we&apos;ll get back to you.
            </p>
          </div>
        </section>

        <section aria-labelledby="contact-options" className="px-5 py-10 sm:py-14">
          <h2 id="contact-options" className="sr-only">Contact options</h2>
          <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
            {whatsapp && (
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-whatsapp"
                className="group flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-bg-surface p-5 shadow-card transition-colors hover:border-accent/50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-whatsapp text-whatsapp-ink">
                  <MessageCircle className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">WhatsApp</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">Chat with our team for help with booking and payments.</p>
                  <p className="mt-2 text-sm font-medium text-text-primary">{displayPhone(whatsapp)}</p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Open WhatsApp <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </a>
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                data-testid="contact-email"
                className="group flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-bg-surface p-5 shadow-card transition-colors hover:border-accent/50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Mail className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">Email</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">Send us the details and any screenshots, and we&apos;ll reply by email.</p>
                  <p className="mt-2 break-all text-sm font-medium text-text-primary">{email}</p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Write an email <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </a>
            )}

            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                data-testid="contact-phone"
                className="group flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-bg-surface p-5 shadow-card transition-colors hover:border-accent/50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Phone className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">Phone</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">Prefer to call? Reach us on the number below.</p>
                  <p className="mt-2 text-sm font-medium text-text-primary">{displayPhone(phone)}</p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Call us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </a>
            )}
          </div>

          <div className="mx-auto mt-6 flex max-w-6xl items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 px-4 py-3.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />
            <p className="text-sm leading-relaxed text-text-primary">
              <span className="font-semibold text-red-700">Not for emergencies.</span> If this is an emergency, call{" "}
              <a href={`tel:${EMERGENCY_NUMBER}`} className="font-semibold underline">{EMERGENCY_NUMBER}</a> or go to the nearest hospital now. We cannot
              respond to urgent medical needs through these channels.
            </p>
          </div>
        </section>

        <section id="contact-form" aria-labelledby="contact-form-title" className="px-5 pb-10 sm:pb-14">
          <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-bg-surface p-5 shadow-card sm:p-8">
            <h2 id="contact-form-title" className="font-display text-2xl font-bold sm:text-3xl">Send us a message</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">Fill in the form and we&apos;ll reply to your email.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </section>

        <section aria-labelledby="contact-links" className="border-t border-border-subtle bg-bg-surface px-5 py-10 sm:py-14">
          <div className="mx-auto max-w-6xl">
            <h2 id="contact-links" className="font-display text-2xl font-bold sm:text-3xl">Quick links</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { href: "/doctors", icon: Stethoscope, title: "Doctors", body: "See verified doctors and book a visit." },
                { href: "/doctor/register", icon: UserPlus, title: "Join Doctiva", body: "Register as a doctor and take online visits." },
                { href: "/#faq", icon: HelpCircle, title: "FAQ", body: "Answers to common questions before you book." },
              ].map(({ href, icon: Icon, title, body }) => (
                <Link
                  key={title}
                  href={href}
                  className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-border bg-bg-base p-4 transition-colors hover:border-accent/50"
                >
                  <Icon className="h-6 w-6 shrink-0 text-accent" aria-hidden />
                  <span className="min-w-0">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-text-secondary">{body}</span>
                  </span>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-text-muted" aria-hidden />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
