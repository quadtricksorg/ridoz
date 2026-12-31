import { lazy, Suspense, useEffect, useState } from "react";
import { shouldShowLaunchBanner } from "@/lib/launch-banner";

// The popup (and framer-motion drag code) is only downloaded on days it shows.
const UaeLaunchBanner = lazy(() => import("./uae-launch-banner"));

/**
 * The hero's intro entrance finishes ~3.95 s after page start (see `.hero-intro` in
 * styles.css). Opening the popup only after that keeps it from competing with the
 * intro logo and the full-screen hero animation for frames on launch.
 */
const INTRO_SETTLED_MS = 4000;

/**
 * Mount point for the "Opening soon in the UAE" popup. Decides on the client (after
 * hydration, so server and first client render match) whether the popup is due, and
 * opens it once the page is ready: after the intro loader has gone (`ready`), after
 * the intro entrance animations have settled (`afterIntro`), and when the browser is
 * idle. The popup code is prefetched while waiting, so it opens without a delay.
 */
export function LaunchBanner({ ready, afterIntro }: { ready: boolean; afterIntro: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!ready || !shouldShowLaunchBanner()) return;

    const load = import("./uae-launch-banner");
    let cancelled = false;
    let idleId: number | undefined;
    const wait = afterIntro ? Math.max(0, INTRO_SETTLED_MS - performance.now()) : 0;

    const timer = setTimeout(() => {
      const open = () => {
        load.then(() => !cancelled && setShow(true)).catch(() => {});
      };
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(open, { timeout: 800 });
      } else {
        open();
      }
    }, wait);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
    };
  }, [ready, afterIntro]);

  if (!show) return null;
  return (
    <Suspense fallback={null}>
      <UaeLaunchBanner onClosed={() => setShow(false)} />
    </Suspense>
  );
}
