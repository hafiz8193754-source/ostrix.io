"use client";

import { useEffect } from "react";

// Registers /sw.js in production builds only, so `next dev` is never affected.
// The build id in the URL gives every deploy a new worker, which then cleans old caches.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    let reloadWhenHidden = false;
    const hadController = !!navigator.serviceWorker.controller;
    const onHidden = () => {
      if (document.visibilityState === "hidden" && reloadWhenHidden) window.location.reload();
    };
    const onControllerChange = () => {
      // A new worker took over. Reload only while the tab is in the background, so nobody loses a half-filled form.
      if (!hadController) return;
      reloadWhenHidden = true;
      document.addEventListener("visibilitychange", onHidden);
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    const build = process.env.NEXT_PUBLIC_BUILD_ID || "dev";
    const register = () => {
      navigator.serviceWorker
        .register(`/sw.js?v=${encodeURIComponent(build)}`, { scope: "/", updateViaCache: "none" })
        .catch(() => { /* offline support is optional */ });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, []);
  return null;
}
