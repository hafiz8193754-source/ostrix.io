/** @type {import('next').NextConfig} */
const nextConfig = {
  // A new id per deploy makes the browser fetch a new service worker, which cleans the old page caches.
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || String(Date.now()),
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Old admin URLs live on as tabs of the /admin hub. Sent as real 307s with
  // a Location header (the page-level redirects stay as a fallback).
  async redirects() {
    return [
      { source: "/admin/doctors", destination: "/admin?tab=doctors", permanent: false },
      { source: "/admin/payments", destination: "/admin?tab=payments", permanent: false },
    ];
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://*.supabase.co",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.x.ai https://api.twilio.com https://*.twilio.com https://nominatim.openstreetmap.org",
      "media-src 'self' blob: mediastream:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; ");
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
        ],
      },
    ];
  },
};
export default nextConfig;
