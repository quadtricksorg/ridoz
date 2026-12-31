/**
 * "Opening soon in the UAE" popup — how often it may show.
 *
 * The time it was last shown is kept in localStorage (per browser). On app start the
 * popup shows again once SHOW_AGAIN_AFTER_MS has passed since then.
 *
 * Storage can be unavailable (private mode, blocked site data): reads then allow the
 * popup and writes fail silently, so the page never breaks because of it.
 * Add ?banner=1 to the URL to force it.
 */

/**
 * CURRENT: 1 hour. For once a day, change to:  24 * 60 * 60 * 1000
 */
export const SHOW_AGAIN_AFTER_MS = 1 * 60 * 60 * 1000;

const KEY = "ridoz:uae-banner:last-shown";

export function shouldShowLaunchBanner(now = Date.now()): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("banner") === "1") return true;
  } catch {
    // ignore
  }
  try {
    const last = Number(window.localStorage.getItem(KEY));
    // Missing/invalid, older than the interval, or set in the future (clock changed).
    return !last || now - last >= SHOW_AGAIN_AFTER_MS || last > now;
  } catch {
    return true;
  }
}

/** Call when the popup opens, so a refresh within the interval does not show it again. */
export function markLaunchBannerShown(now = Date.now()) {
  try {
    window.localStorage.setItem(KEY, String(now));
  } catch {
    // ignore — storage unavailable
  }
}
