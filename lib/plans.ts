/**
 * Public wording for the price ladder (owner decision 19 Nov 2026):
 * Free AI Check A$0 · Top 3 Work, nothing upfront, a price set in writing for
 * each business and paid only once a dated screenshot shows the business in
 * the top 3 (lib/topThree.ts).
 *
 * The A$537 Full Audit and "Managed" are retired from public pages. Nothing
 * here is sold: there is no checkout id and no Stripe price.
 */
import { SITE, SITE_URL } from "./site";
import { type Faq } from "./tiers";
import { freeCheckLive } from "./freeCheck";
import { TOP3_LIMITS, TOP3_NAME, TOP3_NO_RESULT, TOP3_PRICE_LINE, TOP3_STEPS, TOP3_TEST } from "./topThree";

const live = freeCheckLive();

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing";
export const PRICING_DESCRIPTION =
  "A free AI check, then Top 3 Work: nothing upfront, and a price agreed in writing that you pay once AI assistants name you in the top 3.";

export const GST_LINE = "GrowVera is not registered for GST, so no GST is added. The price shown is the total price.";
export const ACL_LINE = "ACL rights apply";
export const NO_OUTCOME_LINE = "We do not guarantee that an assistant will name your business.";

export type PlanId = "free" | "top3";
export type PlanCta = "free-check" | "book";
export type PlanPrice = { kind: "free" } | { kind: "on_result" };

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

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: "Free AI Check",
    price: { kind: "free" },
    who: "For any owner who wants to see where they stand today.",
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
    id: "top3",
    name: TOP3_NAME,
    price: { kind: "on_result" },
    who: "For an owner who wants to be one of the first 3 businesses AI assistants name.",
    summary: "Nothing upfront. You pay the agreed price once a dated screenshot shows you in the top 3.",
    includes: [
      "Work on the public information about your business: your website, listings and profiles",
      "A dated screenshot of the answer that puts you in the top 3",
      "Nothing published for your business until you approve the exact wording in writing",
    ],
    how: TOP3_STEPS,
    cta: "book",
  },
];

/** The big price label. Both plans are A$0 upfront; planPriceNote says what follows. */
export function planPriceLabel(_plan?: PublicPlan): string {
  return "A$0";
}

/** The small words next to the big price. */
export function planPriceNote(plan: PublicPlan): string {
  return plan.price.kind === "free" ? "Free" : "upfront, then an agreed price once you're in the top 3";
}

/** The price in one label, for tables and strips. */
export function planPriceLong(plan: PublicPlan): string {
  return plan.price.kind === "free" ? "A$0" : "A$0 upfront";
}

/** Free check → the form. Top 3 Work → the booking page. Never a checkout control. */
export function planCta(plan: PublicPlan): { href: string; label: string; external: boolean } {
  if (plan.cta === "book") return { href: SITE.bookPath, label: `Talk to ${SITE.founderFirstName} about ${TOP3_NAME}`, external: false };
  return { href: "/audit#check", label: "Start with the free check", external: false };
}

/** What we do not promise. Rendered as one /pricing FAQ answer. */
export const BILLING_NOTES: readonly string[] = [
  NO_OUTCOME_LINE,
  "A screenshot shows one answer at one moment, and the same question can get a different answer later.",
  freeCheckLive() ? "A free check is a short report from one run." : "A free check request is not a finished report.",
  "No turnaround is promised for the free check.",
  "Australian Consumer Law rights apply.",
];

export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "Which should I start with?",
    a: `The ${PUBLIC_PLANS[0].name}. It shows where you stand today. ${TOP3_NAME} is arranged with ${SITE.founderFirstName} after that, in writing.`,
  },
  { q: "What counts as being in the top 3?", a: `${TOP3_TEST} ${TOP3_LIMITS}` },
  { q: "What if you don't get me there?", a: `${TOP3_NO_RESULT} The period is agreed in writing before we start.` },
  {
    q: "Why is there no price on the site?",
    a: `It depends on your trade, your suburb, and how many questions and assistants we agree on. ${TOP3_PRICE_LINE}`,
  },
  { q: "Do you charge GST?", a: GST_LINE },
  { q: "What don't you promise?", a: BILLING_NOTES.join(" ") },
];

export function publicLadderText(): string {
  const plans = PUBLIC_PLANS.map((plan) =>
    [plan.name, planPriceLong(plan), planPriceNote(plan), plan.who, plan.summary, ...plan.includes, ...plan.how, planCta(plan).label].join("\n"),
  );
  const faqs = PRICING_FAQS.map((item) => `${item.q}\n${item.a}`);
  return [PRICING_DESCRIPTION, GST_LINE, TOP3_PRICE_LINE, ...plans, ...faqs].join("\n");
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
