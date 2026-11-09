/**
 * GrowVera offers: AI search visibility (AEO) for Australian local businesses.
 *
 * Single source of truth for pricing, Stripe wiring, guarantee terms and the
 * copy rendered on the homepage, /audit, /terms and in reports/emails. The
 * agents (see ops/) read prices from here too, so a price change is one edit.
 *
 * Ladder: free AI Visibility Check → paid full audit → Fix Sprint.
 * The public site sells ONLY the free check; prices appear first in the private
 * report/email and at Stripe Checkout. Prices are AUD, GST-free (GrowVera is not GST-registered). They are starting
 * hypotheses; the CEO agent proposes changes via PR, CI gates them.
 *
 * Stripe: /api/checkout builds the line item inline (price_data) from these
 * numbers, so no Stripe dashboard setup is needed to sell. Set
 * STRIPE_PRICE_ID_<OFFER> to use a dashboard Price instead.
 */

export type OfferId = "mini" | "audit" | "sprint";
export type Billing = "free" | "one_off";

export interface Source {
  label: string;
  url: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Offer {
  id: OfferId;
  name: string;
  /** AUD. 0 for the free mini-audit. */
  price: number;
  billing: Billing;
  /** One-line promise. */
  outcome: string;
  desc: string;
  includes: string[];
  /** Turnaround promise, shown on the site and used in emails. */
  turnaround: string;
  guarantee: string;
  priceNote: string;
  /** Optional dashboard Price override (price_...). */
  stripePriceIdEnv?: string;
}

/** Delivery SLA for paid audits: fast enough to impress, slow enough to be thorough. */
export const AUDIT_SLA_HOURS = { min: 2, max: 6 } as const;

/** Founding offer: first N full audits free via a 100% Stripe promo code. */
export const FOUNDING_FREE_AUDITS = 10;

/**
 * The Fix Sprint guarantee, stated once and reused verbatim (terms, reports,
 * emails, the remeasure job). Measured on the exact prompt set frozen at the
 * client's baseline audit.
 */
export const SPRINT_GUARANTEE = {
  days: 60,
  /** Success = share-of-answer at least this multiple of baseline. */
  multiplier: 2,
  /** When the baseline is 0%, success = at least this share (0–1). */
  zeroBaselineFloor: 0.2,
  text:
    "If your share of AI answers hasn't at least doubled within 60 days, measured on the same questions as your baseline audit, you get every cent back. If AI never mentioned you at baseline, success means being named in at least 1 in 5 answers.",
} as const;

export const OFFERS: Offer[] = [
  {
    id: "mini",
    name: "Free AI Visibility Check",
    price: 0,
    billing: "free",
    outcome: "See in minutes whether ChatGPT, Grok and Perplexity recommend you, or your competitors.",
    desc: "We ask the AI assistants the questions your customers ask, and show you who they recommend.",
    includes: [
      "5 real customer questions put to the AI assistants",
      "Whether you're named, and who's named instead",
      "Google Business Profile and website snapshot",
      "Your top 3 fixes",
    ],
    turnaround: "Usually within 15 minutes",
    guarantee: "Free. No call, no obligation.",
    priceNote: "Free",
  },
  {
    id: "audit",
    name: "Full AI Visibility Audit",
    price: 149,
    billing: "one_off",
    outcome: "The full picture of how AI search sees your business, and a ranked plan to fix it.",
    desc: "Twenty-plus customer questions across every major AI assistant, run more than once, plus a technical and reputation review against your local competitors.",
    includes: [
      "20+ customer questions across ChatGPT, Grok, Perplexity and Gemini",
      "Your AEO score and share of AI answers: the baseline we measure against",
      "Competitor leaderboard: who AI recommends in your suburb, and why",
      "The websites AI cites when it answers, and whether you're on them",
      "Website, schema, crawler-access and Google Business Profile checks",
      "A prioritised 30/60/90-day fix plan you can hand to anyone",
    ],
    turnaround: `Delivered in ${AUDIT_SLA_HOURS.min}–${AUDIT_SLA_HOURS.max} hours`,
    guarantee: "Not happy with it? Reply within 30 days and we refund you in full. No questions.",
    priceNote: "One-off · full refund if you're not happy",
    stripePriceIdEnv: "STRIPE_PRICE_ID_AUDIT",
  },
  {
    id: "sprint",
    name: "AEO Fix Sprint",
    price: 2990,
    billing: "one_off",
    outcome: "We do every fix in your audit, then prove it worked.",
    desc: "Website content, schema, FAQ answers, directory and citation listings, review generation and Google Business Profile guidance, all done for you over 60 days and re-measured on the same questions.",
    includes: [
      "Every 30/60/90-day fix from your audit, done for you",
      "Answer-ready pages and FAQs for the questions customers ask AI",
      "Structured data (schema) and AI-crawler access fixed",
      "Listings on the directories AI cites in your area",
      "Review-generation campaign for your happy customers",
      "Weekly progress note and a re-measure at day 60",
    ],
    turnaround: "60 days",
    guarantee: SPRINT_GUARANTEE.text,
    priceNote: "One-off · 60-day doubling guarantee",
    stripePriceIdEnv: "STRIPE_PRICE_ID_SPRINT",
  },
];

/** Public FAQ: rendered on the homepage AND emitted as FAQPage JSON-LD, so the
 * markup always matches the visible text. No prices here (prices live only in
 * private reports, emails and checkout). */
export const FAQS: Faq[] = [
  { q: "What is AEO?", a: "Answer Engine Optimisation. More and more people ask ChatGPT, Grok, Perplexity or Google's AI who to call instead of scrolling search results. AEO is the work that gets those assistants to name your business." },
  { q: "How do you check it?", a: "We ask the AI assistants the questions your customers ask, like \"best plumber in Cronulla\" or \"emergency electrician near Penrith\", and record who gets named, in what order, and which websites the AI relied on." },
  { q: "Do I need to give you any logins?", a: "No. We only need your business name, trade, suburb and website. Everything we check is public." },
  { q: "Who does the work?", a: "GrowVera is run by AI agents and supervised by its founder, which is how your check arrives in minutes. If your report shows gaps and you'd like them fixed, we can do that for you too." },
];

export function getOffer(id: string): Offer | undefined {
  return OFFERS.find((o) => o.id === id);
}

export function formatAud(amount: number): string {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(amount);
}
