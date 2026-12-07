import type { Metadata } from "next";

import { BRAND } from "@/lib/brand";
import { COMPANY } from "@/lib/company";
import { siteUrl } from "@/lib/site";

export const PRIVATE_ROBOTS: Metadata = { robots: { index: false, follow: false } };

export function publicPageMetadata(input: { title: string; description: string; path: string }): Metadata {
  const url = `${siteUrl()}${input.path}`;
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: BRAND.name,
      type: "website",
    },
    twitter: { card: "summary_large_image", title: input.title, description: input.description },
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
