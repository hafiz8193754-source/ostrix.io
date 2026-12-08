import Link from "next/link";
import { AlertTriangle, Mail, MessageCircle, Phone } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { BRAND } from "@/lib/brand";
import { COMPANY, whatsappLink } from "@/lib/company";
import { EMERGENCY_NOTICE } from "@/lib/emergency";

const LINK = "inline-flex min-h-11 items-center rounded-md text-sm text-footer-text transition-colors hover:text-footer-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent focus-visible:ring-offset-2 focus-visible:ring-offset-footer-bg";

function displayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("44") && digits.length === 12) return `+44 ${digits.slice(2, 6)} ${digits.slice(6)}`;
  return raw;
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  const email = COMPANY.email.trim();
  const phone = COMPANY.phone.trim();
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";

  return (
    <footer className="border-t border-footer-line bg-footer-bg text-footer-text">
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-28 md:pt-16 md:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-4">
            <Link href="/" aria-label={`${BRAND.name} home`} className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent focus-visible:ring-offset-2 focus-visible:ring-offset-footer-bg">
              <Logo size="sm" withWordmark tone="dark" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-footer-muted">{BRAND.tagline}</p>
            <ul className="mt-5 flex flex-col">
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className={LINK}>
                    <Mail className="mr-2.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
                    {email}
                  </a>
                </li>
              ) : null}
              {phone ? (
                <li>
                  <a href={phoneHref} className={LINK}>
                    <Phone className="mr-2.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
                    {displayPhone(phone)}
                  </a>
                </li>
              ) : null}
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={LINK}>
                  <MessageCircle className="mr-2.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:col-span-8 lg:grid-cols-4 lg:gap-x-8">
            <nav aria-label="Patients">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-footer-heading">Patients</h2>
              <ul className="mt-3 flex flex-col">
                <li><Link href="/triage" className={LINK}>Start a visit</Link></li>
                <li><Link href="/doctors" className={LINK}>Find a doctor</Link></li>
                <li><Link href="/#how-it-works" className={LINK}>How it works</Link></li>
                <li><Link href="/#faq" className={LINK}>FAQ</Link></li>
                <li><Link href="/my-care" className={LINK}>My care</Link></li>
              </ul>
            </nav>

            <nav aria-label="Doctors">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-footer-heading">Doctors</h2>
              <ul className="mt-3 flex flex-col">
                <li><Link href="/doctor/register" className={LINK}>Join as a doctor</Link></li>
                <li><Link href="/login" className={LINK}>Doctor login</Link></li>
              </ul>
            </nav>

            <nav aria-label="Company">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-footer-heading">Company</h2>
              <ul className="mt-3 flex flex-col">
                <li><Link href="/about" className={LINK}>About</Link></li>
                {email ? (
                  <li><a href={`mailto:${email}`} className={LINK}>Contact</a></li>
                ) : null}
              </ul>
            </nav>

            <nav aria-label="Legal">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-footer-heading">Legal</h2>
              <ul className="mt-3 flex flex-col">
                <li><Link href="/privacy" className={LINK}>Privacy</Link></li>
                <li><Link href="/terms" className={LINK}>Terms</Link></li>
                <li><Link href="/refund" className={LINK}>Refund policy</Link></li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-12 flex items-start gap-3 rounded-2xl border border-footer-line bg-white/5 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-footer-accent" aria-hidden />
          <p className="text-sm leading-relaxed text-footer-text">
            <span className="font-medium text-footer-heading">Not for emergencies.</span> {EMERGENCY_NOTICE}
          </p>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-footer-muted">Photos are illustrative and do not show Doctiva doctors or patients.</p>

        <div className="mt-6 border-t border-footer-line pt-6 text-center sm:text-left">
          <p className="text-sm text-footer-muted">© {year} {BRAND.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
