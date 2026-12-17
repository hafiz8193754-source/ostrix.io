import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import localFont from "next/font/local";

import "./globals.css";
import { BRAND } from "@/lib/brand";
import { organizationJsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { WhatsAppButton } from "@/components/brand/WhatsAppButton";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { INSTALL_MODE_SCRIPT } from "@/lib/installStore";
import { TooltipProvider } from "@/components/ui/tooltip";

// Self-hosted Latin subsets so production builds do not download Google Fonts.
const display = localFont({
  src: "./fonts/Inter-latin.woff2",
  weight: "100 900",
  variable: "--font-display",
  display: "swap",
});
const body = localFont({
  src: "./fonts/Inter-latin.woff2",
  weight: "100 900",
  variable: "--font-body",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/JetBrainsMono-latin.woff2",
  weight: "400 500",
  variable: "--font-mono",
  display: "swap",
});

const DESCRIPTION = "See a doctor online, from home. Describe your symptoms, book a video visit, and receive a prescription your doctor signs.";

export const viewport: Viewport = {
  themeColor: "#2563EB",
};

export const metadata: Metadata = {
  applicationName: BRAND.name,
  appleWebApp: { capable: true, title: BRAND.name, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  other: { "mobile-web-app-capable": "yes" },
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s — ${BRAND.name}`,
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: DESCRIPTION,
  },
  alternates: { canonical: siteUrl() },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

// Reads the theme-preference cookie (not chat data — a small UI preference,
// the one deliberate exception noted in the shell plan) and sets
// data-theme before first paint, so switching to Dark in Settings never
// flashes light on the next load. Runs before React hydrates, hence the
// inline <script> rather than a useEffect.
const THEME_SCRIPT = `(function(){try{
  var m=document.cookie.match(/(?:^|; )ostrix-theme-pref=([^;]+)/);
  var pref=m?decodeURIComponent(m[1]):"system";
  var resolved=(pref==="dark"||pref==="light")?pref:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
  document.documentElement.setAttribute("data-theme",resolved);
}catch(e){}})();`;

// Hides the WhatsApp button before first paint on visit and dashboard routes.
// Client navigations update the same flag from WhatsAppButton.
const WHATSAPP_SCRIPT = `(function(){try{
  var p=location.pathname.replace(/\\/+$/,"")||"/";
  var hide=p==="/admin"||p.indexOf("/admin/")===0||p==="/visit"||p.indexOf("/visit/")===0||p==="/doctor/dashboard"||p.indexOf("/doctor/dashboard/")===0;
  if(hide) document.documentElement.setAttribute("data-hide-whatsapp","1");
}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-palette="clean" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: WHATSAPP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_MODE_SCRIPT }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }} />
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        <WhatsAppButton />
        <InstallPrompt />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
