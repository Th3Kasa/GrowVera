/**
 * GrowVera offers: AI search visibility (AEO) for Australian local businesses.
 *
 * Single source of truth for pricing, Stripe wiring, guarantee terms and the
 * copy rendered on the homepage, /audit, /terms and in reports/emails. The
 * agents (see ops/) read prices from here too, so a price change is one edit.
 *
 * Ladder: free AI Visibility Check → paid full audit → Fix Sprint.
 * The public site leads with the free audit (email and website) and the paid
 * full audit. Prices are AUD, GST-free (GrowVera is not GST-registered). They are starting
 * hypotheses; the CEO agent proposes changes via PR, CI gates them.
 *
 * Stripe: /api/checkout builds the line item inline (price_data) from these
 * numbers, so no Stripe dashboard setup is needed to sell. Set
 * STRIPE_PRICE_ID_<OFFER> to use a dashboard Price instead.
 */

import { formatEngineList } from "./answerEngines";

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

// TO CONFIRM delivery time with owner. This constant is not a measured SLA, so public pages do not quote it.
export const AUDIT_SLA_HOURS = { min: 2, max: 6 } as const;

/** Founding offer: first N full audits free via a 100% Stripe promo code. */
export const FOUNDING_FREE_AUDITS = 10;

/**
 * Fix Sprint terms. The numbers below are still what the remeasure job reads.
 * The public sentence does not promise a refund or a measured result.
 */
export const SPRINT_GUARANTEE = {
  days: 60,
  /** Success = share-of-answer at least this multiple of baseline. */
  multiplier: 2,
  /** When the baseline is 0%, success = at least this share (0–1). */
  zeroBaselineFloor: 0.2,
  // TO CONFIRM by owner and lawyer
  text:
    "The Fix Sprint is implementation work based on the audit. What is included, and when it is done, is agreed before work starts.",
} as const;

export const OFFERS: Offer[] = [
  {
    id: "mini",
    name: "Free AI Visibility Check",
    price: 0,
    billing: "free",
    outcome: `See whether ${formatEngineList()} recommend you, or your competitors.`,
    desc: "We ask the AI assistants the questions your customers ask, and show you who they recommend.",
    includes: [
      "5 real customer questions put to the AI assistants",
      "Whether you're named, and who's named instead",
      "Google Business Profile and website snapshot",
      "Your top 3 fixes",
    ],
    // TO CONFIRM delivery time with owner. No public minute or hour promise until then.
    turnaround: "We'll email your results.",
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
      `20+ customer questions across ${formatEngineList()}`,
      "Your AEO score and share of AI answers: the baseline we measure against",
      "Competitor leaderboard: who AI recommends in your suburb, and why",
      "The websites AI cites when it answers, and whether you're on them",
      "Website, schema, crawler-access and Google Business Profile checks",
      "A prioritised 30/60/90-day fix plan you can hand to anyone",
    ],
    turnaround: `Delivered in ${AUDIT_SLA_HOURS.min}–${AUDIT_SLA_HOURS.max} hours`,
    // TO CONFIRM by owner and lawyer
    guarantee: "A written report of how the assistants currently describe your business.",
    // TO CONFIRM by owner and lawyer
    priceNote: "One-off",
    stripePriceIdEnv: "STRIPE_PRICE_ID_AUDIT",
  },
  {
    id: "sprint",
    name: "AEO Fix Sprint",
    price: 2990,
    billing: "one_off",
    // TO CONFIRM by owner and lawyer
    outcome: "Implementation work based on your audit.",
    // TO CONFIRM by owner and lawyer
    desc: "Website content, schema, FAQ answers, directory and citation listings, review generation and Google Business Profile guidance.",
    includes: [
      "Every 30/60/90-day fix from your audit, done for you",
      "Answer-ready pages and FAQs for the questions customers ask AI",
      "Structured data (schema) and AI-crawler access fixed",
      "Listings on the directories AI cites in your area",
      "Review-generation campaign for your happy customers",
      "Weekly progress note",
    ],
    // TO CONFIRM by owner and lawyer
    turnaround: "Timing is agreed before work starts.",
    // TO CONFIRM by owner and lawyer
    guarantee: SPRINT_GUARANTEE.text,
    // TO CONFIRM by owner and lawyer
    priceNote: "One-off",
    stripePriceIdEnv: "STRIPE_PRICE_ID_SPRINT",
  },
];

/** Public FAQ rendered on the homepage. Visible text only — no FAQPage JSON-LD. */
export const FAQS: Faq[] = [
  {
    q: "What is AEO?",
    // TO CONFIRM by owner and lawyer
    a: `Answer Engine Optimisation. More and more people ask ${formatEngineList()} who to call instead of scrolling search results. AEO is the work of making a business's public information easier for those assistants to use.`,
  },
  { q: "How do you check it?", a: "We ask the AI assistants the questions your customers ask, like \"best plumber in Cronulla\" or \"emergency electrician near Penrith\", and record who gets named, in what order, and which websites the AI relied on." },
  { q: "Do I need to give you any logins?", a: "No. The free audit only needs your email and website. Everything we check is public." },
  { q: "Who does the work?", a: "GrowVera is run by AI agents and supervised by its founder. We'll email your results. If your report shows gaps and you'd like them fixed, we can do that for you too." },
];

export function getOffer(id: string): Offer | undefined {
  return OFFERS.find((o) => o.id === id);
}

/** Unambiguous AUD label. en-AU currency formatting often emits "$149", so the site says "A$149". */
export function formatAud(amount: number): string {
  const formatted = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(amount);
  return formatted.includes("A$") ? formatted : formatted.replace("$", "A$");
}

/** AUD label without the "A$" token, for the homepage meta description the SEO check constrains. */
export function formatAudWords(amount: number): string {
  const amountLabel = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 0 }).format(amount);
  return `$${amountLabel} AUD`;
}
