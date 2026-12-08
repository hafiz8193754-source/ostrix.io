import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Signing in",
  description: "Finishing sign-in to Doctiva.",
};

export default function AuthCallbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
