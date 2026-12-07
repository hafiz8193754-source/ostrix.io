import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/studio", "/my-care", "/doctor/dashboard", "/doctor/profile", "/visit", "/triage", "/rx", "/welcome", "/login", "/signup", "/forgot-password", "/reset-password", "/auth", "/api"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
