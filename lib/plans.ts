/**
 * Public wording for the price ladder (owner decision 18 Nov 2026):
 * Free AI Check A$0 · Full AI Visibility Audit A$537 one-off · Managed, "Contact us"
 * (no public price; quoted in a written proposal).
 *
 * Amounts come from lib/tiers.ts. Nothing here is sold: there is no checkout id
 * and no Stripe price. The paid audit is sold only through the existing /audit
 * button, and only while PAID_AUDIT_ENABLED is on. Managed has no public price
 * and no approved written scope, so this file lists no Managed deliverable.
 */
import { SITE, SITE_URL } from "./site";
import { PLAN_AMOUNTS, formatAud, getOffer, paidAuditEnabled, type Faq } from "./tiers";
import { freeCheckLive } from "./freeCheck";

const live = freeCheckLive();

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing";
export const PRICING_DESCRIPTION =
  "Prices for a free AI check, a one-off Full AI Visibility Audit and Managed work quoted in writing, for Australian local service businesses.";

export const GST_LINE = "GrowVera is not registered for GST, so no GST is added. The price shown is the total price.";
export const ACL_LINE = "ACL rights apply";
export const NO_OUTCOME_LINE = "We do not guarantee that an assistant will name your business.";

export type PlanId = "free" | "audit" | "managed";
export type PlanCta = "free-check" | "audit" | "book" | "contact";
export type PlanPrice = { kind: "free" } | { kind: "one_off"; amount: number } | { kind: "custom" };

export interface PublicPlan {
  id: PlanId;
  name: string;
  price: PlanPrice;
  /** One line: who the plan is for. */
  who: string;
  /** One line for the home strip. */
  summary: string;
  /** "What you get": true today, no conditional hedging. */
  includes: readonly string[];
  /** "How it works": how the plan is bought or arranged. */
  how: readonly string[];
  cta: PlanCta;
}

const audit = getOffer("audit")!;

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: "Free AI Check",
    price: { kind: "free" },
    who: "For any owner who wants to ask for a first look.",
    summary: live
      ? "Send your trade and suburb. We email you a link to a short report from 5 questions. No set turnaround."
      : "Send your trade and suburb. We follow up by email. No set turnaround.",
    includes: live
      ? ["5 customer-style questions for your trade and suburb, asked once each", "Whether you were named, who was named instead, and fixes to look at first"]
      : ["Sending the form records your request", "GrowVera follows up by email"],
    how: ["Send your trade and suburb", "No logins", "No set turnaround"],
    cta: "free-check",
  },
  {
    id: "audit",
    name: audit.name,
    price: { kind: "one_off", amount: audit.price },
    who: "For an owner who wants to see the answers for their own business.",
    summary: "10 customer-style questions, asked by hand in 3 AI assistants, 3 times each.",
    includes: [
      "Whether you were named, and who was named instead",
      "What the answers get wrong about your business",
      "Which sources the answers cite",
      "A ranked list of fixes",
    ],
    how: [
      "10 customer-style questions about your services and suburb: 4 discovery, 2 comparison, 2 trust, 2 logistics",
      "Each question asked by hand in 3 AI assistants, 3 times each: 90 recorded answers",
      "Results presented on a short video call",
    ],
    cta: "audit",
  },
  {
    id: "managed",
    name: "Managed",
    price: { kind: "custom" },
    who: "For owners who have had an audit results call.",
    summary: "By application after an audit results call. Scope and price agreed in writing.",
    includes: [
      "Work scoped in writing for your business after your audit results call",
      // Terms clause 3: nothing is published or sent without the client's written approval of the exact wording.
      "Nothing published for your business until you approve the exact wording in writing",
    ],
    how: [
      "By application after an audit results call",
      "Scope and price agreed in writing before any work starts",
      `If you paid for the Full Audit and join within ${PLAN_AMOUNTS.auditCreditDays} days, the ${formatAud(audit.price)} comes off your first Managed month`,
    ],
    cta: "contact",
  },
];

/** "A$0", "A$537" or "Contact us". */
export function planPriceLabel(plan: PublicPlan): string {
  if (plan.price.kind === "custom") return "Contact us";
  if (plan.price.kind === "free") return formatAud(0);
  return formatAud(plan.price.amount);
}

/** The small word next to the big price: "Free", "one-off" or "by application". */
export function planPriceNote(plan: PublicPlan): string {
  if (plan.price.kind === "custom") return "by application";
  if (plan.price.kind === "free") return "Free";
  return "one-off";
}

/** "A$0", "A$537 one-off", "Contact us": the price in one label, for tables and strips. */
export function planPriceLong(plan: PublicPlan): string {
  return plan.price.kind === "one_off" ? `${planPriceLabel(plan)} one-off` : planPriceLabel(plan);
}

/**
 * Free check → the form. Managed → "Contact us", the booking link. The audit → the booking
 * link while the paid audit is off, or the existing paid button at /audit#check
 * while it is on. Never a checkout control on its own.
 */
export function planCta(plan: PublicPlan, paidAudit: boolean = paidAuditEnabled()): { href: string; label: string; external: boolean } {
  const book = { href: SITE.bookPath, label: `Ask ${SITE.founderFirstName} about the audit`, external: false };
  if (plan.cta === "book") return book;
  if (plan.cta === "contact") return { href: SITE.bookPath, label: "Apply for Managed", external: false };
  if (plan.cta === "audit") return paidAudit ? { href: "/audit#check", label: `Get the Full Audit · ${planPriceLabel(plan)}`, external: false } : book;
  return { href: "/audit#check", label: "Start with the free request", external: false };
}

export function fullAuditPrice(): string {
  return formatAud(audit.price);
}

/** What /audit may say about the one-off audit. It is not a buy button. */
export function fullAuditSummary(paidAudit: boolean = paidAuditEnabled()): string {
  const price = fullAuditPrice();
  return [
    `The ${audit.name} is ${price}, one-off.`,
    paidAudit ? "It is paid at Stripe Checkout from the button on this page." : `It is not on sale from this website. Talk to ${SITE.founderFirstName} to ask about it.`,
    "It covers 10 customer-style questions about your services and suburb, each asked by hand in 3 AI assistants, 3 times each, and the results are presented on a short video call.",
    `If you paid for the Full Audit and join Managed within ${PLAN_AMOUNTS.auditCreditDays} days, the ${price} comes off your first Managed month.`,
  ].join(" ");
}

/** One line on the Managed price, for /audit and the home strip. */
export const MANAGED_PRICE_LINE = "Managed has no public price: contact us. It is by application after an audit results call, and scope and price are agreed in writing before any work starts.";

/** What we do not promise. Rendered as one /pricing FAQ answer. */
export const BILLING_NOTES: readonly string[] = [
  NO_OUTCOME_LINE,
  freeCheckLive() ? "A free check is a short report from one run, not the full audit." : "A free check request is not a finished report.",
  "No turnaround is promised for the free check or the audit.",
  "Australian Consumer Law rights apply.",
];

export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "Which should I start with?",
    a: `If you want a first look, send the Free AI Check request. If you want the answers for your own business, start with the ${audit.name}. Managed is only offered after an audit results call.`,
  },
  {
    q: "Why is there no Managed price on the site?",
    a: "There is no set Managed package. Managed is by application after an audit results call, and the scope and price are agreed in writing before any work starts.",
  },
  {
    q: "Is the audit cost credited if I join Managed?",
    a: `Yes. If you paid for the ${audit.name} and join Managed within ${PLAN_AMOUNTS.auditCreditDays} days, the ${fullAuditPrice()} comes off your first Managed month.`,
  },
  { q: "Do you charge GST?", a: GST_LINE },
  { q: "What don't you promise?", a: BILLING_NOTES.join(" ") },
];

export function publicLadderText(paidAudit: boolean = paidAuditEnabled()): string {
  const plans = PUBLIC_PLANS.map((plan) =>
    [plan.name, planPriceLong(plan), planPriceNote(plan), plan.who, plan.summary, ...plan.includes, ...plan.how, planCta(plan, paidAudit).label].join("\n"),
  );
  const faqs = PRICING_FAQS.map((item) => `${item.q}\n${item.a}`);
  return [PRICING_DESCRIPTION, GST_LINE, fullAuditSummary(paidAudit), MANAGED_PRICE_LINE, ...plans, ...faqs].join("\n");
}

/** A page description only. No Offer, price, review or rating. */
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
