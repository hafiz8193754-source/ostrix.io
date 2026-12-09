import type { Metadata } from "next";

import { BRAND } from "@/lib/brand";
import { COMPANY } from "@/lib/company";
import { siteUrl } from "@/lib/site";

export const PRIVATE_ROBOTS: Metadata = { robots: { index: false, follow: false } };

export function publicPageMetadata(input: { title: string; description: string; path: string }): Metadata {
  const url = `${siteUrl()}${input.path}`;
  // Page <title> gets the "— Doctiva" suffix from the root template; share
  // previews do not, so add the brand there explicitly.
  const shareTitle = `${input.title} — ${BRAND.name}`;
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title: shareTitle,
      description: input.description,
      url,
      siteName: BRAND.name,
      type: "website",
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: input.description },
  };
}

export function organizationJsonLd() {
  const url = siteUrl();
  const address = { "@type": "PostalAddress", addressCountry: "United Kingdom" };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: BRAND.name,
        url,
        logo: `${url}/brand/icon-512.png`,
        email: COMPANY.email,
        telephone: COMPANY.phone,
        address,
      },
      {
        "@type": "MedicalOrganization",
        name: BRAND.name,
        url,
        address,
      },
      {
        "@type": "WebSite",
        name: BRAND.name,
        url,
      },
    ],
  };
}
