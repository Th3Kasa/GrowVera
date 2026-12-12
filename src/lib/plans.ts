/**
 * Public wording for the price ladder (owner decision 9 Dec 2026, renamed 10 Dec 2026):
 * Enquiry & Visibility Scorecard A$0 · 7-Day Enquiry Fix A$990 one-off ·
 * Local Growth & Reviews A$1,350 a month · Multi-Crew Pipeline A$2,450 a month.
 * Plan ids (overhaul, capture, pipeline) are unchanged: payments and records use them.
 *
 * Amounts come from src/lib/tiers.ts PLAN_AMOUNTS. Nothing here is sold from the
 * website: there is no checkout id and no Stripe price. Paid plans are bought
 * after a call, from a payment link sent with a written scope
 * (docs/retainer-scope-template.md). Each paid plan lists its deliverables
 * (docs/deliverable-check.md); PLAN_MATRIX sets them side by side for /pricing.
 */
import { freeCheckLive } from "./freeCheck";
import { SITE, SITE_URL } from "./site";
import { PLAN_AMOUNTS, formatAud, type Faq } from "./tiers";

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing for Solar & HVAC Installer Marketing";
export const PRICING_DESCRIPTION =
  "Solar and HVAC installer marketing prices in Australian dollars: free Scorecard, one-off Enquiry Fix and two monthly plans. No lock-in after month 3.";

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
  /** What the plan delivers (docs/deliverable-check.md). Empty for the free Scorecard. */
  deliverables: readonly string[];
  /** Short label for table columns and buttons, e.g. "Enquiry Fix". */
  short: string;
  /** Who it fits, in a few words: crews, lead channels, territory. */
  fit: string;
  /** Things people ask about that this plan does not include. */
  notIncluded?: readonly string[];
  /** "What you get": true today, no conditional hedging. */
  includes: readonly string[];
  /** "How it works": how the plan is bought or arranged. */
  how: readonly string[];
  cta: PlanCta;
}

const overhaulPrice = formatAud(PLAN_AMOUNTS.overhaul);
const minMonths = PLAN_AMOUNTS.retainerMinMonths;
const creditDays = PLAN_AMOUNTS.overhaulCreditDays;

export const OVERHAUL_CREDIT_LINE = `If you start a monthly plan within ${creditDays} days of paying for the Enquiry Fix, the ${overhaulPrice} comes off your first month.`;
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
    short: "Scorecard",
    fit: "Any installer, first look",
    price: { kind: "free" },
    deliverables: [],
    who: "For any Solar & Battery or HVAC installer who wants a first look.",
    summary: freeCheckLive() ? "Send your business name and suburb. Basem sends your Scorecard to you by email." : "Send your business name and suburb. Basem checks your Scorecard by hand and emails it to you.",
    includes: [
      "Your website's enquiry path: tap-to-call, an enquiry form and a clear way to ask for a quote",
      "Your Google rating and review count next to nearby installers",
      "Whether AI assistants name you for customer-style questions, as a bonus check",
      "A short list of the top fixes",
      `An optional first call with ${SITE.founderFirstName}`,
    ],
    how: ["Send your business name and suburb", "No logins", "Checked by Basem, then emailed"],
    cta: "free-check",
  },
  {
    id: "overhaul",
    name: "7-Day Enquiry Fix",
    short: "Enquiry Fix",
    fit: "Fix the leaks once",
    price: { kind: "one_off", amount: PLAN_AMOUNTS.overhaul },
    deliverables: [
      "Tap-to-call and a quote button above the fold on your core pages",
      "One-time Google Business Profile clean-up",
      "Your business details and services tagged so Google can read them",
      "A written 90-day priority action list",
    ],
    notIncluded: ["Ongoing lead follow-up", "Review requests", "New local pages", "Monthly reporting"],
    who: "For installers who want the leaks in their Scorecard fixed once, before deciding on a monthly plan.",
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
    name: "Local Growth & Reviews",
    short: "Local Growth",
    fit: "1 to 2 crews, one main lead channel, one core region",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.capture, minMonths },
    deliverables: [
      "The enquiry path on your website checked each month",
      "Follow-up on quotes and missed enquiries from your main lead source",
      "Google review requests after each install, with reply drafts",
      "Four Google Business Profile updates a month",
      "Your business details and services tagged so Google can read them",
      "One local service or suburb page a month, written for search and AI answers",
      "A monthly search and AI visibility check across your core region",
      "A written monthly action list",
      `A monthly review call with ${SITE.founderFirstName}`,
    ],
    who: "For installers with one or two crews and one main lead source who want more quotes followed up and a stronger local Google presence.",
    summary: "Monthly work on how enquiries and sent quotes are followed up, on your Google reviews and profile, and one new local page each month. What we do each month is set out in a written scope before you pay.",
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "pipeline",
    name: "Multi-Crew Pipeline",
    short: "Multi-Crew",
    fit: "3 or more crews, several lead channels, a wide territory",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.pipeline, minMonths },
    deliverables: [
      "Everything in Local Growth & Reviews",
      "Tap-to-call and a quote button above the fold on your core pages",
      "Follow-up on quotes and missed enquiries from every lead source",
      "Enquiry capture and routing across all your lead sources: SolarQuotes, Hipages, Google and Meta ads, web forms and phone",
      "Follow-up on stalled and old quotes at 14, 30 and 60 days",
      "Three to four new pages a month for suburbs, system brands and comparisons, each answering common questions",
      "The same name, address and phone on every directory",
      "Tracking where you show in Google and AI answers, suburb by suburb",
      "Ongoing improvements to your quote pages",
      `Fortnightly review calls and priority access to ${SITE.founderFirstName}`,
    ],
    who: "For installers with three or more crews, several lead sources and a wide service area.",
    summary: "Everything in Local Growth & Reviews, across every lead source and a wider territory: older quotes followed up, more local pages each month and tracking across your suburbs. What we do each month is set out in a written scope before you pay.",
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: retainerHow,
    cta: "book",
  },
];

export function getPlan(id: PlanId): PublicPlan {
  return PUBLIC_PLANS.find((p) => p.id === id)!;
}

/** The three paid plans, in ladder order: 7-Day Enquiry Fix, Local Growth & Reviews, Multi-Crew Pipeline. */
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

/** Button words per paid plan, so three cards never repeat the same label. */
const PLAN_CTA_LABEL: Record<Exclude<PlanId, "free">, string> = {
  overhaul: "Book an Enquiry Fix call",
  capture: "Book a Local Growth call",
  pipeline: "Book a Multi-Crew call",
};

/** The paid plan a /book?plan= value names, or null. */
export function planFromParam(value: unknown): PublicPlan | null {
  const id = Array.isArray(value) ? value[0] : value;
  return PAID_PLANS.find((p) => p.id === id) ?? null;
}

/**
 * Scorecard → the form. Paid plans → /book?plan=<id>, so the booking page names the plan.
 * On /book itself (`onBookPage`) the button scrolls to the calendar instead of reloading the page.
 * Never a checkout control.
 */
export function planCta(plan: PublicPlan, opts: { onBookPage?: boolean } = {}): { href: string; label: string; external: boolean } {
  if (plan.cta === "book") {
    if (opts.onBookPage) return { href: "#book-call", label: "Pick a time for this plan", external: false };
    return { href: `${SITE.bookPath}?plan=${plan.id}`, label: PLAN_CTA_LABEL[plan.id as Exclude<PlanId, "free">], external: false };
  }
  return { href: "/audit#check", label: "Get my free Scorecard", external: false };
}

/** One row of the /pricing comparison: a value per plan, in PUBLIC_PLANS order. "tick" and "dash" render as icons. */
export interface MatrixRow { label: string; values: readonly [string, string, string, string] }
export interface MatrixGroup { title: string; rows: readonly MatrixRow[] }

const credit = `Within ${creditDays} days`;
const minTerm = `${minMonths} months`;

/** Side by side: what each plan covers, grouped the way an installer runs the business. */
export const PLAN_MATRIX: readonly MatrixGroup[] = [
  {
    title: "Best for",
    rows: [
      { label: "Who it fits", values: ["Any installer, first look", "Fix the leaks once", "1 to 2 crews, one main lead channel", "3+ crews, several lead channels"] },
      { label: "Price", values: ["A$0", `${overhaulPrice} one-off, no GST added`, `${formatAud(PLAN_AMOUNTS.capture)} a month, no GST added`, `${formatAud(PLAN_AMOUNTS.pipeline)} a month, no GST added`] },
    ],
  },
  {
    title: "Website and quote conversion",
    rows: [
      { label: "Enquiry path checked", values: ["tick", "tick", "tick", "tick"] },
      { label: "Tap-to-call and quote button fixed on core pages", values: ["dash", "tick", "Add the Enquiry Fix", "tick"] },
      { label: "Ongoing improvements to your quote pages", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: "Lead follow-up and pipeline",
    rows: [
      { label: "Follow-up on quotes and missed enquiries", values: ["dash", "dash", "Main lead channel", "Every lead source"] },
      { label: "Routing across SolarQuotes, Hipages, ads, web forms and phone", values: ["dash", "dash", "dash", "tick"] },
      { label: "Stalled and old quotes followed up at 14, 30 and 60 days", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: "Google reviews and local SEO",
    rows: [
      { label: "Google Business Profile", values: ["Checked", "One-time clean-up", "4 updates a month", "4 updates a month"] },
      { label: "Review requests after each install, with reply drafts", values: ["dash", "dash", "tick", "tick"] },
      { label: "Business details tagged for Google", values: ["dash", "tick", "tick", "tick"] },
      { label: "Same details on every directory", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: "AI search and new content",
    rows: [
      { label: "AI assistant answers checked", values: ["Bonus check", "dash", "Monthly", "Monthly, across suburbs"] },
      { label: "New local pages for search and AI answers", values: ["dash", "dash", "1 a month", "3 to 4 a month"] },
      { label: "Common questions answered on new pages", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: `Reporting and access to ${SITE.founderFirstName}`,
    rows: [
      { label: "Written action list", values: ["Top fixes", "90-day plan", "Monthly", "Monthly"] },
      { label: "Tracking in Google and AI answers", values: ["dash", "dash", "Core region", "Every suburb you cover"] },
      { label: `Review calls with ${SITE.founderFirstName}`, values: ["Optional first call", "dash", "Monthly", "Fortnightly, priority access"] },
    ],
  },
  {
    title: "Commercial terms",
    rows: [
      { label: "Minimum term", values: ["dash", "dash", minTerm, minTerm] },
      { label: "Exit fee", values: ["dash", "None", "None", "None"] },
      { label: "Enquiry Fix price off your first month", values: ["dash", "dash", credit, credit] },
      { label: "Written scope before you pay", values: ["dash", "tick", "tick", "tick"] },
      { label: "Your written OK before anything is published", values: ["dash", "tick", "tick", "tick"] },
    ],
  },
];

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
  "The Scorecard does not measure how fast you reply to enquiries. We ask you about that on the call.",
  "The Scorecard is not instant. Basem checks it by hand, with no fixed number of days.",
  "Australian Consumer Law rights apply.",
];

export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "Where should I start?",
    a: `With the free Scorecard. If it finds problems you want fixed once, the ${getPlan("overhaul").name} covers them. The monthly plans are for ongoing work, and every paid plan starts with a call and a written scope.`,
  },
  {
    q: "Is the list on each plan everything I get?",
    a: "It is what every plan includes. The exact monthly work depends on your lead sources, your website and your Google profile, so it is set out in a written scope that you see before you pay.",
  },
  {
    q: "Why does Multi-Crew cost more than Local Growth?",
    a: "It covers every lead source instead of one, follows up stalled and old quotes, adds three to four local pages a month instead of one, and tracks every suburb you cover, with review calls each fortnight. Local Growth suits one or two crews with one main lead channel.",
  },
  {
    q: "Is there a minimum term?",
    a: MIN_TERM_LINE,
  },
  {
    q: "Is the Enquiry Fix credited if I continue?",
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

/**
 * The pricing page, its plans as Service + Offer (AUD, as shown on the page) and its FAQ.
 * No review or rating markup.
 */
export function pricingStructuredData() {
  const offer = (plan: PublicPlan) => {
    const base = { "@type": "Offer", name: plan.name, priceCurrency: "AUD", url: `${SITE_URL}${PRICING_PATH}`, availability: "https://schema.org/InStock", areaServed: { "@type": "Country", name: "Australia" } };
    if (plan.price.kind === "free") return { ...base, price: "0" };
    if (plan.price.kind === "one_off") return { ...base, price: String(plan.price.amount) };
    return {
      ...base,
      price: String(plan.price.amount),
      priceSpecification: { "@type": "UnitPriceSpecification", price: String(plan.price.amount), priceCurrency: "AUD", unitCode: "MON", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" } },
    };
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}${PRICING_PATH}#webpage`,
        name: PRICING_TITLE,
        url: `${SITE_URL}${PRICING_PATH}`,
        description: PRICING_DESCRIPTION,
        inLanguage: "en-AU",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: PRICING_TITLE, item: `${SITE_URL}${PRICING_PATH}` },
        ] },
      },
      ...PUBLIC_PLANS.map((plan) => ({
        "@type": "Service",
        name: plan.name,
        description: plan.who,
        serviceType: "Lead conversion and local search marketing for solar, battery and HVAC installers",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "Australia" },
        offers: offer(plan),
      })),
      {
        "@type": "FAQPage",
        mainEntity: PRICING_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}
