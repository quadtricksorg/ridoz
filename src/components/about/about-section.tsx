import { motion } from "framer-motion";
import { Quote, Rocket, Shirt, Handshake, User } from "lucide-react";

// Director's portrait, cropped to 4:5 (320×400, shown at most 160px tall).
import directorPhoto from "@/assets/about/director-faisal-beeran.webp";

/**
 * About us — the director's message and the company's journey, from a one-man
 * initiative to a growing brand. Facts are limited to what the site already
 * shows (the product range and the clients in ClientsSection).
 */

const ease = [0.22, 1, 0.36, 1] as const;

const DIRECTOR = {
  name: "Faisal Beeran",
  title: "Director, RIDOZ",
};

const JOURNEY = [
  {
    icon: User,
    title: "A one-man initiative",
    text: "Started by one person with one idea: honest, comfortable innerwear.",
  },
  {
    icon: Shirt,
    title: "A full range for every body",
    text: "Bras, panties, briefs, trunks and vests for men and women.",
  },
  {
    icon: Handshake,
    title: "Trusted by partners",
    text: "Supplying the Indian Navy in Kochi, local stores and showrooms.",
  },
  {
    icon: Rocket,
    title: "Now: expanding into a bigger market",
    text: "More stores, more cities, more homes — with the same care.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 pb-14 sm:px-5 sm:pb-20 md:pb-24">
      <div className="mb-4 sm:mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">About us</p>
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease }}
          className="mt-2 font-display text-4xl font-bold leading-none sm:text-[2.75rem]"
        >
          The story of <span className="font-semibold italic text-primary">RIDOZ</span>
        </motion.h2>
      </div>

      <div className="grid gap-4 wide:grid-cols-[1.15fr_1fr]">
        {/* Director's message */}
        <motion.article
          aria-labelledby="director-message"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease }}
          className="relative isolate flex flex-col overflow-hidden rounded-[1.75rem] p-5 text-white shadow-[0_30px_60px_-30px_rgba(60,10,25,0.75)] sm:p-6"
          style={{
            background:
              "radial-gradient(120% 90% at 100% 0%, #8a2342 0%, transparent 55%), linear-gradient(150deg, #3a0c1b 0%, #5c1328 55%, #2a0812 100%)",
          }}
        >
          <Quote
            aria-hidden
            strokeWidth={1}
            className="pointer-events-none absolute -bottom-8 -right-6 -z-10 h-40 w-40 rotate-180 text-[#d9b46a] opacity-[0.12]"
          />

          <div className="flex items-center gap-3 sm:gap-4">
            <img
              src={directorPhoto}
              alt={`${DIRECTOR.name}, ${DIRECTOR.title}`}
              width={320}
              height={400}
              loading="lazy"
              decoding="async"
              className="h-32 w-[6.4rem] shrink-0 rounded-2xl border border-[#d9b46a]/50 object-cover sm:h-40 sm:w-32 wide:h-28 wide:w-[5.6rem]"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#d9b46a]/60 bg-[#d9b46a]/15 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.06em] text-[#f1d9a3] min-[360px]:text-[9px] min-[360px]:tracking-[0.1em] min-[400px]:tracking-[0.16em] sm:gap-1.5 sm:px-2.5 sm:text-[10px] sm:tracking-[0.22em]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f1d9a3]" />
                Director's message
              </span>
              <h3
                id="director-message"
                className="mt-1.5 font-display text-[1.75rem] font-bold leading-none sm:text-[2.1rem]"
              >
                {DIRECTOR.name}
              </h3>
              <p className="mt-1 text-[13px] font-medium tracking-wide text-[#f1d9a3] sm:text-sm">
                {DIRECTOR.title}
              </p>
            </div>
          </div>

          <blockquote className="mt-4 space-y-2.5 text-sm leading-relaxed text-white/85">
            <p>
              RIDOZ began as a one-man initiative with a simple belief: the clothes closest to you
              should be the most comfortable thing you wear all day.
            </p>
            <p>
              That care has earned the trust of our customers, retail partners and the Cochin Indian Navy.
              As we expand into a bigger market, our promise stays the same — thank you for being
              part of our journey.
            </p>
          </blockquote>
        </motion.article>

        {/* Journey */}
        <motion.article
          aria-labelledby="our-journey"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, delay: 0.12, ease }}
          className="flex flex-col rounded-[1.75rem] border border-border p-5 sm:p-6"
          style={{ backgroundColor: "color-mix(in oklab, var(--swatch-sand) 18%, var(--card))" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Our journey
          </p>
          <h3
            id="our-journey"
            className="mt-1.5 font-display text-[1.65rem] font-bold leading-tight sm:text-[1.85rem]"
          >
            One man <span className="italic text-primary">to</span> a bigger market
          </h3>

          <ol className="mt-4 wide:mt-auto wide:pt-3">
            {JOURNEY.map(({ icon: Icon, title, text }, i) => {
              const last = i === JOURNEY.length - 1;
              return (
                <motion.li
                  key={title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.6, delay: 0.2 + i * 0.08, ease }}
                  className="relative flex gap-3 pb-3 last:pb-0"
                >
                  {/* Connector line to the next milestone */}
                  {!last && (
                    <span
                      aria-hidden
                      className="absolute bottom-0 left-[1.125rem] top-9 w-px bg-primary/25"
                    />
                  )}
                  <span
                    className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      last ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight">{title}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{text}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </motion.article>
      </div>
    </section>
  );
}
