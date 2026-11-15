/**
 * Public wording for the 13 Nov 2026 proposal ladder.
 * Prices come from lib/tiers.ts. Nothing here is sold: there is no checkout
 * id, no Stripe price, and no yearly amount (yearly is Phase B and is omitted).
 */
import { SITE, SITE_URL } from "./site";
import { FOUNDING_FREE_AUDITS, PLAN_AMOUNTS, formatAud, getOffer } from "./tiers";

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing";
export const PRICING_DESCRIPTION =
  "Plan prices for Australian local service businesses: free AI check, Monitor, Build, Managed, and the one-off Full Audit.";

export const GST_LINE = "GrowVera is not registered for GST, so no GST is added. The price shown is the total price.";
export const ACL_LINE = "ACL rights apply";
export const NO_OUTCOME_LINE = "We do not guarantee that an assistant will name your business.";

export type PlanId = "free" | "monitor" | "build" | "managed";
export type PlanCta = "free-check" | "book";

export interface PublicPlan {
  id: PlanId;
  name: string;
  amount: number;
  cadence: "month" | null;
  priceNote: string | null;
  who: string;
  /** One quoted line for the home strip. */
  summary: string;
  includes: readonly string[];
  limits: string;
  cta: PlanCta;
}

export function perMonth(amount: number): string {
  return `${formatAud(amount)} a month`;
}

export function planPriceLabel(plan: PublicPlan): string {
  return plan.cadence === "month" ? perMonth(plan.amount) : formatAud(plan.amount);
}

export function managedFoundingLabel(): string {
  return `Founding price ${formatAud(PLAN_AMOUNTS.managedFoundingMonthly)} a month for the first ${PLAN_AMOUNTS.managedFoundingClients} clients, for their first ${PLAN_AMOUNTS.managedFoundingMonths} months.`;
}

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: "Free AI Check",
    amount: 0,
    cadence: null,
    priceNote: null,
    who: "Anyone",
    summary: "Customer-style questions for one trade and suburb",
    includes: [
      "Customer-style questions for one trade and suburb",
      "Who was named",
      "A snapshot of public profile and site information",
      "First fixes to look at",
    ],
    limits: "One per business. A re-run is on request, at our discretion. Sending the form records a request. It is not a finished report, and there is no promised turnaround.",
    cta: "free-check",
  },
  {
    id: "monitor",
    name: "Monitor",
    amount: PLAN_AMOUNTS.monitorMonthly,
    cadence: "month",
    priceNote: null,
    who: "DIY owners, marketing-aware SMEs, web designers",
    summary: `${PLAN_AMOUNTS.monitorQuestions} local questions tracked weekly on approved engines`,
    includes: [
      `${PLAN_AMOUNTS.monitorQuestions} local questions tracked weekly on approved engines`,
      'A monthly "what changed" report',
      "An AI-readiness scan each month",
      "A ranked fix list with instructions",
      "The full audit as the opening baseline",
    ],
    limits: "1 business, 1 location, 1 website.",
    cta: "free-check",
  },
  {
    id: "build",
    name: "Build",
    amount: PLAN_AMOUNTS.buildMonthly,
    cadence: "month",
    priceNote: null,
    who: "Owners who want the work drafted and published",
    summary: `${PLAN_AMOUNTS.buildPiecesPerMonth} pieces a month drafted from your confirmed facts, approved by you`,
    includes: [
      "Everything in Monitor",
      `${PLAN_AMOUNTS.buildQuestions} questions`,
      "Scan weekly",
      "A monthly content plan",
      `${PLAN_AMOUNTS.buildPiecesPerMonth} pieces a month drafted from your confirmed facts, approved by you, published to WordPress or delivered ready to paste`,
      "A monthly Google Business Profile post and Q&A pack",
      "Schema snippets",
      "Email support",
    ],
    limits: `1 business, up to ${PLAN_AMOUNTS.buildLocations} locations. ${PLAN_AMOUNTS.buildPiecesPerMonth} pieces a month. Unused pieces do not roll over.`,
    cta: "book",
  },
  {
    id: "managed",
    name: "Managed",
    amount: PLAN_AMOUNTS.managedMonthly,
    cadence: "month",
    priceNote: managedFoundingLabel(),
    who: "Owners who want it handled",
    summary: "We implement the fixes where you give access",
    includes: [
      "Everything in Build",
      `${PLAN_AMOUNTS.managedPiecesPerMonth} pieces a month`,
      "We implement the fixes where you give access (profile, schema, pages, listings)",
      "Listings clean-up",
      `A monthly call with ${SITE.founderFirstName}`,
      "A quarterly review",
    ],
    limits: `By application after a call. Capped at about ${PLAN_AMOUNTS.managedClientCap} clients while ${SITE.founderFirstName} delivers alone.`,
    cta: "book",
  },
];

export function planCta(plan: PublicPlan): { href: string; label: string; external: boolean } {
  if (plan.cta === "book") {
    return { href: SITE.bookingUrl, label: `Book a call with ${SITE.founderFirstName}`, external: true };
  }
  return { href: "/audit#check", label: "Free AI Check", external: false };
}

export function fullAuditPrice(): string {
  return formatAud(getOffer("audit")!.price);
}

/** What the page may say about the one-off audit. It is not a buy button. */
export function fullAuditSummary(): string {
  const price = fullAuditPrice();
  return [
    `The Full Audit is ${price}, one-off, for someone who will not subscribe.`,
    "It is not on sale from this website.",
    `The first ${FOUNDING_FREE_AUDITS} audits are free.`,
    "It is the opening baseline inside Monitor, Build and Managed, so a subscriber does not pay for it separately.",
    `If the audit is bought and a subscription starts within ${PLAN_AMOUNTS.auditCreditDays} days, ${price} comes off the first month.`,
  ].join(" ");
}

export const BILLING_NOTES: readonly string[] = [
  "There is no timed trial. The free AI check is the way to start.",
  `Month to month. Cancel any time by email at ${SITE.email}. Access runs to the end of the paid period. No lock-in and no exit fee.`,
  "Each plan lists what is delivered each month. If something listed is not delivered, we make it good or credit that month.",
  `${NO_OUTCOME_LINE} A request is not a finished report, and there is no promised turnaround.`,
  GST_LINE,
  "Australian Consumer Law rights apply.",
];

export function publicLadderText(): string {
  const plans = PUBLIC_PLANS.map((plan) =>
    [plan.name, planPriceLabel(plan), plan.priceNote ?? "", plan.who, plan.summary, ...plan.includes, plan.limits, planCta(plan).label].join("\n"),
  );
  return [PRICING_DESCRIPTION, GST_LINE, fullAuditSummary(), ...BILLING_NOTES, ...plans].join("\n");
}

/** A page description only. No Offer, review or rating: the plans are not on sale. */
export function pricingStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}${PRICING_PATH}#webpage`,
    name: PRICING_TITLE,
    url: `${SITE_URL}${PRICING_PATH}`,
    description: PRICING_DESCRIPTION,
    inLanguage: "en-AU",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}
