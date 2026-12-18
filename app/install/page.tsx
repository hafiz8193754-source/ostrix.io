import type { Metadata } from "next";
import Link from "next/link";
import { Maximize, Smartphone, Zap } from "lucide-react";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { InstallGuideCards } from "@/components/pwa/InstallGuideCards";
import { BRAND } from "@/lib/brand";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Install the app",
  description: `Install ${BRAND.name} on your phone or laptop for faster access. Step-by-step instructions for Android, iPhone, iPad and desktop.`,
  path: "/install",
});

const BENEFITS = [
  { icon: Smartphone, title: "One tap from your home screen", body: "Open Doctiva straight from your home screen or desktop, like any other app." },
  { icon: Maximize, title: "Full screen, no browser bar", body: "More room for your visit, your doctors and your records." },
  { icon: Zap, title: "Faster repeat visits", body: "Pages you have opened before load quickly, and a short offline screen appears if your connection drops." },
];

export default function InstallPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {/* Shown only inside the installed app (html[data-app-mode="standalone"]). */}
        <section data-standalone-only="" className="bg-bg-elevated">
          <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:py-24">
            <h1 className="font-display text-3xl font-bold sm:text-4xl">You are using the {BRAND.name} app</h1>
            <p className="mt-4 text-lg leading-[1.7] text-text-secondary">Everything is ready. Find a doctor or book a visit from the home page.</p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/"
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-cta px-8 text-base font-semibold text-cta-fg shadow-sm transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Go to home page
              </Link>
            </div>
          </div>
        </section>

        <div data-browser-only="">
        <section className="border-b border-border-subtle bg-bg-elevated">
          <div className="mx-auto max-w-5xl px-5 py-12 text-center sm:py-16 lg:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Doctiva app</p>
            <h1 className="font-display mx-auto mt-3 max-w-2xl text-4xl font-bold sm:text-5xl">Install Doctiva on your phone or laptop</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-[1.7] text-text-secondary">
              Add Doctiva to your home screen or desktop for faster access. It installs straight from your browser, with no app store and no download from anywhere else.
            </p>
            <div className="mt-8 flex justify-center">
              <InstallAppButton variant="hero" />
            </div>
          </div>
        </section>

        <section aria-labelledby="install-benefits" className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
          <h2 id="install-benefits" className="sr-only">Why install Doctiva</h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {BENEFITS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-2xl border border-border bg-bg-surface p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="font-display mt-4 text-lg font-semibold text-text-primary">{title}</h3>
                <p className="mt-2 text-[15px] leading-[1.7] text-text-secondary">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="install-how" className="bg-bg-elevated">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
            <h2 id="install-how" className="font-display text-3xl font-bold">How to install</h2>
            <p className="mt-3 max-w-2xl text-base leading-[1.7] text-text-secondary">
              If the Install button above does not open an install window, follow the steps for your device. Your device is highlighted.
            </p>
            <div className="mt-8">
              <InstallGuideCards />
            </div>
          </div>
        </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
