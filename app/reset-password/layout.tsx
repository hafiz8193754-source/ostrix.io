import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Reset password",
  description: "Choose a new password for your Doctiva account.",
  alternates: { canonical: `${siteUrl()}/reset-password` },
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
