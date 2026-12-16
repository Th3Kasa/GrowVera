/**
 * GrowVera offers: the free Enquiry & Visibility Scorecard (offer "mini") and the
 * legacy one-off audit (offer "audit", off the public site since 9 Dec 2026),
 * for Australian Solar & Battery and HVAC installers.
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
import { freeCheckLive, SCORECARD_NAME } from "./freeCheck";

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
 * The public price ladder, in AUD. Display only: none of these is a checkout
 * offer. Owner decision 9 Dec 2026, names 12 Dec 2026 (docs/deliverable-check.md): Scorecard A$0,
 * Stop the Leaks A$990 one-off, Local Growth A$1,350 a month, Full Pipeline
 * A$2,450 a month. Paid plans are bought after a call, by a Stripe Payment Link
 * sent with the written scope (docs/retainer-scope-template.md).
 */
export const PLAN_AMOUNTS = {
  overhaul: 990,
  capture: 1350,
  pipeline: 2450,
  /** The Enquiry Fix price comes off the first monthly invoice if a monthly plan starts within this many days. */
  overhaulCreditDays: 14,
  /** Minimum term for Local Growth, then month to month (owner decision D1, 15 Dec 2026). */
  retainerMinMonths: 3,
  /** Full Pipeline and Custom: no minimum term, month to month from the first payment (owner decision D1, 15 Dec 2026). */
  pipelineMinMonths: 0,
} as const;

export const OFFERS: Offer[] = [
  {
    id: "mini",
    name: SCORECARD_NAME,
    price: 0,
    billing: "free",
    outcome: "See what a homeowner sees when they look you up: your website's enquiry path, your Google reviews next to nearby installers, and AI answers.",
    desc: `We check your website's enquiry and quote path, set your Google reviews next to nearby installers and, as a bonus, ask ${formatEngineList()} questions a homeowner would ask for your trade and suburb.`,
    includes: [
      "Your website's enquiry path: tap-to-call, an enquiry form and a clear way to ask for a quote",
      "Your Google rating and review count next to nearby installers",
      "Whether AI assistants name you, and who they name instead (bonus)",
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
    price: 537,
    billing: "one_off",
    outcome: "Whether AI assistants name your business for 10 questions a homeowner would ask, who they name instead, and a ranked list of fixes.",
    desc: "10 questions a homeowner would ask about your services and suburb, each asked by hand in 3 AI assistants, 3 times each: 90 recorded answers, presented on a short video call.",
    includes: [
      "10 questions a homeowner would ask about your services and suburb: 4 discovery, 2 comparison, 2 trust, 2 logistics",
      "Each question asked by hand in 3 AI assistants, 3 times each: 90 recorded answers",
      "Whether you were named, and who was named instead",
      "What the answers get wrong about your business",
      "Which sources the answers cite",
      "A ranked list of fixes",
      "Results presented on a short video call",
    ],
    // Owner decision: no delivery promise is published until audits are timed and a lawyer has reviewed it.
    turnaround: "No turnaround is promised.",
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
  freeCheckLive()
    ? { q: "What's in the free Scorecard?", a: "Three checks, in this order. Your website's enquiry path: a tap-to-call link, an enquiry form, a clear way to ask for a quote, and business details in structured data. Your Google rating and review count next to up to 3 nearby installers. And, as a bonus, whether AI assistants name you for 5 questions a homeowner would ask. It is not instant: it runs after you send the form, then Basem sends you a link by email." }
    : { q: "When do I get my Scorecard?", a: "It is not instant. Basem checks it by hand and emails it to you." },
  { q: "Does the Scorecard check how fast I reply to leads?", a: "No. We don't send fake enquiries to time you. On the call we ask where your leads come from and how quotes are followed up today." },
  { q: "Can you promise more installs?", a: "No. Nobody can honestly promise that. The Scorecard shows what a homeowner sees today and what to fix first. Paid work is set out in a written scope before you pay." },
  { q: "Do I need to give you any logins?", a: "No. The form asks for your business name, trade, suburb and email (website and mobile if you have them) and, if you choose, five quick multiple-choice questions about your business. It does not ask for a password." },
  { q: "Who does the work?", a: "Basem, GrowVera's founder. Nothing is published for your business without your written approval of the exact wording." },
  { q: "Is there a lock-in?", a: `Local Growth has a ${PLAN_AMOUNTS.retainerMinMonths}-month minimum, then runs month to month. Full Pipeline is month to month from the start. There is no exit fee. The Scorecard is free and the Enquiry Fix is one-off.` },
  { q: "Do you buy or sell leads?", a: "No. We work on what happens to the leads you already get: your website, your Google profile and, under a monthly plan, how enquiries and quotes are followed up." },
  { q: "Do you write fake reviews or buy links?", a: "No. We do not write, buy or reward reviews, and we do not swap or pay for links." },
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
 * Whether the A$537 Full Audit is on sale. Only the exact strings "1" or
 * "true" turn it on; anything else, including unset, is off. Off means: no
 * button or price on the site, no paid offer in JSON-LD, no upsell in reports,
 * emails or outreach, /buy/audit redirects to /audit and /api/checkout
 * returns 503. Server-only: client components receive it as a prop.
 */
export function paidAuditEnabled(raw: string | undefined = process.env.PAID_AUDIT_ENABLED): boolean {
  return raw === "1" || raw === "true";
}

/**
 * Founding price for the first 3-5 clients, in return for before-and-after numbers and a
 * named testimonial. Applied on the written scope and payment link, never shown on a public page.
 */
export const FOUNDING_OFFER = { overhaulAmount: 495, maxClients: 5 } as const;

/** Owner switch, off by default: Basem sets it to true while founding places are open. A code constant, not an env var, so it never reaches a page by accident. */
export const FOUNDING_OFFER_OPEN = false;

/** Whether the founding price may be offered on a written scope. Never rendered on a public page. */
export function foundingOfferEnabled(open: boolean = FOUNDING_OFFER_OPEN): boolean {
  return open === true;
}

export function getOffer(id: string): Offer | undefined {
  return OFFERS.find((o) => o.id === id);
}

/** Unambiguous AUD label. en-AU currency formatting often emits "$537", so the site says "A$537". */
export function formatAud(amount: number): string {
  const formatted = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(amount);
  return formatted.includes("A$") ? formatted : formatted.replace("$", "A$");
}

/** AUD label without the "A$" token, for the homepage meta description the SEO check constrains. */
export function formatAudWords(amount: number): string {
  const amountLabel = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 0 }).format(amount);
  return `$${amountLabel} AUD`;
}
