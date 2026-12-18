"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { installGuideFor, type InstallGuide } from "@/lib/pwa";
import { GUIDES, StepList } from "@/components/pwa/InstallSteps";

// The step cards on /install. The card that matches this browser is highlighted after mount.
export function InstallGuideCards() {
  const [guide, setGuide] = useState<InstallGuide | null>(null);
  useEffect(() => {
    setGuide(installGuideFor(navigator.userAgent, navigator.maxTouchPoints));
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById("install-steps-" + hash)?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div id="install-steps" className="grid gap-5 md:grid-cols-2">
      {GUIDES.map((g) => {
        const active = guide === g.id;
        return (
          <section
            key={g.id}
            id={"install-steps-" + g.id}
            tabIndex={-1}
            aria-labelledby={"install-title-" + g.id}
            className={cn(
              "scroll-mt-24 rounded-2xl border bg-bg-surface p-5 outline-none sm:p-6",
              active ? "border-accent shadow-card ring-2 ring-accent/30" : "border-border",
              g.id === "firefox" && "md:col-span-2"
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <h3 id={"install-title-" + g.id} className="font-display text-lg font-semibold text-text-primary">{g.title}</h3>
              {active && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">Your device</span>}
            </div>
            <StepList steps={g.steps} />
          </section>
        );
      })}
    </div>
  );
}
