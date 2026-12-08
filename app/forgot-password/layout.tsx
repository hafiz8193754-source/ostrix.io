import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Forgot password",
  description: "Request a link to reset your Doctiva password.",
  alternates: { canonical: `${siteUrl()}/forgot-password` },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
