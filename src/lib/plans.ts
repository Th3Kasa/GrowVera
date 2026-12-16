/**
 * Public wording for the price ladder (pivot, owner decisions 16 Dec 2026: booked quote visits from
 * Meta ads in the installer's own ad account; the installer pays Meta directly).
 * Free Scorecard $0 · free 10-visit trial (an entry line, not a plan) ·
 * Booked from $990 a month · Booked Plus from $1,650 a month · Booked Ultra from $2,950 a month.
 * All three packages are month to month, with no minimum term, no setup fee and no fee per kW, lead or visit.
 * Plan ids: free, booked, booked_plus, booked_ultra. Public URLs use the slug (/book?plan=booked-plus);
 * the id is still accepted. The old ids (overhaul, capture, pipeline) live on only in LEGACY_PLAN_NAMES,
 * for renewal emails and the webhook on subscriptions bought before the pivot.
 *
 * Amounts come from src/lib/tiers.ts PLAN_AMOUNTS. Nothing here is sold from the website:
 * there is no checkout id and no Stripe price. Paid plans are bought after a call, from a payment link
 * sent with a written scope (docs/retainer-scope-template.md). PLAN_MATRIX sets the packages side by side for /pricing.
 */
import { freeCheckLive, SCORECARD_NAME } from "./freeCheck";
import { DEFAULT_TARGET, WINDOW_DAYS } from "./founding";
import { SITE, SITE_URL } from "./site";
import { PLAN_AMOUNTS, formatAud, type Faq } from "./tiers";

export const PRICING_PATH = "/pricing";
export const PRICING_TITLE = "Pricing for Booked Quote Visits";
export const PRICING_DESCRIPTION =
  "Free until 10 booked quote visits are counted, then three monthly packages from $990 in AUD. Month to month. No fee per kW, lead or visit.";

/** Names of the plans sold before the 16 Dec 2026 pivot. Internal only: renewal emails and the webhook on old subscriptions. Never on a public page. */
export const LEGACY_PLAN_NAMES = { overhaul: "Stop the Leaks", capture: "Local Growth", pipeline: "Full Pipeline" } as const;

/** The GST sentence on /pricing (owner, 16 Dec 2026: no "no GST added" label on each price). */
export const GST_LINE = "Prices are in Australian dollars. GrowVera isn't registered for GST, so the price shown is what you pay.";
/** The currency sentence alone, for pages that show a "$" figure but not the full GST_LINE. Derived so the wording cannot drift. */
export const AUD_NOTE = GST_LINE.split(". ")[0] + ".";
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

/** Said once, in the "Every paid plan" block on /pricing. Not repeated in the cards or the comparison table. */
export const SHARED_TERMS: readonly string[] = [...EVERY_TIER_LINES, SCOPE_LINE, APPROVAL_LINE];

export type PlanId = "free" | "booked" | "booked_plus" | "booked_ultra";
export type PlanCta = "free-check" | "book";
export type PlanPrice = { kind: "free" } | { kind: "monthly"; amount: number; minMonths: number };

/** Flat pricing (owner decision 15 Dec 2026). Said once, on /pricing and in the ladder. */
export const FLAT_PRICE_LINE = "One flat monthly price. No fee per kW, per kWh, per lead or per booked job.";
export const AD_SPEND_LINE = "Ad spend, if any, goes straight from you to Google or Meta, never through us.";
/** Monthly prices are starting prices; anything above is agreed in the written scope before payment. */
export const FROM_LINE = "Monthly prices are starting prices. If your scope needs more, the price is agreed in writing before you pay.";
/** Past-customer messages: express consent only until the lawyer review (owner decision D5, 15 Dec 2026: deferred until 7 paying clients). */
export const CONSENT_LINE = "Messages to past customers go only to people who have said yes to hearing from you.";

/** Who the plans are not for. Shown on /pricing. */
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
  /** One plain line under the plan name on the /pricing card. "" for the free Scorecard. */
  tagline: string;
  /** Up to five short bullets on the /pricing card. The full list sits behind "Everything included". */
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
      "Whether AI assistants name you for customer-style questions, as a bonus check",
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
    tagline: "Meta ads, an instant reply and a count of booked visits.",
    highlights: [
      "Meta ads on Facebook and Instagram",
      "1 trade and 1 service area",
      "2 new ads a month",
      "Reminders before each visit",
      "A monthly 1-page report",
    ],
    price: { kind: "monthly", amount: PLAN_AMOUNTS.booked, minMonths },
    deliverables: [
      "Meta ads (Facebook and Instagram)",
      "1 trade and 1 service area",
      "2 new ads a month",
      "Reminders before each visit",
      "A monthly 1-page report: spend, leads, booked visits and cost per booked visit",
    ],
    background: [],
    onTime: "",
    delivery: "",
    who: "For installers who want Meta ads, an instant reply and booked quote visits for one trade in one service area.",
    summary: "Meta ads for one trade in one service area, with an instant reply, reminders before each visit and a monthly report.",
    includes: [],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "booked_plus",
    name: BOOKED_PLUS_NAME,
    slug: "booked-plus",
    short: BOOKED_PLUS_NAME,
    tagline: "More campaigns, and a follow-up for every no-show.",
    highlights: [
      `Everything in ${BOOKED_NAME}`,
      "Retargeting of people who opened the form or visited",
      "Up to 3 trades or areas, each as its own campaign",
      "Every no-show gets a rebooking email",
      "A weekly numbers email and a monthly call",
    ],
    price: { kind: "monthly", amount: PLAN_AMOUNTS.booked_plus, minMonths },
    deliverables: [
      `Everything in ${BOOKED_NAME}`,
      "Meta ads, plus retargeting of people who opened the form or visited",
      "Up to 3 trades or areas, each as its own campaign",
      "4 new ads a month, tested weekly",
      "For HVAC: ready-made hot-day ads, switched on when a heatwave is forecast",
      "Every no-show gets a rebooking email",
      "Leads who don't book go on a daily call list with a script",
      "A review request after each install",
      "A weekly numbers email and a monthly call",
    ],
    background: [],
    onTime: "",
    delivery: "",
    who: "For installers who want more detailed work: up to 3 trades or areas, retargeting and follow-up of every no-show.",
    summary: `Everything in ${BOOKED_NAME}, with retargeting, up to 3 trades or areas, rebooking emails for no-shows, a daily call list and review requests.`,
    includes: [],
    how: retainerHow,
    cta: "book",
  },
  {
    id: "booked_ultra",
    name: BOOKED_ULTRA_NAME,
    slug: "booked-ultra",
    short: BOOKED_ULTRA_NAME,
    tagline: "Google and Meta ads, old quotes chased and cost per job won.",
    highlights: [
      `Everything in ${BOOKED_PLUS_NAME}`,
      "Meta and Google search ads",
      "Every trade and area in the scope",
      "Old quotes chased at 14, 30 and 60 days",
      "Cost per job won, by lead source",
    ],
    price: { kind: "monthly", amount: PLAN_AMOUNTS.booked_ultra, minMonths },
    deliverables: [
      `Everything in ${BOOKED_PLUS_NAME}`,
      "Meta and Google search ads",
      "Every trade and area in the scope",
      "6 or more new ads a month, plus 1 short video ad a month cut from your own job footage, and 1 landing page a month",
      "Old quotes chased at 14, 30 and 60 days",
      "Battery re-quotes before 1 Mar and 1 Apr 2027",
      "Offers to past customers who agreed to hear from you",
      "Every lead source (SolarQuotes, hipages, website, phone) gets the same first reply",
      "Cost per job won, by lead source",
      "Fortnightly calls",
    ],
    background: [],
    onTime: "",
    delivery: "",
    who: "For installers who want the most: every trade and area in the scope, Google and Meta ads and old quotes chased.",
    summary: `Everything in ${BOOKED_PLUS_NAME}, with Google search ads, every trade and area in the scope, video and landing pages, old-quote follow-up and cost per job won.`,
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

/** Public marketing label for a plan's price: monthly plans are starting prices ("from $990 a month"). Client paperwork uses planPriceLong. */
export function planPriceFrom(plan: PublicPlan): string {
  return plan.price.kind === "monthly" ? `from ${planPriceLong(plan)}` : planPriceLong(plan);
}

/** Custom band: not a plan id, no fixed price, so no Offer price in JSON-LD. */
export const CUSTOM_BAND = {
  name: "Custom",
  fit: "Several regions or brands",
  price: `from ${formatAud(PLAN_AMOUNTS.booked_ultra)} a month, quoted after a call`,
  who: `For installers with several regions or brands. Everything in ${BOOKED_ULTRA_NAME}, scoped to your business, month to month.`,
  raises: "What sets the quote: how many regions or brands, how many trades and how many lead sources.",
} as const;

/** Scope bands for /pricing and the home strip: pick by how many trades and areas, not by a sales pitch. */
export function sizeBands(): readonly { size: string; plan: string; price: string }[] {
  const booked = getPlan("booked");
  const plus = getPlan("booked_plus");
  const ultra = getPlan("booked_ultra");
  return [
    { size: "1 trade, 1 service area", plan: booked.name, price: planPriceFrom(booked) },
    { size: "Up to 3 trades or areas", plan: plus.name, price: planPriceFrom(plus) },
    { size: "Every trade and area in the scope", plan: ultra.name, price: planPriceFrom(ultra) },
    { size: "Several regions or brands", plan: CUSTOM_BAND.name, price: "quoted after a call" },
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

/** One row of the /pricing comparison: a value per plan, in PUBLIC_PLANS order. "tick" and "dash" render as icons. */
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
      { label: "Ad channels", values: ["dash", "Meta", "Meta, plus retargeting", "Meta and Google search"] },
      { label: "Trades and areas", values: ["dash", "1 trade, 1 area", "Up to 3, each its own campaign", "Every one in the scope"] },
      { label: "New ads a month", values: ["dash", "2", "4, tested weekly", "6 or more"] },
    ],
  },
  {
    title: "Getting homeowners to turn up",
    rows: [
      { label: "Rebooking email for every no-show", values: ["dash", "dash", "tick", "tick"] },
      { label: "Daily call list for leads who don't book", values: ["dash", "dash", "tick", "tick"] },
      { label: "Review request after each install", values: ["dash", "dash", "tick", "tick"] },
      { label: "Old-quote follow-up (14, 30, 60 days)", values: ["dash", "dash", "dash", "tick"] },
    ],
  },
  {
    title: `Numbers and time with ${SITE.founderFirstName}`,
    rows: [
      { label: "Reporting", values: ["dash", "Monthly 1-page report", "Weekly email", "Weekly email"] },
      { label: "Cost per job won", values: ["dash", "dash", "dash", "tick"] },
      { label: "Calls", values: ["Optional first call", "dash", "Monthly", "Fortnightly"] },
    ],
  },
];

/** What /audit says about the packages. Not a buy button. */
export function ladderSummary(): string {
  const [, booked, plus, ultra] = PUBLIC_PLANS;
  return [
    `After your Scorecard, the free trial comes first. ${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE}`,
    `Then ${booked.name} is ${planPriceFrom(booked)}, ${plus.name} is ${planPriceFrom(plus)} and ${ultra.name} is ${planPriceFrom(ultra)}. ${MIN_TERM_LINE}`,
    `None of these is sold from this website. Talk to ${SITE.founderFirstName} first; the scope is agreed in writing before you pay.`,
  ].join(" ");
}

/** What we do not promise. Rendered as one /pricing FAQ answer. */
export const BILLING_NOTES: readonly string[] = [
  NO_OUTCOME_LINE,
  TRIAL_NOT_PROMISE_LINE,
  "Australian Consumer Law rights apply.",
];

// Answers follow the pivot brief (sections 1, 2.2 and 6) and Terms clauses 6(d) and 20(b) to (k).
// Terms 20(a), (e) and (f) still name the old plans, so the "after 10" answer says only what the brief says.
export const PRICING_FAQS: readonly Faq[] = [
  {
    q: "What counts as a booked quote visit?",
    a: "A homeowner responds to a Facebook or Instagram ad we run for you and books a time for you to visit and quote. It is booked through the booking set-up we install, for a service and area named in your written scope. It counts once it is made and the homeowner has not cancelled before the visit. A homeowner who does not turn up still counts. A repeat booking for the same person or property does not count. Neither does a booking outside your trade or area, or one you show us is fake. You can see the count at any time.",
  },
  {
    q: "Who pays Meta?",
    a: `You do, straight to Meta, from your own ad account. It never passes through us and we do not mark it up. It is owed to Meta whatever the result. The budget is agreed in your written scope. ${AD_SPEND_LINE}`,
  },
  {
    q: "What happens after 10?",
    a: `When the 10th booked quote visit is counted within the ${WINDOW_DAYS} days, we email you the count. You then move to one of the three monthly packages, at the monthly price agreed in writing. They are month to month, with no minimum term.`,
  },
  {
    q: "What if you don't get to 10?",
    a: `If fewer than ${DEFAULT_TARGET} are counted by the end of the ${WINDOW_DAYS} days, you owe us nothing for our work. The ad spend you paid Meta is still yours to pay. What we set up in your accounts stays yours.`,
  },
  {
    q: "How do I cancel a monthly package?",
    a: `Email ${SITE.email} and name the package. It ends when the month you have paid for ends. There is no exit fee.`,
  },
  {
    q: "Is the ad account mine?",
    a: "Yes. Your Meta ad account, Facebook page, Instagram account, calendar and booking tool stay yours, and so do the leads and bookings from your ads. We work through access you give us, and you can remove it at any time. We never buy, sell or share your leads.",
  },
  {
    q: "How much does it cost?",
    a: `The free Scorecard is ${planPriceLong(getPlan("free"))}. ${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE} After that, ${BOOKED_NAME} is ${planPriceFrom(getPlan("booked"))}, ${BOOKED_PLUS_NAME} is ${planPriceFrom(getPlan("booked_plus"))} and ${BOOKED_ULTRA_NAME} is ${planPriceFrom(getPlan("booked_ultra"))}. ${FLAT_PRICE_LINE} There is no setup fee.`,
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
  return [PRICING_DESCRIPTION, GST_LINE, CANCEL_LINE, TRIAL_LINE, TRIAL_NOT_PROMISE_LINE, ...EVERY_TIER_LINES, FLAT_PRICE_LINE, AD_SPEND_LINE, FROM_LINE, CONSENT_LINE, ...NOT_FOR, ladderSummary(), MIN_TERM_LINE, ...plans, custom, ...faqs].join("\n");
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
        offers: offer(plan),
      })),
      {
        "@type": "FAQPage",
        mainEntity: PRICING_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}
