import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Create an account",
  description: "Create an Doctiva account to book a doctor or register as a physician.",
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
