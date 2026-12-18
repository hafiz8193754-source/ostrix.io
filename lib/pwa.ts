// Pure helpers for the install banner (kept free of browser globals so they can be unit tested).

export const INSTALL_DISMISS_KEY = "doctiva-install-dismissed-at";
export const INSTALL_DISMISS_DAYS = 14;

export function isMobileUA(ua: string, maxTouchPoints = 0): boolean {
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return true;
  // iPadOS 13+ reports a desktop Mac user agent.
  return /Macintosh/i.test(ua) && maxTouchPoints > 1;
}

// iOS has no beforeinstallprompt. Only Safari offers "Add to Home Screen" in the way we describe.
export function isIosSafari(ua: string, maxTouchPoints = 0): boolean {
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);
  if (!ios) return false;
  if (/CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line\//i.test(ua)) return false;
  return /Safari/i.test(ua);
}

export function isDismissed(raw: string | null, now: number, days = INSTALL_DISMISS_DAYS): boolean {
  if (!raw) return false;
  const at = Number(raw);
  if (!Number.isFinite(at)) return false;
  return now - at < days * 24 * 60 * 60 * 1000;
}

const HIDDEN_PREFIXES = ["/admin", "/visit", "/doctor/dashboard"];

export function installBannerAllowedOnPath(pathname: string): boolean {
  const p = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return !HIDDEN_PREFIXES.some((x) => p === x || p.startsWith(x + "/"));
}

export type InstallGuide = "ios" | "android" | "desktop" | "mac-safari" | "firefox";

// Which set of install steps fits this browser. Used to highlight the right card on /install and in the help dialog.
export function installGuideFor(ua: string, maxTouchPoints = 0): InstallGuide {
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);
  if (ios) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Firefox\//i.test(ua)) return "firefox";
  if (/Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium|Edg\//i.test(ua)) return "mac-safari";
  return "desktop";
}
