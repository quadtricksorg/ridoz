import { useEffect, useRef } from "react";
import { animate, useInView } from "framer-motion";

/**
 * Counts from 0 up to `to` the first time it scrolls into view.
 *
 * - Server HTML (and no-JS / reduced-motion users) shows the final value.
 * - Digits are written straight to the DOM each frame: no React re-render per tick.
 * - Screen readers get the final value only, never the in-between numbers.
 */
export function CountUp({
  to,
  suffix = "",
  duration = 1.8,
  delay = 0,
  className,
}: {
  to: number;
  suffix?: string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const final = `${to}${suffix}`;

  // After hydration, reset to 0 so the count can play (skipped for reduced motion).
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.textContent = `0${suffix}`;
    el.dataset["count"] = "ready";
  }, [suffix]);

  useEffect(() => {
    const el = ref.current;
    if (!inView || !el || el.dataset["count"] !== "ready") return;
    const controls = animate(0, to, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1], // fast start, gentle settle
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, to, suffix, duration, delay]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden>
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
