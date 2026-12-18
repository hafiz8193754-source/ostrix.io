"use client";

import { RotateCw } from "lucide-react";

export function RetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-cta px-6 text-[15px] font-semibold text-cta-fg transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      <RotateCw className="h-4 w-4" aria-hidden /> Try again
    </button>
  );
}
