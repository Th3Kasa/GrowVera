/**
 * GrowVera offers: AI search visibility (AEO) for Australian local businesses.
 *
 * Single source of truth for pricing, Stripe wiring and the copy rendered on
 * the homepage, /audit, /terms and in reports/emails. The agents (see ops/)
 * read prices from here too, so a price change is one edit.
 *
 * Ladder: free AI Visibility Check → paid full audit. Any other paid work is by
 * written proposal only and is never sold through checkout. Prices are AUD,
 * GST-free (GrowVera is not GST-registered). They are starting hypotheses; the
 * CEO agent proposes changes via PR, CI gates them.
 *
 * Stripe: /api/checkout builds the line item inline (price_data) from these
 * numbers, so no Stripe dashboard setup is needed to sell. Set
 * STRIPE_PRICE_ID_<OFFER> to use a dashboard Price instead.
 *
 * The full audit is NOT on sale unless PAID_AUDIT_ENABLED is on (see
 * paidAuditEnabled below). Off is the default.
 */

import { formatEngineList } from "./answerEngines";

export type OfferId = "mini" | "audit";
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
 * 13 Nov 2026 proposal ladder, in AUD. Display only.
 * These numbers are not offers in OFFERS, so checkout cannot sell them.
 * Yearly prices are Phase B and are intentionally not listed here.
 */
export const PLAN_AMOUNTS = {
  monitorMonthly: 79,
  monitorQuestions: 10,
  buildMonthly: 249,
  buildQuestions: 25,
  /** Planned only (SOP status c). Not shown on the site. */
  buildPiecesPerMonth: 4,
  buildLocations: 2,
  managedMonthly: 790,
  managedFoundingMonthly: 590,
  managedFoundingClients: 3,
  managedFoundingMonths: 3,
  /** Planned only (SOP status c). Not shown on the site. */
  managedPiecesPerMonth: 8,
  managedClientCap: 8,
  auditCreditDays: 30,
} as const;

export const OFFERS: Offer[] = [
  {
    id: "mini",
    name: "Free AI Visibility Check",
    price: 0,
    billing: "free",
    outcome: `See how ${formatEngineList()} answer questions about your trade and suburb.`,
    desc: "We put customer-style questions for your trade and suburb to AI assistants and record who they name.",
    includes: [
      "Customer-style questions for your trade and suburb",
      "Whether you were named, and who was named instead",
      "A snapshot of public business-profile and website information",
      "Fixes we would look at first, with no fixed count",
    ],
    // No public turnaround until the owner has timed real checks.
    turnaround: "No turnaround is promised.",
    guarantee: "Free. No obligation, and a call is optional.",
    priceNote: "Free",
  },
  {
    id: "audit",
    name: "Full AI Visibility Audit",
    price: 149,
    billing: "one_off",
    outcome: "The full picture of how AI search sees your business, and a ranked plan to fix it.",
    desc: "Twenty-plus customer questions across the AI assistants we have configured, run more than once, plus a technical and reputation review against your local competitors.",
    includes: [
      `20+ customer questions across ${formatEngineList()}`,
      "Your AEO score and share of AI answers: the baseline we measure against",
      "Competitor leaderboard: who AI recommends in your suburb, and why",
      "The websites AI cites when it answers, and whether you're on them",
      "Website, schema, crawler-access and Google Business Profile checks",
      "A prioritised 30/60/90-day fix plan you can hand to anyone",
    ],
    // Owner decision: a delivery promise is drafted but NOT published until audits are timed and a lawyer has reviewed it.
    turnaround: "The report is sent by email. No turnaround is promised.",
    // TO CONFIRM by owner and lawyer
    guarantee: "A written report of how the assistants currently describe your business.",
    // TO CONFIRM by owner and lawyer
    priceNote: "One-off",
    stripePriceIdEnv: "STRIPE_PRICE_ID_AUDIT",
  },
];

/**
 * Public FAQ. The first VISIBLE_FAQ_COUNT answers are the ones marked up as
 * FAQPage. The rest stay in the HTML behind "Show more" and are not in JSON-LD.
 * No assistant is named.
 */
export const VISIBLE_FAQ_COUNT = 5;

export const FAQS: Faq[] = [
  { q: "What is AEO?", a: "Answer engine optimisation is the name for work on the public information assistants may use when someone asks who to call. We do not promise that an assistant will name your business. This form does not produce that work." },
  { q: "How do you check it?", a: "The form stores a request. It does not query an assistant by itself, and it does not produce a result. A finished check, if one is later prepared, is meant to cover 5 customer-style questions for one trade and suburb, on up to 3 engines, each question asked once. There is no promised turnaround." },
  { q: "Do I need to give you any logins?", a: "No. The form asks for your business name, trade, suburb and email (website and mobile if you have them) and a few quick questions about your business. It does not ask for a password." },
  { q: "Who does the work?", a: "The form stores a request. GrowVera is supervised by its founder. A finished check or audit follows a defined method, and this form does not produce one. We do not promise that an assistant will name your business." },
  { q: "Does sending the form produce a result?", a: "No. Sending the form stores a request in our records. It does not ask an assistant, and it does not produce a check, an audit or a monthly report. There is no promised turnaround." },
  { q: "Do you build links?", a: "No. We do not swap links or pay for links." },
  { q: "Can I cancel?", a: "No paid plan is sold on this website, so there is nothing to cancel here. A plan agreed in writing has no lock-in and no exit fee. End it by email at help@growvera.com.au." },
  { q: "Do you charge GST?", a: "GrowVera is not registered for GST, so no GST is added. The price shown is the total price." },
  { q: "Do you write articles or posts for me?", a: "No. This website does not draft or publish articles, profile posts or photos for a business." },
];

export function visibleFaqs(faqs: readonly Faq[] = FAQS): Faq[] {
  return faqs.slice(0, VISIBLE_FAQ_COUNT);
}

/** FAQPage for the visible questions only. No rating and no review. */
export function faqStructuredData(faqs: readonly Faq[] = visibleFaqs()) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/**
 * Whether the A$149 Full Audit is on sale. Only the exact strings "1" or
 * "true" turn it on; anything else, including unset, is off. Off means: no
 * button or price on the site, no paid offer in JSON-LD, no upsell in reports,
 * emails or outreach, /buy/audit redirects to /audit and /api/checkout
 * returns 503. Server-only: client components receive it as a prop.
 */
export function paidAuditEnabled(raw: string | undefined = process.env.PAID_AUDIT_ENABLED): boolean {
  return raw === "1" || raw === "true";
}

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
