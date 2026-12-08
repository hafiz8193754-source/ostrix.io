import type { Metadata } from "next";

import { PRIVATE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  ...PRIVATE_ROBOTS,
  title: "Forgot password",
  description: "Request a link to reset your Doctiva password.",
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
