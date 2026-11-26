/**
 * Site-wide SEO — one source for the brand identity, page metadata and JSON-LD.
 *
 * Only verified, publicly visible business details belong here (they mirror the
 * footer in src/routes/index.tsx). Never add addresses, ratings or profiles that
 * the site itself does not show.
 */

export const SITE_URL = "https://ridozstyle.com";
export const SITE_NAME = "RIDOZ";
export const SITE_ALT_NAMES = ["Ridoz Style", "RIDOZ Style","Ridoz Innerwear", "RIDOZ Innerwear"];
export const OG_IMAGE = `${SITE_URL}/assets/brand/og-image.png`;
/** Square brand mark (1024×1024) — Google's logo guidelines want ≥112px, crawlable. */
export const LOGO_URL = `${SITE_URL}/assets/brand/ridoz-logo.png`;

export const CONTACT = {
  phone: "+91 7510441075",
  email: "sales@ridozstyle.com",
  instagram: "https://www.instagram.com/ridoz_style/",
} as const;

/** Absolute canonical URL for a route path ("/" → "https://ridozstyle.com/"). */
export const canonicalUrl = (path: string) =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

type PageSeo = {
  title: string;
  description: string;
  path: string;
  /** Defaults to indexable. Use "noindex, follow" for thin or duplicate pages. */
  robots?: string;
};

/** Route `head()` payload: title, description, robots, canonical, Open Graph and X card. */
export function pageHead({ title, description, path, robots }: PageSeo) {
  const url = canonicalUrl(path);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: robots ?? "index, follow, max-image-preview:large, max-snippet:-1",
      },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

const ORG_ID = `${SITE_URL}/#organization`;

/** WebSite + Organization graph — tells Google the site name and brand behind it. */
export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      url: `${SITE_URL}/`,
      inLanguage: "en-IN",
      publisher: { "@id": ORG_ID },
    },
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: LOGO_URL,
        width: 1024,
        height: 1024,
      },
      image: OG_IMAGE,
      description:
        "RIDOZ is a premium innerwear brand for men and women — bras, panties, briefs, trunks and vests designed for everyday comfort.",
      email: CONTACT.email,
      telephone: CONTACT.phone,
      contactPoint: {
        "@type": "ContactPoint",
        telephone: CONTACT.phone,
        email: CONTACT.email,
        contactType: "customer service",
        areaServed: "IN",
      },
      sameAs: [CONTACT.instagram],
    },
  ],
};
