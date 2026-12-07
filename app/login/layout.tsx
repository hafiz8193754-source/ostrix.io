import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Sign in",
  description: "Sign in to Ostrix to continue your visit, booking, or doctor tools.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
