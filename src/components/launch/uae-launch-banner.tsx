import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { X } from "lucide-react";
// Same files the intro loader shows on launch — already in the browser cache.
import logoRingOnly from "@/assets/logo-ring-only-640.webp";
import logoStyleOnly from "@/assets/logo-style-only-640.webp";
import { BrandWordmark } from "@/components/brand/brand-logo";
import { markLaunchBannerShown, shouldShowLaunchBanner } from "@/lib/launch-banner";
import { lockBodyScroll } from "@/lib/scroll-lock";

/**
 * "Opening soon in the UAE" popup — a centred two-panel card on tablets/desktops and
 * a bottom sheet on phones. Closes with the × button, a click/tap outside, Esc, or
 * (phones) a swipe down. Loaded lazily from the home page, only on days it shows.
 */

const ease = [0.22, 1, 0.36, 1] as const;
const MAROON =
  "radial-gradient(120% 90% at 100% 0%, #8a2342 0%, transparent 55%), linear-gradient(150deg, #3a0c1b 0%, #5c1328 55%, #2a0812 100%)";
const ARCH_FILL = "linear-gradient(180deg, #f8d9d8 0%, #f1b9bb 62%, #e79ca1 100%)";

const COPY = {
  eyebrow: "A new chapter",
  long: "RIDOZ premium innerwear is crossing the Gulf. Be the first to know when we open our doors — and get early access to the launch collection.",
  short:
    "RIDOZ premium innerwear is crossing the Gulf. Be the first to know when we open our doors.",
};

function UaeFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 6" className={className} aria-hidden>
      <rect width="12" height="2" fill="#00732f" />
      <rect y="2" width="12" height="2" fill="#fff" />
      <rect y="4" width="12" height="2" fill="#000" />
      <rect width="3" height="6" fill="#ff0000" />
    </svg>
  );
}

/** Ring + "Style" (stacked exactly as in the intro) with the RIDOZ wordmark below. */
function Logo({ ringClass, wordmarkClass }: { ringClass: string; wordmarkClass: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className={`relative aspect-[1024/985] ${ringClass}`}>
        <img
          src={logoRingOnly}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />
        <img
          src={logoStyleOnly}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />
      </div>
      <BrandWordmark decorative sizes="120px" className={wordmarkClass} />
    </div>
  );
}

/** Pink arch "window" holding the logo, with a soft glass highlight. */
function Arch({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={`relative overflow-hidden rounded-t-full shadow-[0_24px_50px_-24px_rgba(40,5,15,0.8)] ${className}`}
      style={{ background: ARCH_FILL }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-1/4 top-[12%] h-1/3 w-[120%] -rotate-12 bg-gradient-to-r from-white/0 via-white/35 to-white/0"
      />
      <div className="relative flex h-full flex-col items-center justify-center pb-6">
        {children}
      </div>
    </div>
  );
}

function Heading({ id, className }: { id: string; className: string }) {
  return (
    <h2 id={id} className={`font-display font-bold leading-[0.98] text-[#261d1e] ${className}`}>
      Opening soon
      <br />
      in the <em className="font-semibold text-primary">UAE.</em>
    </h2>
  );
}

function CloseButton({
  onClick,
  btnRef,
  className = "",
}: {
  onClick: () => void;
  btnRef: React.Ref<HTMLButtonElement>;
  className?: string;
}) {
  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      aria-label="Close"
      className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#a51538]/15 bg-[#f4e6e4] text-[#261d1e] transition-colors duration-200 hover:bg-[#ecd5d2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
    >
      <X className="h-[18px] w-[18px]" strokeWidth={1.8} />
    </button>
  );
}

const useIsPhone = () => useState(() => window.matchMedia("(max-width: 767px)").matches)[0];

export default function UaeLaunchBanner({ onClosed }: { onClosed: () => void }) {
  const [open, setOpen] = useState(true);
  const isPhone = useIsPhone();
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  // The site-wide :focus-visible rule adds an outline and a 4px radius, so the dialog
  // containers set both inline.
  const dialogRef = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    markLaunchBannerShown();
    const unlockScroll = lockBodyScroll();
    const prevFocus = document.activeElement as HTMLElement | null;
    // Focus the dialog itself (no focus ring on ×); Tab then moves to the close button.
    dialogRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      // The close button is the only control: keep focus inside the dialog.
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    // A long drag, or a quick flick that still travelled a little.
    if (info.offset.y > 110 || (info.offset.y > 50 && info.velocity.y > 500)) close();
  };

  const dialogProps = {
    role: "dialog",
    "aria-modal": true,
    "aria-labelledby": titleId,
    "aria-describedby": descId,
  } as const;

  return (
    <AnimatePresence onExitComplete={onClosed}>
      {open && (
        <div key="uae-banner" className="fixed inset-0 z-[110]">
          {/* Blurred, tinted page behind — click/tap to close */}
          <motion.div
            aria-hidden
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute inset-0 bg-[#4a1222]/45 backdrop-blur-[5px]"
          />

          {isPhone ? (
            /* ── Phone: bottom sheet, swipe down to close ── */
            <motion.div
              {...dialogProps}
              ref={dialogRef}
              tabIndex={-1}
              style={{ outline: "none", borderRadius: "2rem 2rem 0 0" }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.5, ease }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.7 }}
              dragMomentum={false}
              onDragEnd={onDragEnd}
              className="absolute inset-x-0 bottom-0 rounded-t-[2rem] bg-[#fdf6f3] px-6 pb-4 text-center shadow-[0_-20px_50px_-20px_rgba(40,5,15,0.6)]"
            >
              <div className="relative mx-auto -mt-[150px] w-[205px]">
                {/* Gold outline arch behind the window */}
                <div
                  aria-hidden
                  className="absolute -inset-x-3 -top-3 bottom-6 rounded-t-full border border-b-0 border-[#d9b46a]/80"
                />
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2, ease }}
                >
                  <Arch className="h-[252px]">
                    <Logo ringClass="w-[84px]" wordmarkClass="mt-2.5 h-7" />
                  </Arch>
                </motion.div>
                <span className="absolute -bottom-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#f3dfae] to-[#d9b46a] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#2a1216] shadow-[0_8px_18px_-8px_rgba(80,40,0,0.6)]">
                  <UaeFlag className="h-2.5 w-[18px] rounded-[1px]" />
                  Coming soon
                </span>
              </div>

              <CloseButton onClick={close} btnRef={closeRef} className="absolute right-4 top-4" />

              <p className="mt-9 text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">
                {COPY.eyebrow}
              </p>
              <Heading id={titleId} className="mt-2 text-[2.4rem]" />
              <p
                id={descId}
                className="mx-auto mt-3 max-w-[22rem] text-[15px] leading-relaxed text-muted-foreground"
              >
                {COPY.short}
              </p>
              {/* Drag handle */}
              <span
                aria-hidden
                className="mx-auto mt-8 block h-1 w-32 rounded-full bg-[#261d1e]/20"
              />
            </motion.div>
          ) : (
            /* ── Tablet / desktop: centred two-panel card ── */
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <motion.div
                {...dialogProps}
                ref={dialogRef}
                tabIndex={-1}
                style={{ outline: "none", borderRadius: "2rem" }}
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.97 }}
                transition={{ duration: 0.55, ease }}
                className="pointer-events-auto grid h-[min(460px,calc(100svh-48px))] w-[min(900px,100%)] grid-cols-[minmax(300px,400px)_1fr] overflow-hidden rounded-[2rem] shadow-[0_40px_90px_-30px_rgba(40,5,15,0.85)]"
              >
                {/* Maroon panel with the arch */}
                <div className="relative overflow-hidden" style={{ background: MAROON }}>
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.15, ease }}
                    className="absolute inset-x-0 bottom-0 mx-auto h-[86%] w-[75%]"
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 rounded-t-full border border-b-0 border-[#d9b46a]/70"
                    />
                    <div className="absolute inset-x-4 bottom-0 top-4">
                      <Arch className="h-full">
                        <Logo ringClass="w-[106px]" wordmarkClass="mt-3 h-9" />
                      </Arch>
                    </div>
                    <span className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#3a0c1b]/90 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#f1d9a3] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.7)]">
                      <UaeFlag className="h-3 w-5 rounded-[1px]" />
                      Now arriving in the UAE
                    </span>
                  </motion.div>
                </div>

                {/* Copy panel */}
                <div className="relative flex flex-col justify-center bg-[#fdf6f3] px-10 lg:px-14">
                  <CloseButton
                    onClick={close}
                    btnRef={closeRef}
                    className="absolute right-5 top-5"
                  />
                  <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{
                      show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
                    }}
                  >
                    {[
                      <p
                        key="e"
                        className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-primary"
                      >
                        {COPY.eyebrow}
                        <span aria-hidden className="h-px w-14 bg-primary/40" />
                      </p>,
                      <Heading
                        key="h"
                        id={titleId}
                        className="mt-4 text-[2.9rem] lg:text-[3.4rem]"
                      />,
                      <p
                        key="p"
                        id={descId}
                        className="mt-5 max-w-[25rem] text-[15px] leading-relaxed text-muted-foreground"
                      >
                        {COPY.long}
                      </p>,
                    ].map((el) => (
                      <motion.div
                        key={el.key}
                        variants={{
                          hidden: { opacity: 0, y: 18 },
                          show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
                        }}
                      >
                        {el}
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Mount point for the page: decides on the client (after hydration, so server and
 * first client render match) whether the popup is due, and owns its state.
 */
export function LaunchBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (shouldShowLaunchBanner()) setShow(true);
  }, []);
  return show ? <UaeLaunchBanner onClosed={() => setShow(false)} /> : null;
}
