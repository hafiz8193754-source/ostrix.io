import type { Metadata } from "next";

import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Doctors",
  description: "Browse PMDC-verified doctors on Ostrix and book an online or walk-in visit.",
  path: "/doctors",
});

export default function DoctorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
