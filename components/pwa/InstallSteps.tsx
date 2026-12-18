import type { ReactNode } from "react";
import { MonitorDown, MoreVertical, Plus, Share } from "lucide-react";

import type { InstallGuide } from "@/lib/pwa";

export type GuideId = InstallGuide;

export const GUIDES: { id: GuideId; title: string; steps: ReactNode[] }[] = [
  {
    id: "android",
    title: "Android (Chrome)",
    steps: [
      <>Open <strong>doctiva.health</strong> in Chrome.</>,
      <>Tap the <MoreVertical className="mx-0.5 inline h-4 w-4 align-[-3px]" aria-label="three-dot menu" /> menu at the top right.</>,
      <>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm.</>,
    ],
  },
  {
    id: "ios",
    title: "iPhone and iPad (Safari)",
    steps: [
      <>Open <strong>doctiva.health</strong> in Safari.</>,
      <>Tap the <Share className="mx-0.5 inline h-4 w-4 align-[-3px] text-accent" aria-label="Share button" /> Share button.</>,
      <>Scroll down and tap <Plus className="mx-0.5 inline h-4 w-4 align-[-3px]" aria-hidden /><strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</>,
    ],
  },
  {
    id: "desktop",
    title: "Laptop or desktop (Chrome, Edge)",
    steps: [
      <>Open <strong>doctiva.health</strong> in Chrome or Edge.</>,
      <>Click the <MonitorDown className="mx-0.5 inline h-4 w-4 align-[-3px]" aria-label="install icon" /> install icon on the right side of the address bar.</>,
      <>Click <strong>Install</strong>. Doctiva opens in its own window.</>,
    ],
  },
  {
    id: "mac-safari",
    title: "Mac (Safari)",
    steps: [
      <>Open <strong>doctiva.health</strong> in Safari.</>,
      <>Choose <strong>File</strong>, then <strong>Add to Dock</strong>.</>,
      <>Click <strong>Add</strong>.</>,
    ],
  },
  {
    id: "firefox",
    title: "Firefox",
    steps: [
      <>Firefox does not offer app install.</>,
      <>On a computer, open Doctiva in Chrome or Edge and use the install icon in the address bar.</>,
      <>On Android, open Doctiva in Chrome. On iPhone or iPad, use Safari.</>,
    ],
  },
];

export function StepList({ steps }: { steps: ReactNode[] }) {
  return (
    <ol className="mt-3 flex flex-col gap-2.5">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-[1.6] text-text-secondary">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent" aria-hidden>{i + 1}</span>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

