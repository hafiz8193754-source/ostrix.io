"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, X } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { APP_INSTALLED_KEY } from "@/lib/installStore";
import { INSTALL_DISMISS_KEY, installBannerAllowedOnPath, isDismissed, isIosSafari, isMobileUA } from "@/lib/pwa";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Mode = "android" | "ios" | null;

function isStandalone(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

// Small dismissible "install the app" banner for phones. It sits above the floating
// WhatsApp button (bottom-right) so the two never overlap.
export function InstallPrompt() {
  const pathname = usePathname() || "/";
  const [mode, setMode] = useState<Mode>(null);
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (isStandalone() || document.documentElement.hasAttribute("data-app-mode")) return;
    try { if (localStorage.getItem(APP_INSTALLED_KEY) === "1") return; } catch { /* private mode */ }
    const ua = navigator.userAgent;
    if (!isMobileUA(ua, navigator.maxTouchPoints)) return;
    let stored: string | null = null;
    try { stored = localStorage.getItem(INSTALL_DISMISS_KEY); } catch { /* private mode */ }
    if (isDismissed(stored, Date.now())) return;
    setDismissed(false);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
      setMode("android");
    };
    const onInstalled = () => { setMode(null); setDeferred(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    let timer: number | undefined;
    if (isIosSafari(ua, navigator.maxTouchPoints)) {
      timer = window.setTimeout(() => setMode("ios"), 2500);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    try { localStorage.setItem(INSTALL_DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setDismissed(true);
  }

  async function install() {
    if (!deferred) return;
    try {
      await deferred.prompt();
      await deferred.userChoice;
    } finally {
      setDeferred(null);
      setMode(null);
      dismiss();
    }
  }

  if (dismissed || !mode || !installBannerAllowedOnPath(pathname)) return null;

  return (
    <div
      role="region"
      aria-label="Install the Doctiva app"
      data-testid="install-banner"
      className="fixed inset-x-3 z-40 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-bg-surface p-3.5 shadow-lift bottom-[calc(5.25rem+env(safe-area-inset-bottom))] print:hidden"
    >
      <Logo size="xs" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-text-primary">Install Doctiva</p>
        {mode === "android" ? (
          <>
            <p className="mt-0.5 text-sm leading-snug text-text-secondary">Add the app to your home screen for quick access.</p>
            <button
              type="button"
              onClick={install}
              className="mt-2.5 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-cta px-4 text-sm font-semibold text-cta-fg transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <Download className="h-4 w-4" aria-hidden /> Install app
            </button>
          </>
        ) : (
          <p className="mt-0.5 text-sm leading-snug text-text-secondary">
            Tap <Share className="mx-0.5 inline h-4 w-4 align-[-3px] text-accent" aria-label="the Share button" /> then <span className="font-semibold text-text-primary">Add to Home Screen</span>.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss install banner"
        className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
