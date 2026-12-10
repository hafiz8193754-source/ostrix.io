import type { Metadata } from "next";

import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Find a Doctor",
  description: "Browse doctors on Doctiva and book an online or walk-in visit.",
  path: "/doctors",
});

export default function DoctorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
