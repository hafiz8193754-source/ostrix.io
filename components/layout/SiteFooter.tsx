import Link from "next/link";
import { AlertTriangle, Download, Mail, MessageCircle } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { PaymentLogos } from "@/components/payments/PaymentLogos";
import { FooterColumn } from "@/components/layout/FooterColumn";
import { SocialIcons } from "@/components/layout/SocialIcons";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { BRAND } from "@/lib/brand";
import { COMPANY, whatsappLink } from "@/lib/company";
import { CONDITION_TILES, SPECIALTY_TILES, doctorsHref } from "@/lib/discovery";
import { EMERGENCY_NOTICE } from "@/lib/emergency";

const LINK = "inline-flex min-h-10 items-center rounded-md text-sm text-footer-text transition-colors hover:text-footer-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent focus-visible:ring-offset-2 focus-visible:ring-offset-footer-bg lg:min-h-9";

// Every link below points at a route that exists in app/ (or a homepage anchor).
const PATIENTS = [
  { href: "/doctors", label: "Find a Doctor" },
  { href: "/triage", label: "Book a Visit" },
  { href: "/my-care", label: "My care" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];
const COMPANY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/doctor/register", label: "Join as a doctor" },
  { href: "/login", label: "Doctor login" },
];
const LEGAL = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refund", label: "Refund policy" },
  { href: "/payment-terms", label: "Payment terms" },
];

function LinkList({ items }: { items: { href: string; label: string }[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((l) => (
        <li key={l.href + l.label}><Link href={l.href} className={LINK}>{l.label}</Link></li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  const email = COMPANY.email.trim();

  return (
    <footer className="border-t border-footer-line bg-footer-bg text-footer-text">
      <div className="mx-auto max-w-7xl px-5 pt-12 pb-28 md:pt-14 lg:pb-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-3">
            <Link href="/" aria-label={`${BRAND.name} home`} className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent focus-visible:ring-offset-2 focus-visible:ring-offset-footer-bg">
              <Logo size="sm" withWordmark tone="dark" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-footer-muted">
              {BRAND.tagline} Book a video visit with a PMDC-verified doctor and receive a prescription your doctor signs.
            </p>
            <ul className="mt-4 flex flex-col">
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className={LINK}>
                    <Mail className="mr-2.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
                    {email}
                  </a>
                </li>
              ) : null}
              {COMPANY.whatsapp.trim() ? (
                <li>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={LINK}>
                    <MessageCircle className="mr-2.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
                    Chat with us on WhatsApp
                  </a>
                </li>
              ) : null}
            </ul>
            <SocialIcons />
          </div>

          <div className="grid grid-cols-1 border-t border-footer-line lg:col-span-9 lg:grid-cols-5 lg:gap-x-6 lg:border-0">
            <nav aria-label="For patients">
              <FooterColumn title="For Patients"><LinkList items={PATIENTS} /></FooterColumn>
            </nav>
            <nav aria-label="Specialties">
              <FooterColumn title="Specialties">
                <LinkList items={SPECIALTY_TILES.map((t) => ({ href: doctorsHref(t.specialty), label: t.title }))} />
              </FooterColumn>
            </nav>
            <nav aria-label="Top conditions">
              <FooterColumn title="Top Conditions">
                <LinkList items={CONDITION_TILES.map((t) => ({ href: doctorsHref(t.specialty), label: t.title }))} />
              </FooterColumn>
            </nav>
            <nav aria-label="Company">
              <FooterColumn title="Company"><LinkList items={COMPANY_LINKS} /></FooterColumn>
            </nav>
            <nav aria-label="Legal">
              <FooterColumn title="Legal"><LinkList items={LEGAL} /></FooterColumn>
            </nav>
          </div>
        </div>

        <section data-install-cta="" aria-labelledby="footer-app-title" className="mt-10 flex flex-col gap-5 rounded-2xl border border-footer-line bg-white/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-footer-heading">
              <Download className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 id="footer-app-title" className="text-base font-semibold text-footer-heading">Get the {BRAND.name} app</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-footer-text">
                Install {BRAND.name} on your phone or laptop for faster access. No app store needed.{" "}
                <Link href="/install" className="whitespace-nowrap rounded-sm font-medium text-footer-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent">
                  How to install
                </Link>
              </p>
            </div>
          </div>
          <InstallAppButton variant="footer" className="w-full sm:w-auto" />
        </section>

        <div className="mt-10 flex flex-col gap-3 border-t border-footer-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-footer-heading">We accept</p>
          <PaymentLogos align="end" variant="dark" />
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-footer-line bg-white/5 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
          <p className="text-sm leading-relaxed text-footer-text">
            <span className="font-medium text-footer-heading">Not for emergencies.</span> {EMERGENCY_NOTICE}
          </p>
        </div>

        <div className="mt-8 border-t border-footer-line pt-6 text-center sm:text-left">
          <p className="text-sm text-footer-muted">© {year} {BRAND.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
