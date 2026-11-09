/**
 * Canonical site origin for metadata, sitemap, robots and JSON-LD. Set
 * NEXT_PUBLIC_SITE_URL to whichever host Vercel serves as primary (apex or www)
 * so canonical URLs never point at a redirect.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://growvera.com.au").replace(/\/$/, "");

export const SITE = {
  name: "GrowVera",
  email: "help@growvera.com.au",
  abn: "50 329 139 726",
  title: "Does AI recommend your business? Free AI Visibility Check",
  description:
    "Free check: see whether ChatGPT, Grok and Perplexity recommend your business when customers ask. For Australian trades and local businesses.",
} as const;
