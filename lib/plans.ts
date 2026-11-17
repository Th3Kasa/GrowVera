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

/** Measurement shape from the draft SOPs. Conditional on the page: nothing here is running today. */
const FREE_QUESTIONS = 5;
const FREE_ENGINES = 3;
const AUDIT_QUESTIONS = 20;
const AUDIT_RUNS = 2;
const AUDIT_ENGINES = 3;
const MONITOR_ENGINES = 2;
const WIDER_ENGINES = 3;

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: "Free AI Check",
    amount: 0,
    cadence: null,
    priceNote: null,
    who: "Anyone",
    summary: "A request only. The form does not query an assistant.",
    includes: [
      `A finished check, if one is later prepared, is meant to cover ${FREE_QUESTIONS} customer-style questions for one trade and suburb, on up to ${FREE_ENGINES} engines, each question asked once.`,
      "It is meant to record whether you were named, and who was named instead.",
      "It is meant to note whether the public site could be fetched, and whether a sitemap and structured data were observed.",
      "It is meant to list fixes to look at first, with no fixed count.",
    ],
    limits: "One request per business. Another run, if one is made, is at our discretion. Sending the form records a request. It does not query an assistant by itself, and there is no promised turnaround.",
    cta: "free-check",
  },
  {
    id: "monitor",
    name: "Monitor",
    amount: PLAN_AMOUNTS.monitorMonthly,
    cadence: "month",
    priceNote: null,
    who: "DIY owners, marketing-aware SMEs, web designers",
    summary: `${PLAN_AMOUNTS.monitorQuestions} questions on up to ${MONITOR_ENGINES} engines, if a report is prepared.`,
    includes: [
      `If a report is prepared, it is meant to cover ${PLAN_AMOUNTS.monitorQuestions} questions on up to ${MONITOR_ENGINES} engines.`,
      "A monthly report is meant to record who was named, and who was named instead. It does not treat a difference as a proven change.",
      "A finished report is meant to include a ranked list of fixes to look at.",
      "If a full audit has been prepared, it is meant to be the opening baseline.",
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
    who: "A wider question set than Monitor.",
    summary: `${PLAN_AMOUNTS.buildQuestions} questions on up to ${WIDER_ENGINES} engines, if a report is prepared.`,
    includes: [
      `If a report is prepared, it is meant to cover ${PLAN_AMOUNTS.buildQuestions} questions on up to ${WIDER_ENGINES} engines.`,
      "The report is meant to record the same kind of naming notes as Monitor.",
    ],
    limits: `1 business, up to ${PLAN_AMOUNTS.buildLocations} locations.`,
    cta: "book",
  },
  {
    id: "managed",
    name: "Managed",
    amount: PLAN_AMOUNTS.managedMonthly,
    cadence: "month",
    priceNote: managedFoundingLabel(),
    who: "The wider measurement, including a second pass of the audit questions.",
    summary: `${PLAN_AMOUNTS.buildQuestions} questions on up to ${WIDER_ENGINES} engines, plus a second pass of the ${AUDIT_QUESTIONS} audit questions, if a report is prepared.`,
    includes: [
      `If a report is prepared, it is meant to cover ${PLAN_AMOUNTS.buildQuestions} questions on up to ${WIDER_ENGINES} engines.`,
      `It is also meant to include a second pass of the ${AUDIT_QUESTIONS} audit questions, ${AUDIT_RUNS} runs of each.`,
      "The report is meant to record the same kind of naming notes as Monitor.",
    ],
    limits: "By application after a call.",
    cta: "book",
  },
];

export function planCta(plan: PublicPlan): { href: string; label: string; external: boolean } {
  if (plan.cta === "book") {
    return { href: SITE.bookingUrl, label: `Book a call with ${SITE.founderFirstName}`, external: true };
  }
  return { href: "/audit#check", label: "Run my free check", external: false };
}

export function fullAuditPrice(): string {
  return formatAud(getOffer("audit")!.price);
}

/** What the page may say about the one-off audit. It is not a buy button. */
export function fullAuditSummary(): string {
  const price = fullAuditPrice();
  return [
    `The Full Audit is ${price}, one-off. It is not on sale from this website.`,
    `A finished audit, if one is prepared, is meant to cover ${AUDIT_QUESTIONS} questions on up to ${AUDIT_ENGINES} engines, with ${AUDIT_RUNS} runs of each question on each engine.`,
    `The first ${FOUNDING_FREE_AUDITS} audits are free.`,
    "If a plan is later agreed, that audit is meant to be its opening baseline, so it is not charged again.",
    `If an audit is later bought and a subscription starts within ${PLAN_AMOUNTS.auditCreditDays} days, ${price} comes off the first month.`,
  ].join(" ");
}

export const BILLING_NOTES: readonly string[] = [
  "There is no timed trial. The form is the way to start.",
  `Month to month. You can cancel by email at ${SITE.email}. There is no lock-in and no exit fee.`,
  "The lists below say what a finished report is meant to cover. They are not a statement that a report has been produced.",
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
