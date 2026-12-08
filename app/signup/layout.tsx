import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Create an account",
  description: "Create a Doctiva account to book a doctor or register as a physician.",
  alternates: { canonical: `${siteUrl()}/signup` },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
