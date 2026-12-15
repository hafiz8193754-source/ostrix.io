import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { RetryButton } from "@/components/pwa/RetryButton";
import { EMERGENCY_NOTICE } from "@/lib/emergency";

export const metadata: Metadata = {
  title: "You are offline",
  robots: { index: false, follow: false },
};

// Static page. The service worker serves it when a page cannot be loaded without a connection.
export default function OfflinePage() {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-6 py-16 text-center text-text-primary">
      <Logo size="sm" withWordmark />
      <span className="mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <WifiOff className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="font-display mt-6 text-3xl font-bold">You are offline</h1>
      <p className="mt-3 max-w-md text-base leading-[1.7] text-text-secondary">
        Doctiva needs an internet connection to book a visit, check your symptoms or open your records. Connect to Wi-Fi or mobile data and try again.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <RetryButton />
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-border bg-bg-surface px-6 text-[15px] font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Go to home page
        </Link>
      </div>
      <p className="mt-10 max-w-md text-sm leading-relaxed text-text-muted">
        <span className="font-semibold text-text-primary">Not for emergencies.</span> {EMERGENCY_NOTICE}
      </p>
    </main>
  );
}
