/* Doctiva service worker. Hand written, no build step.
 *
 * Network-only (never touched, never cached): /api, auth, /admin, /my-care, doctor dashboard/profile,
 * visits, studio, login/signup, prescriptions, every non-GET request, any request with an
 * Authorization header, Range requests, and every other origin (Supabase, Twilio, ...).
 * Cached: the app shell (home, /doctors, /contact, /offline), /_next/static (cache-first),
 * images and fonts (stale-while-revalidate) and a short allow-list of public pages (stale-while-revalidate).
 */
const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const PAGES = "doctiva-pages-" + VERSION; // versioned, deleted on activate
const STATIC = "doctiva-static"; // hashed, immutable files: kept across deploys so a stale page still finds its chunks
const IMAGES = "doctiva-images";
const KEEP = [PAGES, STATIC, IMAGES];
const MAX_STATIC = 150;
const MAX_IMAGES = 80;

const PRECACHE_PAGES = ["/", "/doctors", "/contact", "/offline"];
const PRECACHE_FILES = [
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/brand/lockup.svg",
  "/brand/icon.svg",
];
// Public, non-personal pages that may be served stale while they refresh. Exact paths, no query string.
const PUBLIC_PAGES = new Set(["/", "/doctors", "/contact", "/about", "/privacy", "/terms", "/refund", "/payment-terms", "/install", "/offline"]);
// Prefixes that must always go to the network.
const NEVER = ["/api/", "/auth", "/admin", "/my-care", "/doctor/", "/visit", "/studio", "/login", "/signup", "/forgot-password", "/reset-password", "/welcome", "/rx", "/verify", "/sw.js"];

function isNever(url) {
  return NEVER.some((p) => url.pathname === p.replace(/\/$/, "") || url.pathname.startsWith(p));
}

async function cacheStaticFrom(html) {
  const urls = Array.from(new Set((html.match(/\/_next\/static\/[^"'\\\s)]+/g) || []).map((u) => u.replace(/&amp;/g, "&"))));
  const cache = await caches.open(STATIC);
  await Promise.allSettled(urls.map((u) => cache.match(u).then((hit) => hit || cache.add(u))));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      await Promise.allSettled(
        PRECACHE_PAGES.map(async (path) => {
          const res = await fetch(path, { credentials: "same-origin", cache: "reload" });
          if (!res.ok) return;
          const copy = res.clone();
          await pages.put(path, res);
          await cacheStaticFrom(await copy.text());
        })
      );
      const images = await caches.open(IMAGES);
      await Promise.allSettled(PRECACHE_FILES.map((f) => images.add(f)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("doctiva-") && !KEEP.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}

function cacheFirst(request, cacheName, max) {
  return caches.open(cacheName).then(async (cache) => {
    const hit = await cache.match(request);
    if (hit) return hit;
    const res = await fetch(request);
    if (res.ok && res.type === "basic") {
      cache.put(request, res.clone()).then(() => trim(cacheName, max));
    }
    return res;
  });
}

function staleWhileRevalidate(request, cacheName, event, max) {
  return caches.open(cacheName).then(async (cache) => {
    const hit = await cache.match(request);
    const refresh = fetch(request)
      .then((res) => {
        if (res.ok && res.type === "basic" && !res.redirected) {
          cache.put(request, res.clone()).then(() => (max ? trim(cacheName, max) : null));
        }
        return res;
      })
      .catch(() => null);
    if (hit) {
      event.waitUntil(refresh);
      return hit;
    }
    const res = await refresh;
    if (res) return res;
    throw new Error("offline");
  });
}

async function offlineFallback() {
  const cache = await caches.open(PAGES);
  return (await cache.match("/offline")) || new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.headers.has("authorization") || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isNever(url)) {
    // Pages that need the network still get a friendly offline screen instead of the browser error.
    if (request.mode === "navigate") event.respondWith(fetch(request).catch(offlineFallback));
    return;
  }

  // Hashed build files: cache-first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC, MAX_STATIC));
    return;
  }

  // Page navigations.
  if (request.mode === "navigate") {
    if (PUBLIC_PAGES.has(url.pathname) && !url.search) {
      event.respondWith(staleWhileRevalidate(request, PAGES, event).catch(offlineFallback));
    } else {
      event.respondWith(fetch(request).catch(offlineFallback));
    }
    return;
  }

  // Images and fonts. Next image optimiser output is cache-first, other static images revalidate.
  if (url.pathname.startsWith("/_next/image")) {
    event.respondWith(cacheFirst(request, IMAGES, MAX_IMAGES));
    return;
  }
  if (request.destination === "image" || request.destination === "font" || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/brand/") || url.pathname.startsWith("/images/") || url.pathname.startsWith("/payments/")) {
    event.respondWith(staleWhileRevalidate(request, IMAGES, event, MAX_IMAGES).catch(() => Response.error()));
    return;
  }
  // Anything else (RSC payloads, data fetches, scripts outside /_next/static): network only.
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
