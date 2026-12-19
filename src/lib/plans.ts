/**
 * Public wording for the price ladder (pivot, owner decisions 16 Dec 2026: booked quote visits from
 * Meta ads in the installer's own ad account; the installer pays Meta directly).
 * Free Scorecard · free 10-visit trial (an entry line, not a plan) · Booked · Booked Plus · Booked Ultra.
 * No package price is shown on a public page (owner decision 17 Dec 2026, Webco-style rebuild): each price is set
 * in the client's written scope. The amounts stay in src/lib/tiers.ts for billing and client paperwork only.
 * All three packages are month to month, with no minimum term, no setup fee and no fee per kW, lead or visit.
 * Plan ids: free, booked, booked_plus, booked_ultra. Public URLs use the slug (/book?plan=booked-plus);
 * the id is still accepted. The old ids (overhaul, capture, pipeline) live on only in LEGACY_PLAN_NAMES,
 * for renewal emails and the webhook on subscriptions bought before the pivot.
 *
 * Amounts come from src/lib/tiers.ts PLAN_AMOUNTS. Nothing here is sold from the website:
 * there is no checkout id and no Stripe price. Paid plans are bought after a call, from a payment link
 * sent with a written scope (docs/retainer-scope-template.md). PLAN_MATRIX sets the packages side by side (no page renders it since /packages was removed on 19 Dec 2026).
 */
import { freeCheckLive, SCORECARD_NAME } from "./freeCheck";
import { DEFAULT_TARGET, WINDOW_DAYS } from "./founding";
import { SERVICE_TYPE, SITE, SITE_URL } from "./site";
import { PLAN_AMOUNTS, formatAud, type Faq } from "./tiers";

/** Where a plan Offer points. /packages is gone and redirects here; /services is the page that replaced it. */
export const PRICING_PATH = "/services";
export const PRICING_TITLE = "Packages for Booked Quote Visits";
export const PRICING_DESCRIPTION =
  "Three month-to-month packages for solar, battery and HVAC installers. Free until 10 booked quote visits are counted. No fee per kW, lead or visit.";
/** Where a package price is said instead of a number (owner decision 17 Dec 2026). Shown on each card and in the cost FAQ. */
export const PRICE_SCOPE_LINE = "Price set in your written scope, after your free Scorecard and a call. You see it in writing before the trial starts.";

/** Names of the plans sold before the 16 Dec 2026 pivot. Internal only: renewal emails and the webhook on old subscriptions. Never on a public page. */
export const LEGACY_PLAN_NAMES = { overhaul: "Stop the Leaks", capture: "Local Growth", pipeline: "Full Pipeline" } as const;

/**
 * Single switch for GST wording beside public prices (owner decision, 18 Dec 2026).
 * GrowVera is not registered for GST, so this is false and public price blocks show only AUD_NOTE.
 * The not-registered statement lives on the legal pages (/terms, /disclaimer) and the Stripe invoice footer only.
 * When GrowVera registers: set this to true, rewrite GST_LINE for registered status, and update
 * Terms clause 5, Disclaimer clause 7 and INVOICE_FOOTER in src/lib/checkout.ts.
 */
export const GST_REGISTERED = false;
/** The GST sentence. Shown beside public prices only when GST_REGISTERED is true (it must be rewritten at registration) and kept for client paperwork. */
export const GST_LINE = "Prices are in Australian dollars. GrowVera isn't registered for GST, so the price shown is what you pay.";
/** The currency sentence alone, shown beside public prices while GST_REGISTERED is false. */
export const AUD_NOTE = "Prices are in Australian dollars.";
/** What a public price block says about currency and tax: GST_LINE once registered, otherwise AUD_NOTE only. */
export const PRICE_NOTE = GST_REGISTERED ? GST_LINE : AUD_NOTE;
export const CANCEL_LINE = "A cancellation takes effect at the end of the month you have paid for, once any minimum term is over.";

export const ACL_LINE = "ACL rights apply";
export const NO_OUTCOME_LINE = "We do not guarantee more enquiries, more installs or a place in any search or AI answer.";
export const SCOPE_LINE = "Scope agreed in writing before any work starts";
// Terms clause 3: nothing is published or sent without the client's written approval of the exact wording.
export const APPROVAL_LINE = "Nothing published for your business until you approve the exact wording in writing";

/**
 * The free trial, as an entry line above the packages (Terms clause 20). Not a plan id.
 * Built from the founding constants in src/lib/founding.ts (DEFAULT_TARGET, WINDOW_DAYS).
 */
export const TRIAL_LINE = `Free trial: nothing is paid for our work until ${DEFAULT_TARGET} booked quote visits are counted in ${WINDOW_DAYS} days. It runs at the Booked level of service.`;
export const TRIAL_NOT_PROMISE_LINE = `${DEFAULT_TARGET} is the target, not a promise. We do not guarantee any number of visits or jobs.`;

/** What every package has (pivot brief section 2.2, "Every tier also has"). */
export const EVERY_TIER_LINES: readonly string[] = [
  "Your own Meta ad account, page, Instant Form and booking calendar, written into the terms",
  "Instant email reply with a booking link",
  "Cal.com reminders",
  "A live count page of booked visits",
  "Month to month, with no setup fee and no fee per kW, lead or visit",
  "Basem directly, with no account-manager layer",
];

/** Said once, in the "Every package also has" block (the old /packages page). Not repeated in the cards or the comparison table. */
export const SHARED_TERMS: readonly string[] = [...EVERY_TIER_LINES, SCOPE_LINE, APPROVAL_LINE];

export type PlanId = "free" | "booked" | "booked_plus" | "booked_ultra";
export type PlanCta = "free-check" | "book";
export type PlanPrice = { kind: "free" } | { kind: "monthly"; amount: number; minMonths: number };

/** Flat pricing (owner decision 15 Dec 2026). Said once, in the ladder and on /book. */
export const FLAT_PRICE_LINE = "One flat monthly price. No fee per kW, per kWh, per lead or per booked job.";
export const AD_SPEND_LINE = "Ad spend, if any, goes straight from you to Google or Meta, never through us.";
/** Not shown on public pages since 17 Dec 2026 (no prices on the site). Kept for paperwork. */
export const FROM_LINE = "Monthly prices are starting prices. If your scope needs more, such as extra lead sources or regions, the price is agreed in writing before you pay.";
/** Past-customer messages: express consent only until the lawyer review (owner decision D5, 15 Dec 2026: deferred until 7 paying clients).
 * Not shown on public pages while past-customer offers are off the packages (17 Dec 2026). */
export const CONSENT_LINE = "Messages to past customers go only to people who have said yes to hearing from you.";

/** Who the plans are not for. Rendered by no page now. */
export const NOT_FOR: readonly string[] = [
  "National brands with their own call centre",
  "Anyone who wants a promise of more installs",
];

export interface PublicPlan {
  id: PlanId;
  /** Public name. */
  name: string;
  /** URL value for /book?plan=. Public; the id stays internal. */
  slug: string;
  price: PlanPrice;
  /** One line: what the plan is for. */
  who: string;
  /** One line for the home strip. */
  summary: string;
  /** One plain line under the plan name on the plan card (/book). "" for the free Scorecard. */
  tagline: string;
  /** Up to five short bullets on the plan card. The full list sits behind "Everything included". */
  highlights: readonly string[];
  /** What the plan delivers, beyond EVERY_TIER_LINES. Empty for the free Scorecard. */
  deliverables: readonly string[];
  /** Included in the background, not the headline work. Empty for every plan today. */
  background: readonly string[];
  /** Approved sentence for this plan (src/lib/claims.ts APPROVED_SENTENCES). "" when there is none. */
  onTime: string;
  /** Delivery window sentence. "" when there is none. */
  delivery: string;
  /** Short label for table columns and buttons. */
  short: string;
  /** Things people ask about that this plan does not include. */
  notIncluded?: readonly string[];
  /** "What you get": true today, no conditional hedging. */
  includes: readonly string[];
  /** "How it works": how the plan is bought or arranged. */
  how: readonly string[];
  cta: PlanCta;
}

const BOOKED_NAME = "Booked";
const BOOKED_PLUS_NAME = "Booked Plus";
const BOOKED_ULTRA_NAME = "Booked Ultra";
const minMonths = PLAN_AMOUNTS.minMonths;

export const MIN_TERM_LINE = `All three packages are month to month, with no minimum term. ${CANCEL_LINE}`;
/** One plan's term, for that client's own paperwork (the onboarding pack). Public pages use MIN_TERM_LINE. */
export function planTermLine(id: PlanId): string {
  const plan = PUBLIC_PLANS.find((p) => p.id === id);
  if (!plan || plan.price.kind !== "monthly") return "";
  return "Your plan runs month to month from the first payment, with no minimum term. A cancellation takes effect at the end of the month you have paid for.";
}

/** Sentences the monthly packages share beyond the lists above. None today: no delivery window or guarantee is published. */
export const MONTHLY_SHARED_LINES: readonly string[] = [];

const retainerHow: readonly string[] = [
  `Talk to ${SITE.founderFirstName} first`,
  "Paid monthly by card from a payment link sent with the scope",
];

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    id: "free",
    name: SCORECARD_NAME,
    slug: "scorecard",
    short: "Scorecard",
    tagline: "",
    highlights: [],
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
      "A short list of the top fixes",
      `An optional first call with ${SITE.founderFirstName}`,
    ],
    how: ["Send your business name and suburb", "Checked by Basem, then emailed"],
    cta: "free-check",
  },
  {
    id: "booked",
    name: BOOKED_NAME,
    slug: "booked",
    short: BOOKED_NAME,
    tagline: "Facebook and Instagram ads for one trade in one area. Every enquiry gets your booking link.",
    highlights: [
      "1 ad campaign on Facebook and Instagram, run in your own ad account",
      "Launched with 3 ads, then 2 new ads a month",
      "Booking link sent to every enquiry, and reminders before each visit",
      "Monthly 1-page report: spend, leads, visits booked and cost per visit",
      "A test enquiry each month, to check your reply still works",
    ],
    price: { kind: "monthly", amount: PLAN_AMOUNTS.booked, minMonths },
    deliverables: [
      "Meta ads on Facebook and Instagram, run in your own ad account",
      "1 trade and 1 service area, as 1 campaign",
      "3 ads at launch, then 2 new ads a month",
      "An instant email reply to every enquiry, with your booking link",
      "Email reminders before each visit",
      "A monthly 1-page report: spend, leads, booked visits and cost per booked visit",
      "A test enquiry each month through your enquiry path",
    ],
    background: [],
    onTime: "",
    delivery: "",
    who: "For installers who want booked quote visits for one trade in one service area.",
    summary: "Facebook and Instagram ads for one trade in one service area, with an instant reply, reminders before each visit and a monthly report.",
    includes: [],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "booked_plus",
    name: BOOKED_PLUS_NAME,
    slug: "booked-plus",
    short: BOOKED_PLUS_NAME,
    tagline: "Up to 3 campaigns, more new ads and a weekly look at your numbers.",
    highlights: [
      `Everything in ${BOOKED_NAME}`,
      "Up to 3 ad campaigns, one per trade or area",
      "4 new ads a month",
      "A review request to each customer after their install",
      "Weekly numbers email and a monthly call",
    ],
    price: { kind: "monthly", amount: PLAN_AMOUNTS.booked_plus, minMonths },
    deliverables: [
      `Everything in ${BOOKED_NAME}`,
      "Up to 3 trades or areas, each as its own campaign",
      "4 new ads a month",
      "A review request after each install",
      "A weekly numbers email and a monthly call",
    ],
    background: [],
    onTime: "",
    delivery: "",
    who: "For installers who want ads for up to 3 trades or areas, with review requests and a monthly call.",
    summary: `Everything in ${BOOKED_NAME}, with up to 3 trades or areas, 4 new ads a month, review requests and a weekly numbers email.`,
    includes: [],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "booked_ultra",
    name: BOOKED_ULTRA_NAME,
    slug: "booked-ultra",
    short: BOOKED_ULTRA_NAME,
    tagline: "Every trade and area in your scope, a new landing page each month and cost per job won.",
    highlights: [
      `Everything in ${BOOKED_PLUS_NAME}`,
      "Ad campaigns for every trade and area in your scope",
      "6 or more new ads and 1 landing page a month",
      "Cost per job won for each lead source, so you can see which ones pay",
      "Fortnightly calls with Basem",
    ],
    price: { kind: "monthly", amount: PLAN_AMOUNTS.booked_ultra, minMonths },
    deliverables: [
      `Everything in ${BOOKED_PLUS_NAME}`,
      "Every trade and area in the scope, each as its own campaign",
      "6 or more new ads a month",
      "1 landing page a month",
      "Cost per job won, by lead source",
      "Fortnightly calls",
    ],
    background: [],
    onTime: "",
    delivery: "",
    who: "For installers who want every trade and area in their scope covered, with cost per job won for each lead source.",
    summary: `Everything in ${BOOKED_PLUS_NAME}, with every trade and area in the scope, 6 or more new ads and 1 landing page a month, cost per job won and fortnightly calls.`,
    includes: [],
    how: retainerHow,
    cta: "book",
  },
];

/** Public plan names by id, one source for other modules instead of hard-coding them. */
export const PLAN_NAMES: Readonly<Record<PlanId, string>> = Object.fromEntries(PUBLIC_PLANS.map((p) => [p.id, p.name])) as Record<PlanId, string>;

export function getPlan(id: PlanId): PublicPlan {
  return PUBLIC_PLANS.find((p) => p.id === id)!;
}

/** The three paid plans, in ladder order: Booked, Booked Plus, Booked Ultra. */
export const PAID_PLANS: readonly PublicPlan[] = PUBLIC_PLANS.filter((p) => p.price.kind !== "free");

/** The big number: "$0", "$990", "$1,650". */
export function planPriceLabel(plan: PublicPlan): string {
  if (plan.price.kind === "free") return formatAud(0);
  return formatAud(plan.price.amount);
}

/** The small words next to the big number. */
export function planPriceNote(plan: PublicPlan): string {
  if (plan.price.kind === "free") return "Free";
  return plan.price.minMonths > 0 ? `a month · ${plan.price.minMonths}-month minimum` : "a month · month to month";
}

/** A plan's starting price ("from $990 a month"). Internal only since 17 Dec 2026: the audit report and paperwork. Never on a public page. */
export function planPriceFrom(plan: PublicPlan): string {
  return plan.price.kind === "monthly" ? `from ${planPriceLong(plan)}` : planPriceLong(plan);
}

/** Scope bands: pick by how many trades and areas. Internal only (it carries prices). */
export function sizeBands(): readonly { size: string; plan: string; price: string }[] {
  const booked = getPlan("booked");
  const plus = getPlan("booked_plus");
  const ultra = getPlan("booked_ultra");
  return [
    { size: "1 trade, 1 service area", plan: booked.name, price: planPriceFrom(booked) },
    { size: "Up to 3 trades or areas", plan: plus.name, price: planPriceFrom(plus) },
    { size: "Every trade and area in the scope", plan: ultra.name, price: planPriceFrom(ultra) },
  ];
}

/** "$0", "$990 a month": the price in one label, for tables and strips. */
export function planPriceLong(plan: PublicPlan): string {
  if (plan.price.kind === "monthly") return `${planPriceLabel(plan)} a month`;
  return planPriceLabel(plan);
}

/** Button words per paid plan, so three cards never repeat the same label. */
const PLAN_CTA_LABEL: Record<Exclude<PlanId, "free">, string> = {
  booked: "Book a Booked call",
  booked_plus: "Book a Booked Plus call",
  booked_ultra: "Book a Booked Ultra call",
};

/**
 * Which value the site writes into /book?plan= and data-plan-card: the readable slug. /book keys its plan
 * names with bookPlanNames() (slug and id), and planFromParam accepts both.
 */
export const PLAN_PARAM: "slug" | "id" = "slug";

/** The /book?plan= value for a plan, per PLAN_PARAM. */
export function planParam(plan: PublicPlan): string {
  return PLAN_PARAM === "slug" ? plan.slug : plan.id;
}

/** The paid plan a /book?plan= value names (slug first, then the id), or null. Old pre-pivot slugs name no plan. */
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

/** One row of the plan comparison: a value per plan, in PUBLIC_PLANS order. "tick" and "dash" render as icons. */
export interface MatrixRow { label: string; values: readonly [string, string, string, string] }
export interface MatrixGroup { title: string; rows: readonly MatrixRow[] }

/**
 * Side by side: only what differs between plans. What every package shares is in SHARED_TERMS and MIN_TERM_LINE,
 * and each plan's own work list is on its card, so neither is repeated here.
 */
export const PLAN_MATRIX: readonly MatrixGroup[] = [
  {
    title: "Ads and reach",
    rows: [
      { label: "Campaigns", values: ["dash", "1 trade, 1 area", "Up to 3, one per trade or area", "Every trade and area in scope"] },
      { label: "New ads a month", values: ["dash", "3 at launch, then 2", "4", "6 or more"] },
      { label: "Landing pages", values: ["dash", "dash", "dash", "1 a month"] },
    ],
  },
  {
    title: "Reviews and reporting",
    rows: [
      { label: "Review request after install", values: ["dash", "dash", "tick", "tick"] },
      { label: "Report", values: ["dash", "Monthly, 1 page", "Weekly email", "Weekly email"] },
      { label: "Cost per job won by lead source", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: `Time with ${SITE.founderFirstName}`,
    rows: [
      { label: "Calls", values: ["Optional first call", "dash", "Monthly", "Fortnightly"] },
    ],
  },
];

/** What /audit says about the packages. Not a buy button. */
export function ladderSummary(): string {
  const [, booked, plus, ultra] = PUBLIC_PLANS;
  return [
    `After your Scorecard, the free trial comes first. ${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE}`,
    `Then ${booked.name}, ${plus.name} or ${ultra.name}, each priced in your written scope. ${MIN_TERM_LINE}`,
    `None of these is sold from this website. Talk to ${SITE.founderFirstName} first; the scope is agreed in writing before you pay.`,
  ].join(" ");
}

/** What we do not promise. Rendered as one FAQ answer. */
export const BILLING_NOTES: readonly string[] = [
  NO_OUTCOME_LINE,
  TRIAL_NOT_PROMISE_LINE,
  "The Scorecard times one test enquiry only if you tick the box and agree to it.",
  "Basem reads every Scorecard before it is emailed.",
  "Australian Consumer Law rights apply.",
];

export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "How much does it cost?",
    a: `The Scorecard is free. ${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE} After that, each package is priced to your trades and areas: ${PRICE_SCOPE_LINE}`,
  },
  {
    q: "Who pays for the ads?",
    a: `You do, straight to Meta, from your own ad account. Ad money never passes through us. ${AD_SPEND_LINE}`,
  },
  {
    q: "Which package fits?",
    a: `Pick by how many trades and areas you want covered. ${BOOKED_NAME} is 1 trade in 1 area. ${BOOKED_PLUS_NAME} is up to 3, each as its own campaign, with review requests and a monthly call. ${BOOKED_ULTRA_NAME} covers every trade and area in your scope, adds a landing page a month and shows cost per job won for each lead source.`,
  },
  {
    q: "Do you charge per kW, per kWh or per lead?",
    a: `No. ${FLAT_PRICE_LINE} ${AD_SPEND_LINE}`,
  },
  {
    q: "Is there a lock-in or a setup fee?",
    a: `No setup fee. ${MIN_TERM_LINE}`,
  },
  {
    q: "How do I cancel a monthly package?",
    a: `Email ${SITE.email} and name the package. It ends when the month you have paid for ends.`,
  },
  { q: "What don't you promise?", a: BILLING_NOTES.join(" ") },
];

export function publicLadderText(): string {
  const plans = PUBLIC_PLANS.map((plan) =>
    [
      plan.name,
      plan.price.kind === "free" ? "Free" : PRICE_SCOPE_LINE,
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
  return [PRICING_DESCRIPTION, PRICE_NOTE, CANCEL_LINE, TRIAL_LINE, TRIAL_NOT_PROMISE_LINE, ...EVERY_TIER_LINES, FLAT_PRICE_LINE, AD_SPEND_LINE, PRICE_SCOPE_LINE, ...NOT_FOR, ladderSummary(), MIN_TERM_LINE, ...plans, ...faqs].join("\n");
}

/**
 * The packages page, its paid plans as Service (no Offer or price: none is shown on the page) and its FAQ.
 * No review or rating markup.
 */
export function pricingStructuredData() {
  // SERVICE_TYPE is the one site-wide value in src/lib/site.ts; scripts/pricing-check.ts asserts every Service uses it.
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
      // The free Scorecard is the global Service `${SITE_URL}/#service` (src/lib/site.ts), which already carries its $0 Offer.
      // Reference it here instead of emitting a second Service for the same product.
      { "@id": `${SITE_URL}/#service` },
      ...PAID_PLANS.map((plan) => ({
        "@type": "Service",
        "@id": `${SITE_URL}${PRICING_PATH}#service-${plan.slug}`,
        name: plan.name,
        description: plan.tagline || plan.who,
        serviceType: SERVICE_TYPE,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "Australia" },
        url: `${SITE_URL}${PRICING_PATH}`,
      })),
      {
        "@type": "FAQPage",
        mainEntity: PRICING_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}
