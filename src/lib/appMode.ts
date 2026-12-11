/**
 * Detects the installed app (EGS Android app, or the installed PWA).
 * The app is for customers only, so admin pages are not reachable inside it.
 */
const FLAG = "egs_app";

function detect(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const source = new URLSearchParams(window.location.search).get("source");
    if (
      source === "app" ||
      source === "twa" ||
      source === "pwa" ||
      / EGSApp\//.test(navigator.userAgent) ||
      document.referrer.startsWith("android-app://")
    ) {
      sessionStorage.setItem(FLAG, "1");
    }
    return (
      sessionStorage.getItem(FLAG) === "1" ||
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true
    );
  } catch {
    return false;
  }
}

export const IS_APP = detect();
