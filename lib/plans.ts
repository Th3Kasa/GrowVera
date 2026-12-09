/**
 * Public wording for the price ladder (owner decision 9 Dec 2026):
 * Enquiry & Visibility Scorecard A$0 · 7-Day Overhaul A$990 one-off ·
 * Capture & Rank A$1,350 a month · Full Pipeline A$2,450 a month.
 *
 * Amounts come from lib/tiers.ts PLAN_AMOUNTS. Nothing here is sold from the
 * website: there is no checkout id and no Stripe price. Paid plans are bought
 * after a call, from a payment link sent with a written scope
 * (docs/retainer-scope-template.md). The 16 Nov rule still holds: the site
 * claims only what GrowVera delivers today, so paid plans list no monthly
 * deliverable. Their work is set out in the written scope.
 */
import { SITE, SITE_URL } from "./site";
import { PLAN_AMOUNTS, formatAud, type Faq } from "./tiers";
import { freeCheckLive } from "./freeCheck";

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing";
export const PRICING_DESCRIPTION =
  "A free Scorecard, a one-off 7-Day Overhaul and two monthly plans for Australian Solar & Battery and HVAC installers.";

export const GST_LINE = "Prices are in Australian dollars with no GST added. The price shown is the total price.";
export const ACL_LINE = "ACL rights apply";
export const NO_OUTCOME_LINE = "We do not guarantee more enquiries, more installs or a place in any search or AI answer.";
export const SCOPE_LINE = "Scope agreed in writing before any work starts";
// Terms clause 3: nothing is published or sent without the client's written approval of the exact wording.
export const APPROVAL_LINE = "Nothing published for your business until you approve the exact wording in writing";

export type PlanId = "free" | "overhaul" | "capture" | "pipeline";
export type PlanCta = "free-check" | "book";
export type PlanPrice = { kind: "free" } | { kind: "one_off"; amount: number } | { kind: "monthly"; amount: number; minMonths: number };

export interface PublicPlan {
  id: PlanId;
  name: string;
  price: PlanPrice;
  /** One line: who the plan is for. */
  who: string;
  /** One line for the home strip. */
  summary: string;
  /** The four listed deliverables (owner decision 9 Dec 2026, rev 4). Empty for the free Scorecard. */
  deliverables: readonly string[];
  /** "What you get": true today, no conditional hedging. */
  includes: readonly string[];
  /** "How it works": how the plan is bought or arranged. */
  how: readonly string[];
  cta: PlanCta;
}

const live = freeCheckLive();
const overhaulPrice = formatAud(PLAN_AMOUNTS.overhaul);
const minMonths = PLAN_AMOUNTS.retainerMinMonths;
const creditDays = PLAN_AMOUNTS.overhaulCreditDays;

export const OVERHAUL_CREDIT_LINE = `If you start a monthly plan within ${creditDays} days of paying for the Overhaul, the ${overhaulPrice} comes off your first month.`;
export const MIN_TERM_LINE = `Monthly plans have a ${minMonths}-month minimum, then run month to month. After the first ${minMonths} months you can end it by email. There is no exit fee.`;

const retainerHow: readonly string[] = [
  `Talk to ${SITE.founderFirstName} about your Scorecard first`,
  "Scope agreed in writing, then paid monthly by card from a payment link we send you",
  `${minMonths}-month minimum, then month to month, with no exit fee`,
];

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: "Enquiry & Visibility Scorecard",
    price: { kind: "free" },
    deliverables: [],
    who: "For any Solar & Battery or HVAC installer who wants a first look.",
    summary: live
      ? "Send your business name and suburb. We email you a link to a short Scorecard. No set turnaround."
      : "Send your business name and suburb. We follow up by email. No set turnaround.",
    includes: live
      ? [
          "Your website's enquiry path: tap-to-call, an enquiry form and a clear way to ask for a quote",
          "Your Google rating and review count next to nearby installers",
          "Whether AI assistants name you for customer-style questions, as a bonus check",
        ]
      : ["Sending the form records your request", "GrowVera follows up by email"],
    how: ["Send your business name and suburb", "No logins", "No set turnaround"],
    cta: "free-check",
  },
  {
    id: "overhaul",
    name: "7-Day Overhaul",
    price: { kind: "one_off", amount: PLAN_AMOUNTS.overhaul },
    deliverables: [
      "Tap-to-call and mobile quote-path fixes",
      "Google Business Profile clean-up",
      "LocalBusiness structured data",
      "Written priority action summary",
    ],
    who: "For installers who want the problems in their Scorecard fixed once, before deciding on a monthly plan.",
    summary: `One-off work on the problems your Scorecard found. The work list is agreed in writing before you pay. ${OVERHAUL_CREDIT_LINE}`,
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: [
      `Talk to ${SITE.founderFirstName} about your Scorecard first`,
      "Work list and start date agreed in writing, then paid by card from a payment link we send you",
      OVERHAUL_CREDIT_LINE,
    ],
    cta: "book",
  },
  {
    id: "capture",
    name: "Capture & Rank",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.capture, minMonths },
    deliverables: [
      "Enquiry and quote follow-up improvements",
      "Ongoing Google review request system",
      "Google Business Profile updates",
      "Monthly search and AI visibility tracking",
    ],
    who: "For installers who already buy leads and want more of the quotes they send followed up, and a stronger Google profile.",
    summary: "Monthly work on how web enquiries and sent quotes are followed up, and on your Google profile and reviews. What we do each month is set out in a written scope before you pay.",
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "pipeline",
    name: "Full Pipeline",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.pipeline, minMonths },
    deliverables: [
      "Everything in Capture & Rank",
      "Enquiry coverage across lead sources",
      "Stalled-quote follow-up",
      "Multi-crew and multi-suburb coverage",
    ],
    who: "For installers with several crews and more than one lead source.",
    summary: "A wider scope than Capture & Rank: more enquiry channels, and older quotes that never went ahead. What we do each month is set out in a written scope before you pay.",
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: retainerHow,
    cta: "book",
  },
];

export function getPlan(id: PlanId): PublicPlan {
  return PUBLIC_PLANS.find((p) => p.id === id)!;
}

/** The three paid plans, in ladder order: 7-Day Overhaul, Capture & Rank, Full Pipeline. */
export const PAID_PLANS: readonly PublicPlan[] = PUBLIC_PLANS.filter((p) => p.price.kind !== "free");

/** The big number: "A$0", "A$990", "A$1,350". */
export function planPriceLabel(plan: PublicPlan): string {
  if (plan.price.kind === "free") return formatAud(0);
  return formatAud(plan.price.amount);
}

/** The small words next to the big number. */
export function planPriceNote(plan: PublicPlan): string {
  if (plan.price.kind === "free") return "Free";
  if (plan.price.kind === "one_off") return "one-off";
  return `a month · ${plan.price.minMonths}-month minimum`;
}

/** "A$0", "A$990 one-off", "A$1,350 a month": the price in one label, for tables and strips. */
export function planPriceLong(plan: PublicPlan): string {
  if (plan.price.kind === "one_off") return `${planPriceLabel(plan)} one-off`;
  if (plan.price.kind === "monthly") return `${planPriceLabel(plan)} a month`;
  return planPriceLabel(plan);
}

/** Scorecard → the form. Paid plans → the on-site booking page. Never a checkout control. */
export function planCta(plan: PublicPlan): { href: string; label: string; external: boolean } {
  if (plan.cta === "book") return { href: SITE.bookPath, label: `Talk to ${SITE.founderFirstName}`, external: false };
  return { href: "/audit#check", label: "Get my free Scorecard", external: false };
}

/** What /audit says about the paid plans. Not a buy button. */
export function ladderSummary(): string {
  const [, overhaul, capture, pipeline] = PUBLIC_PLANS;
  return [
    `After your Scorecard, the ${overhaul.name} is ${planPriceLong(overhaul)}: one-off work on the problems it found, with the work list agreed in writing first. ${OVERHAUL_CREDIT_LINE}`,
    `${capture.name} is ${planPriceLong(capture)} and ${pipeline.name} is ${planPriceLong(pipeline)}. ${MIN_TERM_LINE}`,
    `None of these is sold from this website. Talk to ${SITE.founderFirstName} first; the scope is agreed in writing before you pay.`,
  ].join(" ");
}

/** What we do not promise. Rendered as one /pricing FAQ answer. */
export const BILLING_NOTES: readonly string[] = [
  NO_OUTCOME_LINE,
  freeCheckLive() ? "The Scorecard is a short report from one run. It does not measure how fast you reply to enquiries; we ask you about that on the call." : "A Scorecard request is not a finished report.",
  "No turnaround is promised for the Scorecard.",
  "Australian Consumer Law rights apply.",
];

export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "Where should I start?",
    a: `With the free Scorecard. If it finds problems you want fixed once, the ${getPlan("overhaul").name} covers them. The monthly plans are for ongoing work, and every paid plan starts with a call and a written scope.`,
  },
  {
    q: "Why don't the monthly plans list what's included?",
    a: "Because the work depends on your lead sources, your website and your Google profile. We set out exactly what we will do each month in a written scope, and you see it before you pay.",
  },
  {
    q: "Is there a minimum term?",
    a: MIN_TERM_LINE,
  },
  {
    q: "Is the Overhaul credited if I continue?",
    a: `Yes. ${OVERHAUL_CREDIT_LINE}`,
  },
  { q: "What don't you promise?", a: BILLING_NOTES.join(" ") },
];

export function publicLadderText(): string {
  const plans = PUBLIC_PLANS.map((plan) =>
    [plan.name, planPriceLong(plan), planPriceNote(plan), plan.who, plan.summary, ...plan.includes, ...plan.how, planCta(plan).label].join("\n"),
  );
  const faqs = PRICING_FAQS.map((item) => `${item.q}\n${item.a}`);
  return [PRICING_DESCRIPTION, GST_LINE, ladderSummary(), MIN_TERM_LINE, ...plans, ...faqs].join("\n");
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
