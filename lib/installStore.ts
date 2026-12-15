// Shared state for the "Install app" buttons (header, mobile menu, footer, /install page).
// The browser fires beforeinstallprompt once, early, and only if preventDefault() is called can it
// be shown later from a button. We capture it at module load (client only) so no click is missed.

export type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export type InstallState = {
  canPrompt: boolean; // a captured beforeinstallprompt is ready
  installed: boolean; // running standalone, or installed during this visit
  ready: boolean; // mounted in the browser
};

const SERVER: InstallState = { canPrompt: false, installed: false, ready: false };
let state: InstallState = SERVER;
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<InstallState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function isStandaloneNow(): boolean {
  if (typeof window === "undefined") return false;
  const modes = ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"];
  const byMedia = modes.some((m) => window.matchMedia?.("(display-mode: " + m + ")").matches);
  return byMedia || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

let started = false;
export function startInstallCapture() {
  if (started || typeof window === "undefined") return;
  started = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    set({ canPrompt: true });
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    set({ canPrompt: false, installed: true });
  });
  set({ ready: true, installed: isStandaloneNow() });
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
    if (outcome === "accepted") set({ installed: true });
    return outcome;
  } catch {
    return "unavailable";
  }
}
