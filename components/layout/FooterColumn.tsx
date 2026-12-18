"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

// On phones each footer column is an accordion (tap the heading). From the lg
// breakpoint up every column is always open and the heading is plain text.
export function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <details
      open={desktop || open}
      onToggle={(e) => {
        if (!desktop) setOpen(e.currentTarget.open);
      }}
      className="group border-b border-footer-line lg:border-0"
    >
      <summary
        onClick={(e) => {
          if (desktop) e.preventDefault();
        }}
        className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-md text-xs font-semibold uppercase tracking-[0.16em] text-footer-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-accent lg:min-h-0 lg:cursor-default lg:pb-3 [&::-webkit-details-marker]:hidden"
      >
        {title}
        <ChevronDown className="h-4 w-4 text-footer-muted transition-transform group-open:rotate-180 lg:hidden" aria-hidden />
      </summary>
      <div className="pb-3 lg:pb-0">{children}</div>
    </details>
  );
}
