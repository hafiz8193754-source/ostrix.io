"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Download, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { installGuideFor, type InstallGuide } from "@/lib/pwa";
import { getInstallState, getServerInstallState, promptInstall, subscribeInstall } from "@/lib/installStore";
import { GUIDES, StepList } from "@/components/pwa/InstallSteps";

export function useInstallState() {
  return useSyncExternalStore(subscribeInstall, getInstallState, getServerInstallState);
}

type Variant = "header" | "menu" | "footer" | "hero";

const STYLES: Record<Variant, string> = {
  header:
    "inline-flex h-10 items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-3.5 text-[14px] font-semibold text-accent transition-colors hover:border-accent/60 hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface",
  menu:
    "flex min-h-12 w-full items-center gap-2.5 rounded-lg border border-accent/30 bg-accent-soft px-3 text-base font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
  footer:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-cta px-5 text-sm font-semibold text-cta-fg shadow-sm transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent focus-visible:ring-offset-2 focus-visible:ring-offset-footer-bg",
  hero:
    "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-cta px-8 text-base font-semibold text-cta-fg shadow-sm transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:w-auto",
};

const INSTALLED: Record<Variant, string> = {
  header: "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-text-secondary",
  menu: "flex min-h-12 w-full items-center gap-2.5 rounded-lg px-3 text-base font-medium text-text-secondary",
  footer: "inline-flex min-h-11 items-center gap-2 rounded-full border border-footer-line px-5 text-sm font-medium text-footer-heading",
  hero: "inline-flex min-h-[52px] items-center gap-2 rounded-full border border-border bg-bg-surface px-6 text-base font-semibold text-text-primary",
};

// One "Install app" control used in the header, mobile menu, footer and /install page.
// If the browser gave us an install prompt, the click opens it. Otherwise a small dialog shows the steps for this device.
export function InstallAppButton({ variant, onNavigate, className }: { variant: Variant; onNavigate?: () => void; className?: string }) {
  const state = useInstallState();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [guide, setGuide] = useState<InstallGuide>("desktop");
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setGuide(installGuideFor(navigator.userAgent, navigator.maxTouchPoints));
  }, []);

  if (state.installed) {
    return (
      <span className={cn(INSTALLED[variant], className)} data-testid={"install-" + variant + "-installed"}>
        <Check className="h-4 w-4" aria-hidden /> App installed
      </span>
    );
  }

  async function onClick() {
    const result = await promptInstall();
    if (result !== "unavailable") {
      onNavigate?.();
      return;
    }
    if (pathname === "/install") {
      const el = document.getElementById("install-steps-" + guide) || document.getElementById("install-steps");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLElement | null)?.focus?.({ preventScroll: true });
      return;
    }
    setOpen(true);
  }

  const current = GUIDES.find((g) => g.id === guide) ?? GUIDES[2];
  const others = GUIDES.filter((g) => g.id !== current.id && g.id !== "firefox");

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        data-testid={"install-" + variant}
        aria-haspopup={state.canPrompt ? undefined : "dialog"}
        className={cn(STYLES[variant], className)}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden />
        {variant === "hero" ? "Install Doctiva app" : "Install app"}
      </button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50" />
          <Dialog.Content
            data-testid="install-help-dialog"
            className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-h-[88vh] max-w-md overflow-y-auto rounded-2xl border border-border bg-bg-surface p-5 text-text-primary shadow-2xl outline-none sm:inset-x-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="font-display text-lg font-bold">Install Doctiva</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm leading-relaxed text-text-secondary">
                  {guide === "ios"
                    ? "Add Doctiva to your home screen in a few taps:"
                    : "Follow these steps to add Doctiva to your device:"}
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close install instructions"
                className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-5 w-5" aria-hidden />
              </Dialog.Close>
            </div>
            <div className="mt-4 rounded-xl border border-accent/30 bg-accent-soft/40 p-4">
              <p className="text-[15px] font-semibold text-text-primary">{current.title}</p>
              <StepList steps={current.steps} />
            </div>
            <details className="mt-3 text-sm text-text-secondary">
              <summary className="cursor-pointer rounded-md py-2 font-medium text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">Other devices</summary>
              <ul className="mt-1 flex flex-col gap-1">
                {others.map((g) => (
                  <li key={g.id}>
                    <Link href={"/install#" + g.id} onClick={() => { setOpen(false); onNavigate?.(); }} className="inline-flex min-h-9 items-center rounded-md text-text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
            <Link
              href="/install"
              onClick={() => { setOpen(false); onNavigate?.(); }}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-accent/40 text-[15px] font-semibold text-accent transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              See all install steps
            </Link>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
