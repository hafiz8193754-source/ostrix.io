// Shared state for the "Install app" buttons (header, mobile menu, footer, /install page).
// The browser fires beforeinstallprompt once, early, and only if preventDefault() is called can it
// be shown later from a button. We capture it at module load (client only) so no click is missed.
//
// Visibility of install CTAs is decided before first paint by INSTALL_MODE_SCRIPT (app/layout.tsx),
// which sets data-app-mode="standalone" or "installed" on <html>; CSS in globals.css then hides them.
// No "App installed" label is ever shown.

export type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export const APP_INSTALLED_KEY = "doctiva-app-installed";

// Runs inline in <head>. Keep it dependency-free.
export const INSTALL_MODE_SCRIPT = [
  "(function(){try{",
  'var d=document.documentElement,m=["standalone","fullscreen","minimal-ui","window-controls-overlay"];',
  'var standalone=m.some(function(x){return window.matchMedia&&window.matchMedia("(display-mode: "+x+")").matches})||navigator.standalone===true||(document.referrer||"").indexOf("android-app://")===0;',
  'var installed=false;try{installed=localStorage.getItem("doctiva-app-installed")==="1"}catch(e){}',
  'if(standalone)d.setAttribute("data-app-mode","standalone");else if(installed)d.setAttribute("data-app-mode","installed");',
  'window.addEventListener("appinstalled",function(){try{localStorage.setItem("doctiva-app-installed","1")}catch(e){}d.setAttribute("data-app-mode",standalone?"standalone":"installed")});',
  "}catch(e){}})();",
].join("\n");

export type InstallState = {
  canPrompt: boolean; // a captured beforeinstallprompt is ready
  ready: boolean;
};

const SERVER: InstallState = { canPrompt: false, ready: false };
let state: InstallState = SERVER;
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<InstallState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function remember(installed: boolean) {
  try {
    if (installed) localStorage.setItem(APP_INSTALLED_KEY, "1");
    else localStorage.removeItem(APP_INSTALLED_KEY);
  } catch {
    /* private mode */
  }
}

function markMode(mode: "installed" | null) {
  const d = document.documentElement;
  if (d.getAttribute("data-app-mode") === "standalone") return;
  if (mode) d.setAttribute("data-app-mode", mode);
  else if (d.getAttribute("data-app-mode") === "installed") d.removeAttribute("data-app-mode");
}

let started = false;
export function startInstallCapture() {
  if (started || typeof window === "undefined") return;
  started = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    // The browser only offers install when the app is not installed, so clear a stale flag (e.g. after uninstall).
    remember(false);
    markMode(null);
    set({ canPrompt: true });
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    remember(true);
    markMode("installed");
    set({ canPrompt: false });
  });
  set({ ready: true });

  // Chromium: tells us if this site's installed app is present, even if it was installed earlier.
  const nav = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
  if (typeof nav.getInstalledRelatedApps === "function") {
    nav
      .getInstalledRelatedApps()
      .then((apps) => {
        if (Array.isArray(apps) && apps.length > 0) {
          remember(true);
          markMode("installed");
        }
      })
      .catch(() => undefined);
  }
}
startInstallCapture();

export function subscribeInstall(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export const getInstallState = () => state;
export const getServerInstallState = () => SERVER;

// Shows the browser's install dialog. Returns "unavailable" when no prompt is captured.
export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const ev = deferred;
  if (!ev) return "unavailable";
  deferred = null;
  set({ canPrompt: false });
  try {
    await ev.prompt();
    const { outcome } = await ev.userChoice;
    if (outcome === "accepted") {
      remember(true);
      markMode("installed");
    }
    return outcome;
  } catch {
    return "unavailable";
  }
}
