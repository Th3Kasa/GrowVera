/**
 * Public wording for the price ladder (WS2 offer, 12 Dec 2026):
 * Enquiry & Visibility Scorecard A$0 · Stop the Leaks A$990 one-off ·
 * Never Miss a Job A$1,350 a month · Pipeline A$2,450 a month.
 * Plan ids (overhaul, capture, pipeline) are unchanged: payments and records use them.
 * Public URLs use the slug (/book?plan=stop-the-leaks), and the id is still accepted.
 *
 * Amounts come from src/lib/tiers.ts PLAN_AMOUNTS. Nothing here is sold from the
 * website: there is no checkout id and no Stripe price. Paid plans are bought
 * after a call, from a payment link sent with a written scope
 * (docs/retainer-scope-template.md). Each paid plan lists its deliverables
 * (docs/deliverable-check.md); PLAN_MATRIX sets them side by side for /pricing.
 */
import { ENQUIRY_FIX_GUARANTEE, MONTHLY_GUARANTEE } from "./claims";
import { freeCheckLive, SCORECARD_NAME } from "./freeCheck";
import { SITE, SITE_URL } from "./site";
import { PLAN_AMOUNTS, formatAud, type Faq } from "./tiers";

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing for Solar & HVAC Installer Marketing";
export const PRICING_DESCRIPTION =
  "Solar and HVAC installer marketing prices in Australian dollars: free Scorecard, one-off Enquiry Fix and two monthly plans. No lock-in after month 3.";

/** Research-dependent (docs/research/2026-12-ws2-textback-speed-to-lead.md). Correct it here only. */
/** Live AU text-back tools that work alongside the client's existing number run about A$40 to A$49 a month (checked 12 Dec 2026). */
export const TEXT_BACK_MONTHLY_AUD = { low: 40, high: 49 } as const;

/**
 * Research-dependent (docs/research/2026-12-ws2-job-software-apis.md, 12 Dec 2026). Only ServiceM8
 * has self-serve webhooks; Simpro and AroFlo need per-account API set-up; Tradify has no public API,
 * so its own reminders and review link are configured instead. Never say "integrates with Tradify".
 */
export const JOB_SOFTWARE_LINE = "ServiceM8 automatically; Simpro and AroFlo by arrangement; Tradify through its own quote reminders and review link.";

/** The worked example behind DOLLAR_EXAMPLE_LINE. An example, not a promise. */
export const DOLLAR_EXAMPLE = { jobValue: 15000, marginPct: 30 } as const;

const CAPTURE_NAME = "Never Miss a Job";
const MONTH_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] as const;

/** First sentence: kept because scripts/seo-html-check.mjs (WS1) and the home page require it. Second: the brief's plain statement. */
export const GST_LINE = "Prices are in Australian dollars with no GST added. GrowVera isn't registered for GST, so the price shown is what you pay.";
export const CANCEL_LINE = "After the minimum term, a cancellation takes effect at the end of the month you have paid for.";
export const TOOLS_LINE = `Tools in your name, paid by you to the provider: missed-call text-back is about ${formatAud(TEXT_BACK_MONTHLY_AUD.low)} to ${formatAud(TEXT_BACK_MONTHLY_AUD.high)} a month and works with your existing number, which stays yours. Your website, Business Profile, review links and tools stay yours.`;

const dollarMargin = (DOLLAR_EXAMPLE.jobValue * DOLLAR_EXAMPLE.marginPct) / 100;
const dollarMonths = Math.round(dollarMargin / PLAN_AMOUNTS.capture);
export const DOLLAR_EXAMPLE_LINE = `An example, not a promise: one extra ${formatAud(DOLLAR_EXAMPLE.jobValue)} battery job at an assumed ${DOLLAR_EXAMPLE.marginPct}% gross margin is ${formatAud(dollarMargin)}, about ${MONTH_WORDS[dollarMonths]} months of ${CAPTURE_NAME}.`;

export const BACKGROUND_LINE = "Included in the background: local pages, Business Profile posts and search and AI visibility checks.";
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
  /** Public name. */
  name: string;
  /** URL value for /book?plan=. Public; the id stays internal. */
  slug: string;
  price: PlanPrice;
  /** One line: who the plan is for. */
  who: string;
  /** One line for the home strip. */
  summary: string;
  /** What the plan delivers (docs/deliverable-check.md). Empty for the free Scorecard. */
  deliverables: readonly string[];
  /** Included in the background, not the headline work. Empty for the free Scorecard and the Enquiry Fix. */
  background: readonly string[];
  /** Guarantee sentence from claims.ts. "" for the free Scorecard. */
  /** The approved on-time delivery sentence for this plan (src/lib/claims.ts APPROVED_SENTENCES). "" for the free Scorecard. */
  onTime: string;
  /** Delivery window sentence. "" for the free Scorecard. */
  delivery: string;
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
export const MIN_TERM_LINE = `Monthly plans have a ${minMonths}-month minimum, then run month to month. ${CANCEL_LINE} There is no exit fee.`;

const retainerHow: readonly string[] = [
  `Talk to ${SITE.founderFirstName} about your Scorecard first`,
  "Scope agreed in writing, then paid monthly by card from a payment link we send you",
  `${minMonths}-month minimum, then month to month, with no exit fee`,
];

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: SCORECARD_NAME,
    slug: "scorecard",
    short: "Scorecard",
    fit: "Any installer, first look",
    price: { kind: "free" },
    deliverables: [],
    background: [],
    onTime: "",
    delivery: "",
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
    name: "Stop the Leaks",
    slug: "stop-the-leaks",
    short: "Enquiry Fix",
    fit: "Fix the leaks once",
    price: { kind: "one_off", amount: PLAN_AMOUNTS.overhaul },
    deliverables: [
      "Missed-call text-back set up on a tool in your name",
      "Tap-to-call and a quote button above the fold on your core pages",
      "Your enquiry form tested end to end, so every enquiry reaches a phone you check",
      "Google Business Profile clean-up and a suspension-risk check, with a reinstatement playbook",
      "Your business details and services tagged so Google can read them",
      "A review link in your name, ready to send after each install",
      "A written 90-day priority action list",
    ],
    background: [],
    onTime: ENQUIRY_FIX_GUARANTEE,
    delivery: "Delivered within 7 days of scope sign-off.",
    notIncluded: ["Ongoing follow-up", "Monthly reporting", "New local pages"],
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
    name: CAPTURE_NAME,
    slug: "never-miss-a-job",
    short: "Local Growth",
    fit: "1 to 2 crews, one main lead channel, one core region",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.capture, minMonths },
    deliverables: [
      "Missed-call text-back kept running on a tool in your name",
      `Quote follow-up and review requests from your job software: ${JOB_SOFTWARE_LINE}`,
      "A monthly response test, with your consent: one labelled test enquiry and how fast it was answered",
      "Google review requests after each install, with reply drafts",
      "Four Google Business Profile updates a month",
      "A monthly report that leads with cost per job won, by lead source",
      `A monthly review call with ${SITE.founderFirstName}`,
    ],
    background: ["One local service or suburb page a month", "A monthly search and AI visibility check across your core region"],
    onTime: MONTHLY_GUARANTEE,
    delivery: "Work starts within 7 days of scope sign-off, then runs each month.",
    who: "For installers with one or two crews and one main lead source who want more quotes followed up and a stronger local Google presence.",
    summary: "Monthly work on how enquiries and sent quotes are followed up, on your Google reviews and profile, and one new local page each month. What we do each month is set out in a written scope before you pay.",
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "pipeline",
    name: "Pipeline",
    slug: "pipeline",
    short: "Multi-Crew",
    fit: "3 or more crews, several lead channels, a wide territory",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.pipeline, minMonths },
    deliverables: [
      `Everything in ${CAPTURE_NAME}`,
      "Enquiry capture and routing across every lead source: SolarQuotes, hipages, Google and Meta ads, web forms and phone",
      "Follow-up on stalled and old quotes at 14, 30 and 60 days",
      "A rebate re-quote message for every open battery quote before the announced 1 March and 1 April 2027 rebate changes",
      "Past-customer reactivation, only to customers who have agreed to hear from you",
      "Short video updates in place of some fortnightly calls",
      `Fortnightly review calls and priority access to ${SITE.founderFirstName}`,
    ],
    background: [
      "Three to four new pages a month for suburbs, system brands and comparisons",
      "The same name, address and phone on every directory",
      "Tracking where you show in Google and AI answers, suburb by suburb",
    ],
    onTime: MONTHLY_GUARANTEE,
    delivery: "Work starts within 7 days of scope sign-off, then runs each month.",
    who: "For installers with three or more crews, several lead sources and a wide service area.",
    summary: `Everything in ${CAPTURE_NAME}, across every lead source and a wider territory: older quotes followed up, more local pages each month and tracking across your suburbs. What we do each month is set out in a written scope before you pay.`,
    includes: [SCOPE_LINE, APPROVAL_LINE],
    how: retainerHow,
    cta: "book",
  },
];

/** Public plan names by id, one source for other modules (e.g. the renewal reminder) instead of hard-coding them. */
export const PLAN_NAMES: Readonly<Record<PlanId, string>> = Object.fromEntries(PUBLIC_PLANS.map((p) => [p.id, p.name])) as Record<PlanId, string>;

export function getPlan(id: PlanId): PublicPlan {
  return PUBLIC_PLANS.find((p) => p.id === id)!;
}

/** The three paid plans, in ladder order: Stop the Leaks, Never Miss a Job, Pipeline. */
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
  overhaul: "Book a Stop the Leaks call",
  capture: "Book a Never Miss a Job call",
  pipeline: "Book a Pipeline call",
};

/**
 * Which value the site writes into /book?plan= and data-plan-card. "slug" is the target (readable names);
 * it stays "id" until /book keys its plan names with bookPlanNames() (src/app/book/page.tsx, WS1),
 * because /book only recognises the keys it is given. TODO(WS1): flip to "slug" once that lands.
 * planFromParam accepts both either way.
 */
export const PLAN_PARAM: "slug" | "id" = "id";

/** The /book?plan= value for a plan, per PLAN_PARAM. */
export function planParam(plan: PublicPlan): string {
  return PLAN_PARAM === "slug" ? plan.slug : plan.id;
}

/** The paid plan a /book?plan= value names (slug first, then the legacy id), or null. */
export function planFromParam(value: unknown): PublicPlan | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return null;
  return PAID_PLANS.find((p) => p.slug === raw) ?? PAID_PLANS.find((p) => p.id === raw) ?? null;
}

/** Plan names the booking page shows, keyed by both slug and id, for every paid plan. */
export function bookPlanNames(): Record<string, string> {
  const names: Record<string, string> = {};
  for (const plan of PAID_PLANS) {
    names[plan.slug] = plan.name;
    names[plan.id] = plan.name;
  }
  return names;
}

/**
 * Scorecard → the form. Paid plans → /book?plan=<slug>, so the booking page names the plan.
 * On /book itself (`onBookPage`) the button scrolls to the calendar instead of reloading the page.
 * Never a checkout control.
 */
export function planCta(plan: PublicPlan, opts: { onBookPage?: boolean } = {}): { href: string; label: string; external: boolean } {
  if (plan.cta === "book") {
    if (opts.onBookPage) return { href: "#book-call", label: "Pick a time for this plan", external: false };
    return { href: `${SITE.bookPath}?plan=${planParam(plan)}`, label: PLAN_CTA_LABEL[plan.id as Exclude<PlanId, "free">], external: false };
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
      { label: "Missed-call text-back on a tool in your name", values: ["dash", "Set up", "Kept running", "Kept running"] },
      { label: "Quote follow-up and review requests from your job software", values: ["dash", "dash", "tick", "tick"] },
      { label: "Monthly response test, with your consent", values: ["Optional, once", "dash", "tick", "tick"] },
      { label: "Rebate re-quote message for open battery quotes", values: ["dash", "dash", "dash", "tick"] },
      { label: "Past-customer reactivation, with consent", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: "Google reviews and local SEO",
    rows: [
      { label: "Google Business Profile", values: ["Checked", "One-time clean-up", "4 updates a month", "4 updates a month"] },
      { label: "Review requests after each install, with reply drafts", values: ["dash", "dash", "tick", "tick"] },
      { label: "Business details tagged for Google", values: ["dash", "tick", "tick", "tick"] },
      { label: "Same details on every directory", values: ["dash", "dash", "dash", "tick"] },
      { label: "Business Profile suspension-risk check", values: ["Checked", "tick + reinstatement playbook", "dash", "dash"] },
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
      { label: "Report leads with cost per job won, by lead source", values: ["dash", "dash", "tick", "tick"] },
      { label: "Video updates", values: ["dash", "dash", "dash", "Some calls"] },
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
      { label: "On-time delivery", values: ["dash", "On time or we refund the late part", "Leave after month 1 if we miss scope", "Leave after month 1 if we miss scope"] },
      { label: "Cancellation", values: ["dash", "dash", "End of the paid month", "End of the paid month"] },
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
  "The Scorecard times one test enquiry only if you tick the box and agree to it.",
  "Basem reads every Scorecard before it is emailed.",
  "Australian Consumer Law rights apply.",
];

export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "How much does installer marketing cost?",
    a: `The free Scorecard is ${planPriceLong(getPlan("free"))}. ${getPlan("overhaul").name} (the Enquiry Fix) is ${planPriceLong(getPlan("overhaul"))}. ${getPlan("capture").name} is ${planPriceLong(getPlan("capture"))} and ${getPlan("pipeline").name} is ${planPriceLong(getPlan("pipeline"))}, each with a ${minMonths}-month minimum. Prices are in Australian dollars with no GST added.`,
  },
  {
    q: "Where should I start?",
    a: `With the free Scorecard. If it finds problems you want fixed once, ${getPlan("overhaul").name} (the Enquiry Fix) covers them. The monthly plans are for ongoing work, and every paid plan starts with a call and a written scope.`,
  },
  {
    q: "Is the list on each plan everything I get?",
    a: "Each plan lists what it includes. The exact monthly work depends on your lead sources, your website and your Google profile, so the written scope you see before you pay sets it out in full.",
  },
  {
    q: "Why does Pipeline cost more than Never Miss a Job?",
    a: `It covers every lead source instead of one, follows up stalled and old quotes, adds three to four local pages a month instead of one, and tracks every suburb you cover, with review calls each fortnight. ${CAPTURE_NAME} suits one or two crews with one main lead channel.`,
  },
  {
    q: "Is there a minimum term?",
    a: MIN_TERM_LINE,
  },
  {
    q: "How do I cancel a monthly plan?",
    a: `Email ${SITE.email}. ${CANCEL_LINE}`,
  },
  {
    q: "Is the Enquiry Fix credited if I continue?",
    a: `Yes. ${OVERHAUL_CREDIT_LINE}`,
  },
  {
    q: "What happens if you deliver late?",
    a: `${ENQUIRY_FIX_GUARANTEE} ${MONTHLY_GUARANTEE}`,
  },
  { q: "What don't you promise?", a: BILLING_NOTES.join(" ") },
];

export function publicLadderText(): string {
  const plans = PUBLIC_PLANS.map((plan) =>
    [
      plan.name,
      planPriceLong(plan),
      planPriceNote(plan),
      plan.who,
      plan.summary,
      ...plan.includes,
      ...plan.how,
      ...plan.deliverables,
      ...plan.background,
      plan.delivery,
      plan.onTime,
      planCta(plan).label,
    ]
      .filter((line) => line !== "")
      .join("\n"),
  );
  const faqs = PRICING_FAQS.map((item) => `${item.q}\n${item.a}`);
  return [PRICING_DESCRIPTION, GST_LINE, CANCEL_LINE, TOOLS_LINE, DOLLAR_EXAMPLE_LINE, ladderSummary(), MIN_TERM_LINE, ...plans, ...faqs].join("\n");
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
