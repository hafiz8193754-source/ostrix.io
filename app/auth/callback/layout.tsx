import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Signing in",
  description: "Finishing sign-in to Doctiva.",
  alternates: { canonical: `${siteUrl()}/auth/callback` },
};

export default function AuthCallbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
