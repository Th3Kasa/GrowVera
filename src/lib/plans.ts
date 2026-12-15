/**
 * Public wording for the price ladder (WS2 offer, 12 Dec 2026; restructure 15 Dec 2026,
 * docs/research/2026-12-growvera-differentiation-strategy.md, owner decisions D1 to D4):
 * Enquiry & Visibility Scorecard A$0 · Stop the Leaks A$990 one-off ·
 * Never Miss a Job from A$1,350 a month (3-month minimum) · Pipeline from A$2,450 a month
 * (month to month) · Custom for several regions or brands, quoted after a call.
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
  "Solar and HVAC installer marketing prices in AUD, no GST added: free Scorecard, one-off Enquiry Fix and flat monthly plans. No fee per kW or lead.";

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
export const CANCEL_LINE = "A cancellation takes effect at the end of the month you have paid for, once any minimum term is over.";
export const TOOLS_LINE = `Tools in your name, paid by you to the provider: missed-call text-back is about ${formatAud(TEXT_BACK_MONTHLY_AUD.low)} to ${formatAud(TEXT_BACK_MONTHLY_AUD.high)} a month and works with your existing number, which stays yours. Your website, Business Profile, review links and tools stay yours.`;

/** Label for any worked figure. Same words as the start of DOLLAR_EXAMPLE_LINE. */
export const EXAMPLE_LABEL = "An example, not a promise";

/**
 * Dated source for the text-back price range in TOOLS_LINE. Shown beside it on /pricing.
 * Source: docs/research/2026-12-ws2-textback-speed-to-lead.md (vendor price pages, checked 12 Dec 2026).
 */
export const TEXT_BACK_CHECKED_LINE = "Text-back prices checked 12 December 2026, vendor price pages.";

const dollarMargin = (DOLLAR_EXAMPLE.jobValue * DOLLAR_EXAMPLE.marginPct) / 100;
const dollarMonths = Math.round(dollarMargin / PLAN_AMOUNTS.capture);
export const DOLLAR_EXAMPLE_LINE = `${EXAMPLE_LABEL}: one extra ${formatAud(DOLLAR_EXAMPLE.jobValue)} battery job at an assumed ${DOLLAR_EXAMPLE.marginPct}% gross margin is ${formatAud(dollarMargin)}, about ${MONTH_WORDS[dollarMonths]} months of ${CAPTURE_NAME}.`;

export const BACKGROUND_LINE = "Included in the background: local pages, Business Profile posts and search and AI visibility checks.";
export const ACL_LINE = "ACL rights apply";
export const NO_OUTCOME_LINE = "We do not guarantee more enquiries, more installs or a place in any search or AI answer.";
export const SCOPE_LINE = "Scope agreed in writing before any work starts";
// Terms clause 3: nothing is published or sent without the client's written approval of the exact wording.
export const APPROVAL_LINE = "Nothing published for your business until you approve the exact wording in writing";

/** Said once, in the "Every paid plan" block on /pricing. Not repeated in the cards or the comparison table. */
export const SHARED_TERMS: readonly string[] = [SCOPE_LINE, APPROVAL_LINE];

export type PlanId = "free" | "overhaul" | "capture" | "pipeline";
export type PlanCta = "free-check" | "book";
export type PlanPrice = { kind: "free" } | { kind: "one_off"; amount: number } | { kind: "monthly"; amount: number; minMonths: number };

/** Flat pricing (owner decision 15 Dec 2026). Said once, on /pricing and in the ladder. */
export const FLAT_PRICE_LINE = "One flat monthly price. No fee per kW, per kWh, per lead or per booked job.";
export const AD_SPEND_LINE = "Ad spend, if any, goes straight from you to Google or Meta, never through us.";
/** Monthly prices are starting prices; anything above is agreed in the written scope before payment. */
export const FROM_LINE = "Monthly prices are starting prices. If your scope needs more, such as extra lead sources or regions, the price is agreed in writing before you pay.";
/** Past-customer messages: express consent only until the lawyer review (owner decision D5, 15 Dec 2026: deferred until 7 paying clients). */
export const CONSENT_LINE = "Messages to past customers go only to people who have said yes to hearing from you.";

/** Who the plans are probably not for, each with a one-line reason. Shown on /pricing: exactly three. */
export const NOT_FOR_REASONS: readonly { item: string; reason: string }[] = [
  { item: "National brands with their own call centre", reason: "Your team already answers every enquiry, so there is little for us to fix." },
  { item: "Installers who want us to buy leads for them", reason: "We fix how you answer and follow up. We do not buy or sell leads." },
  { item: "Anyone who wants a promise of more installs", reason: "We cannot promise more installs, and nobody honest can." },
];
export const NOT_FOR: readonly string[] = NOT_FOR_REASONS.map((r) => r.item);

/** What GrowVera does, in short lines taken from the plan work lists. The "You still own" side is legal wording and is not built here. */
export const HANDOVER_WE_DO: readonly string[] = [
  "Set up missed-call text-back and keep it running.",
  "Test your enquiry form from start to finish.",
  "Tidy your Google Business Profile and ask for a review after each install.",
  "Follow up your sent quotes and report each month on cost per job won.",
];

/**
 * Worked monthly example for /pricing. Round, labelled example inputs, not a forecast.
 * Every dollar figure comes from DOLLAR_EXAMPLE.jobValue and PLAN_AMOUNTS (src/lib/tiers.ts).
 */
export const WORKED_MONTHS = [
  { label: "Typical month", enquiries: 20, jobsWon: 4 },
  { label: "Quiet month", enquiries: 10, jobsWon: 2 },
] as const;

export function workedExample() {
  const plan = getPlan("capture");
  return {
    plan,
    jobValue: DOLLAR_EXAMPLE.jobValue,
    price: PLAN_AMOUNTS.capture,
    months: WORKED_MONTHS.map((m) => ({ ...m, valueWon: m.jobsWon * DOLLAR_EXAMPLE.jobValue })),
  };
}

/** Every dollar figure the worked example shows, for scripts/pricing-check.ts. */
export function workedExampleFigures(): number[] {
  const w = workedExample();
  return [w.jobValue, w.price, ...w.months.map((m) => m.valueWon)];
}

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
const pipelineMinMonths = PLAN_AMOUNTS.pipelineMinMonths;
const creditDays = PLAN_AMOUNTS.overhaulCreditDays;

export const OVERHAUL_CREDIT_LINE = `If you start a monthly plan within ${creditDays} days of paying for the Enquiry Fix, the ${overhaulPrice} comes off your first month.`;
export const MIN_TERM_LINE = `${CAPTURE_NAME} has a ${minMonths}-month minimum, then runs month to month. Pipeline and Custom run month to month from the first payment. ${CANCEL_LINE} There is no exit fee.`;
/** One plan's term, for that client's own paperwork (the onboarding pack). Public pages use MIN_TERM_LINE. */
export function planTermLine(id: PlanId): string {
  const plan = PUBLIC_PLANS.find((p) => p.id === id);
  if (!plan || plan.price.kind !== "monthly") return "";
  return plan.price.minMonths > 0
    ? `Your plan has a ${plan.price.minMonths}-month minimum, then runs month to month. ${CANCEL_LINE} There is no exit fee.`
    : `Your plan runs month to month from the first payment. A cancellation takes effect at the end of the month you have paid for. There is no exit fee.`;
}

/** Delivery window shared by both monthly plans. PlanCards shows it once in the "Every paid plan" block. */
export const MONTHLY_DELIVERY_LINE = "Work starts within 7 days of scope sign-off, then runs each month.";
/** The two sentences both monthly plans share. PlanCards shows each once in the "Every paid plan" block. */
export const MONTHLY_SHARED_LINES: readonly string[] = [MONTHLY_DELIVERY_LINE, MONTHLY_GUARANTEE];

const retainerHow: readonly string[] = [
  `Talk to ${SITE.founderFirstName} about your Scorecard first`,
  "Paid monthly by card from a payment link sent with the scope",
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
    how: ["Send your business name and suburb", "Checked by Basem, then emailed"],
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
      "A quote follow-up script for day 2, 7 and 14 after a quote, ready for your job software's reminders",
      "A written 90-day priority action list",
    ],
    background: [],
    onTime: ENQUIRY_FIX_GUARANTEE,
    delivery: "", // the on-time sentence (ENQUIRY_FIX_GUARANTEE) already states the 7-day window
    notIncluded: ["Ongoing follow-up", "Monthly reporting", "New local pages"],
    who: "For installers who want the leaks in their Scorecard fixed once, before deciding on a monthly plan.",
    summary: `One-off work on the problems your Scorecard found. ${OVERHAUL_CREDIT_LINE}`,
    includes: [],
    how: [`Talk to ${SITE.founderFirstName} about your Scorecard first`, "Paid by card from a payment link sent with the work list"],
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
      "Google review requests after each install that name the suburb and the job, with reply drafts",
      "Four Google Business Profile updates a month, across the trades you sell",
      "A monthly list of past customers by what they have and what they don't yet, such as solar without a battery",
      "One message a month you approve, sent only to past customers who said yes: the next trade, or the battery discount dates before 1 March and 1 April 2027",
      "A monthly report that leads with cost per job won, by lead source, and shows each step from enquiry to accepted quote",
      `A monthly review call with ${SITE.founderFirstName}`,
    ],
    background: ["One local service or suburb page a month", "A monthly search and AI visibility check across your core region"],
    onTime: MONTHLY_GUARANTEE,
    delivery: MONTHLY_DELIVERY_LINE,
    who: "For installers with one or two crews and one main lead source who want more quotes followed up and a stronger local Google presence.",
    summary: "Monthly work on how enquiries and sent quotes are followed up, on reviews from each install, on past customers who said yes to hearing from you, and one new local page each month.",
    includes: [],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "pipeline",
    name: "Pipeline",
    slug: "pipeline",
    short: "Multi-Crew",
    fit: "3 or more crews, several lead channels, a wide territory",
    price: { kind: "monthly", amount: PLAN_AMOUNTS.pipeline, minMonths: pipelineMinMonths },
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
    delivery: MONTHLY_DELIVERY_LINE,
    who: "For installers with three or more crews, several lead sources and a wide service area.",
    summary: `Everything in ${CAPTURE_NAME}, across every lead source and a wider territory: older quotes followed up, more local pages each month and tracking across your suburbs.`,
    includes: [],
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
  return plan.price.minMonths > 0 ? `a month · ${plan.price.minMonths}-month minimum` : "a month · month to month";
}

/** Public marketing label for a plan's price: monthly plans are starting prices ("from A$1,350 a month"). Client paperwork uses planPriceLong. */
export function planPriceFrom(plan: PublicPlan): string {
  return plan.price.kind === "monthly" ? `from ${planPriceLong(plan)}` : planPriceLong(plan);
}

/** Custom band (owner decision D4, 15 Dec 2026): not a plan id, no fixed price, so no Offer price in JSON-LD. */
export const CUSTOM_BAND = {
  name: "Custom",
  fit: "Several regions, brands or job-software accounts",
  price: `from ${formatAud(PLAN_AMOUNTS.pipeline)} a month, quoted after a call`,
  who: "For installers with several regions or brands. Everything in Pipeline, scoped to your business, month to month.",
  raises: "What sets the quote: how many regions or Business Profiles, how many lead sources, and job software that needs set-up per account.",
} as const;

/** Size bands for /pricing and the home strip: pick by crews, not by a sales pitch. */
export function sizeBands(): readonly { size: string; plan: string; price: string }[] {
  const capture = getPlan("capture");
  const pipeline = getPlan("pipeline");
  return [
    { size: "1 to 2 crews", plan: capture.name, price: planPriceFrom(capture) },
    { size: "3 or more crews", plan: pipeline.name, price: planPriceFrom(pipeline) },
    { size: "Several regions or brands", plan: CUSTOM_BAND.name, price: "quoted after a call" },
  ];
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
 * Which value the site writes into /book?plan= and data-plan-card: the readable slug. /book keys its plan
 * names with bookPlanNames() (slug and legacy id), and planFromParam accepts both.
 */
export const PLAN_PARAM: "slug" | "id" = "slug";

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
    if (opts.onBookPage) return { href: "#book-call", label: `Talk through ${plan.name}`, external: false };
    return { href: `${SITE.bookPath}?plan=${planParam(plan)}`, label: PLAN_CTA_LABEL[plan.id as Exclude<PlanId, "free">], external: false };
  }
  return { href: "/audit#check", label: "Get my free Scorecard", external: false };
}

/** One row of the /pricing comparison: a value per plan, in PUBLIC_PLANS order. "tick" and "dash" render as icons. */
export interface MatrixRow { label: string; values: readonly [string, string, string, string] }
export interface MatrixGroup { title: string; rows: readonly MatrixRow[] }

/**
 * Side by side: only what differs between plans. What every paid plan shares is in SHARED_TERMS and MIN_TERM_LINE,
 * and each plan's own work list is on its card, so neither is repeated here.
 */
export const PLAN_MATRIX: readonly MatrixGroup[] = [
  {
    title: "Reach of the work",
    rows: [
      { label: "Quote and enquiry follow-up", values: ["dash", "dash", "Main lead channel", "Every lead source"] },
      { label: "New local pages each month", values: ["dash", "dash", "1", "3 to 4"] },
      { label: "Where you show in Google and AI answers", values: ["Bonus check", "dash", "Core region, monthly", "Every suburb you cover"] },
    ],
  },
  {
    title: `Time with ${SITE.founderFirstName}`,
    rows: [
      { label: "Calls", values: ["Optional first call", "dash", "Monthly", "Fortnightly, priority access"] },
      { label: "Written action list", values: ["Top fixes", "90-day plan", "Monthly", "Monthly"] },
    ],
  },
];

/** What /audit says about the paid plans. Not a buy button. */
export function ladderSummary(): string {
  const [, overhaul, capture, pipeline] = PUBLIC_PLANS;
  return [
    `After your Scorecard, the ${overhaul.name} is ${planPriceLong(overhaul)}: one-off work on the problems it found, with the work list agreed in writing first. ${OVERHAUL_CREDIT_LINE}`,
    `${capture.name} is ${planPriceFrom(capture)} and ${pipeline.name} is ${planPriceFrom(pipeline)}. Installers with several regions or brands get a Custom quote. ${MIN_TERM_LINE}`,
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
    q: "What do the plans cost?",
    a: `The free Scorecard is ${planPriceLong(getPlan("free"))}. ${getPlan("overhaul").name} (the Enquiry Fix) is ${planPriceLong(getPlan("overhaul"))}. ${getPlan("capture").name} is ${planPriceFrom(getPlan("capture"))} and ${getPlan("pipeline").name} is ${planPriceFrom(getPlan("pipeline"))}. Prices are in Australian dollars with no GST added.`,
  },
  {
    q: "Where should I start?",
    a: `With the free Scorecard. If it finds problems you want fixed once, ${getPlan("overhaul").name} covers them. The monthly plans are for work that carries on after that.`,
  },
  {
    q: "Why does Pipeline cost more than Never Miss a Job?",
    a: `The job is bigger: every lead source instead of one, old quotes chased, more pages and every suburb tracked. ${CAPTURE_NAME} suits one or two crews with one main lead channel.`,
  },
  {
    q: "Do you charge per kW, per kWh or per lead?",
    a: `No. ${FLAT_PRICE_LINE} ${AD_SPEND_LINE}`,
  },
  {
    q: "I sell solar, batteries and ducted air. Which plan fits?",
    a: `Pick by crews, not trades. Every plan covers all three. ${CAPTURE_NAME} also lists past customers who could use your next trade, and messages only those who said yes.`,
  },
  {
    q: "How do I cancel a monthly plan?",
    a: `Email ${SITE.email} and name the plan. It ends when the month you have paid for ends.`,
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
  const custom = [CUSTOM_BAND.name, CUSTOM_BAND.fit, CUSTOM_BAND.price, CUSTOM_BAND.who, CUSTOM_BAND.raises].join("\n");
  return [PRICING_DESCRIPTION, GST_LINE, CANCEL_LINE, TOOLS_LINE, DOLLAR_EXAMPLE_LINE, FLAT_PRICE_LINE, AD_SPEND_LINE, FROM_LINE, CONSENT_LINE, ...NOT_FOR_REASONS.map((r) => `${r.item}. ${r.reason}`), ladderSummary(), MIN_TERM_LINE, ...plans, custom, ...faqs].join("\n");
}

/**
 * The pricing page, its plans as Service + Offer (AUD, as shown on the page) and its FAQ.
 * No review or rating markup.
 */
export function pricingStructuredData() {
  // Must equal the serviceType of the global Service in src/lib/site.ts structuredData(); scripts/pricing-check.ts asserts it.
  const SERVICE_TYPE = "Enquiry conversion and local search for installers";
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
      // The free Scorecard is the global Service `${SITE_URL}/#service` (src/lib/site.ts), which already carries its A$0 Offer.
      // Reference it here instead of emitting a second Service for the same product.
      { "@id": `${SITE_URL}/#service` },
      ...PAID_PLANS.map((plan) => ({
        "@type": "Service",
        "@id": `${SITE_URL}${PRICING_PATH}#service-${plan.slug}`,
        name: plan.name,
        description: plan.who,
        serviceType: SERVICE_TYPE,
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
