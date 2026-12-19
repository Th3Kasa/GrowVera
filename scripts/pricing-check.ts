/**
 * Pricing ladder regressions, run by `npm run seo:check`.
 * Renders the services hub (/services), the six service pages, the home page, the audit page, /book and the footer
 * without booting Next. /packages and /pricing are gone (19 Dec 2026): both redirect to /services (next.config.ts).
 * Checkout stays limited to the existing full-audit offer,
 * and only while its flag is on (the rendered check is scripts/seo-html-check.mjs).
 *
 * Figure gate (owner rule 3: every public figure has a source): on the rendered
 * home, /services, each service page, /audit and /book every percentage and dollar amount must be the
 * free Scorecard's $0, a published statistic whose source link is on the same page, a
 * calculator default, preset, limit or output at those defaults, a form answer
 * band (src/lib/qualify.ts JOB_VALUES), or a number from the made-up sample data.
 *
 * No package prices (owner, 17 Dec 2026, Webco-style rebuild): Booked, Booked Plus and Booked
 * Ultra are priced in the written scope. Their amounts stay in src/lib/tiers.ts for billing only
 * and must not reach any public page, the public ladder text or the JSON-LD.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { APPROVED_SENTENCES, FOUNDER_PROFILE_URLS, findBannedClaims, findNamedBannedPhrases, formatClaimHits, visibleText } from "../src/lib/claims";
import { LEGAL_IDENTITY, PUBLIC_IDENTITY_LINE, SERVICE_TYPE, SITE, SITE_URL, structuredData } from "../src/lib/site";
import { SCORECARD_NAME } from "../src/lib/freeCheck";
import { PROOF } from "../src/content/proof";
import { FOUNDING_FREE_AUDITS, OFFERS, PLAN_AMOUNTS, getOffer } from "../src/lib/tiers";
import {
  CANCEL_LINE,
  GST_LINE,
  GST_REGISTERED,
  PRICE_SCOPE_LINE,
  MIN_TERM_LINE,
  LEGACY_PLAN_NAMES,
  TRIAL_LINE,
  TRIAL_NOT_PROMISE_LINE,
  PAID_PLANS,
  PLAN_MATRIX,
  PRICING_DESCRIPTION,
  PUBLIC_PLANS,
  SHARED_TERMS,
  PRICING_PATH,
  bookPlanNames,
  planParam,
  planFromParam,
  planPriceLabel,
  planPriceLong,
  planPriceFrom,
  FLAT_PRICE_LINE,
  pricingStructuredData,
  publicLadderText,
} from "../src/lib/plans";
import ServicesHubPage from "../src/app/services/page";
import ServicePage, { serviceLd } from "../src/components/services/ServicePage";
import PlanCards, { RECOMMENDED_PLAN_ID } from "../src/components/PlanCards";
import { SERVICES, SERVICES_HUB, SERVICE_NAMES, SERVICE_PATHS } from "../src/lib/services";
import { NAV_HREFS } from "../src/lib/navigation";
import AuditPage from "../src/app/audit/page";
import BookPage from "../src/app/book/page";
import Footer from "../src/components/Footer";
import TermsPage from "../src/app/terms/page";
import DisclaimerPage from "../src/app/disclaimer/page";
import HomeView from "../src/components/home/HomeView";
import { CHAT_SAMPLES, FICTIONAL_BUSINESSES, SAMPLE_BUSINESSES, SAMPLE_CAPTION, SCORECARD_SAMPLE, SEARCH_SAMPLE } from "../src/lib/samplePreview";
import { PUBLIC_STATS } from "../src/lib/publicStats";
import { COLD_PRESETS, JOB_PRESETS, STAKE_DEFAULTS, STAKE_LIMITS, estimateStakes } from "../src/lib/stakes";
import { JOB_VALUES } from "../src/lib/qualify";
import { freeCheckBandLine, freeCheckLive, freeCheckMethod } from "../src/lib/freeCheck";
import { CaseStudies, ClientLogos, Counters, FounderBio, FounderPhoto, LeadMagnet, PartnerBlock, Reviews, SocialLinks, Testimonials, VideoSlot } from "../src/components/proof/slots";

/** A claim that a person checks the free Scorecard by hand: true only while the free check is held. */
const BY_HAND_CLAIM = /check(?:s|ed)?\b[^.<]{0,80}\bby hand|by hand by Basem/i;

/** Prices and names that must not reach a public page while the audit is off or the old ladder is retired. */
const RETIRED_COPY = /\$79|\$149|\$249|\$250|\$537|\$590|\$790|Custom price|Several regions or brands|Contact us|\bManaged\b|Full AI Visibility Audit/;
/** Salary comparisons are held until quote chasing and speed-to-lead exist (owner decision 9 Dec 2026). */
const SALARY_COPY = /\bsalary\b|\baward wage|appointment setter|hire an admin/i;
/** Only the free Scorecard's "$0" may be shown publicly; package amounts stay in src/lib/tiers.ts. */
const PUBLIC_PRICES = ["$0"];
/** The paid package amounts, in every form they could render. None may reach a public page or the JSON-LD. */
const PAID_PRICE = /\$\s?(?:990|1,?650|2,?950)(?![\d,])/;
const PAID_PRICE_LD = /"price":\s*"?(?:990|1650|2950)\b/;
/** Names of the plans sold before 16 Dec 2026. None may appear on a public page. */
const LEGACY_NAMES = /Stop the Leaks|Local Growth|Full Pipeline|Enquiry Fix/;

/** The founding price (src/lib/tiers.ts FOUNDING_OFFER) must never reach a public page. */
const FOUNDING_PRICE = /(?<![\d.,])495(?![\d.,])/;

/** Escape text the way React renders it into HTML (an apostrophe becomes &#x27;). */
function htmlEscape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * The only "refund" wording a public page may carry: the approved sentences (src/lib/claims.ts
 * APPROVED_SENTENCES), and any refund phrase in the matrix (PLAN_MATRIX) or shared terms (SHARED_TERMS). Each is removed whole before the refund assertion. Nothing else is stripped.
 */
const REFUND_ALLOWED: readonly string[] = [
  ...APPROVED_SENTENCES,
  ...PLAN_MATRIX.flatMap((group) => group.rows.flatMap((row) => row.values)).filter((value) => /refund/i.test(value)),
  ...SHARED_TERMS.filter((item) => /refund/i.test(item)),
];

function stripAllowedRefunds(text: string): string {
  return REFUND_ALLOWED.reduce((out, phrase) => out.replace(new RegExp(escapeRegExp(phrase).replace(/ +/g, "\\s+"), "g"), " "), text);
}

function assertClean(label: string, html: string) {
  const banned = findBannedClaims(html, { engines: false });
  assert.deepEqual(banned, [], formatClaimHits(label, banned).join("\n"));
  const named = findNamedBannedPhrases(html);
  assert.deepEqual(named, [], formatClaimHits(label, named).join("\n"));
}

function assertNoRetiredCopy(label: string, html: string) {
  assert.doesNotMatch(html, RETIRED_COPY, `${label} shows retired pricing or copy`);
  assert.doesNotMatch(html, SALARY_COPY, `${label} makes a salary comparison`);
}

function oneH1(label: string, html: string) {
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${label}: one h1`);
}

// ---- Figure gate --------------------------------------------------------

const round2 = (n: number) => Math.round(n * 100) / 100;

/** "$1,350" → 1350, "$40k" → 40000, "44%" → 44. */
function numberOf(token: string): number {
  const thousands = /k$/i.test(token);
  const digits = Number(token.replace(/^A?\$\s?/, "").replace(/%$/, "").replace(/[,k]/gi, "").replace(/,$/, ""));
  return round2(thousands ? digits * 1000 : digits);
}

/** Every number the sample data shows, so a sample figure reads as allowed. */
function sampleNumbers(): number[] {
  const json = JSON.stringify({ SCORECARD_SAMPLE, CHAT_SAMPLES, SEARCH_SAMPLE });
  return [...json.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?![\w.])/g)].map((m) => round2(Number(m[0])));
}

/** Dollar and percent figures the pages may show, built from the code that produces them. */
function allowedFigures(pageHtml: string): { dollars: Set<number>; percents: Set<number> } {
  const dollars = new Set<number>();
  const percents = new Set<number>();
  // The free Scorecard's $0. Package prices are not shown publicly, so they are not allowed figures.
  for (const price of PUBLIC_PRICES) dollars.add(numberOf(price));
  // Published statistics: only when the source link is on the same page.
  for (const stat of PUBLIC_STATS) {
    if (!pageHtml.includes(stat.url)) continue;
    (stat.figure.includes("%") ? percents : dollars).add(numberOf(stat.figure));
  }
  // Calculator defaults, presets and limits (src/lib/stakes.ts).
  for (const value of [STAKE_DEFAULTS.jobValue, STAKE_DEFAULTS.costPerLead, STAKE_LIMITS.jobValue.min, STAKE_LIMITS.jobValue.max, STAKE_LIMITS.costPerLead.min, STAKE_LIMITS.costPerLead.max]) dollars.add(round2(value));
  for (const value of [STAKE_DEFAULTS.closeRate, STAKE_DEFAULTS.coldPct, ...COLD_PRESETS, STAKE_LIMITS.closeRate.min, STAKE_LIMITS.closeRate.max, STAKE_LIMITS.coldPct.max, STAKE_LIMITS.marginPct.min, STAKE_LIMITS.marginPct.max]) percents.add(round2(value));
  for (const preset of JOB_PRESETS) if (preset.jobValue != null) dollars.add(round2(preset.jobValue));
  // Calculator outputs at the defaults and at each preset (what the page shows before any input).
  for (const preset of JOB_PRESETS) {
    if (preset.jobValue == null) continue;
    const out = estimateStakes({ ...STAKE_DEFAULTS, jobValue: preset.jobValue });
    for (const v of [out.leadSpend, out.coldSpendPerMonth, out.coldSpendPerYear, out.coldRevenuePerMonth, out.coldRevenuePerYear, out.costPerSaleNow, out.costPerSaleAllWorked, out.coldGrossProfitPerMonth, out.coldGrossProfitPerYear]) {
      if (v == null) continue;
      dollars.add(round2(v));
      dollars.add(Math.round(v));
    }
  }
  // Form answer bands (src/lib/qualify.ts JOB_VALUES labels, e.g. "$2,000–10,000").
  for (const band of JOB_VALUES) for (const n of band.label.match(/\d[\d,]*/g) ?? []) dollars.add(numberOf(n));
  // Made-up sample data.
  for (const n of sampleNumbers()) {
    dollars.add(n);
    percents.add(n);
  }
  return { dollars, percents };
}

function figureGate(name: string, html: string) {
  // Visible text only: no scripts, no style attributes (bar widths are layout, not figures).
  const visible = visibleText(html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/\sstyle="[^"]*"/gi, " "));
  const allowed = allowedFigures(html);
  const failures: string[] = [];
  for (const m of visible.matchAll(/A?\$\s?\d[\d,]*(?:\.\d+)?k?/g)) {
    if (!allowed.dollars.has(numberOf(m[0]))) failures.push(`${name}: dollar figure "${m[0]}" has no source`);
  }
  for (const m of visible.matchAll(/\d+(?:\.\d+)?%/g)) {
    if (!allowed.percents.has(numberOf(m[0]))) failures.push(`${name}: percentage "${m[0]}" has no source`);
  }
  assert.deepEqual(failures, [], failures.join("\n"));
}

// ---- Checks ---------------------------------------------------------------

export function checkPricing(): void {
  assert.deepEqual(OFFERS.map((offer) => offer.id), ["mini", "audit"]);
  assert.equal(getOffer("monitor"), undefined);
  assert.equal(getOffer("build"), undefined);
  assert.equal(getOffer("managed"), undefined);
  // The paid audit stays in code (PAID_AUDIT_ENABLED, off by default) and is not on any public page.
  assert.equal(getOffer("audit")?.price, 537);
  // Owner decision 9 Dec 2026 (docs/deliverable-check.md): the public ladder.
  assert.deepEqual(PUBLIC_PLANS.map((plan) => plan.id), ["free", "booked", "booked_plus", "booked_ultra"]);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => plan.name), [SCORECARD_NAME, "Booked", "Booked Plus", "Booked Ultra"]);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => plan.slug), ["scorecard", "booked", "booked-plus", "booked-ultra"]);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => planPriceLabel(plan)), ["$0", "$990", "$1,650", "$2,950"]);
  assert.equal(planPriceLong(PUBLIC_PLANS[1]), "$990 a month");
  assert.equal(planPriceLong(PUBLIC_PLANS[2]), "$1,650 a month");
  assert.equal(planPriceLong(PUBLIC_PLANS[3]), "$2,950 a month");
  // Owner decision 16 Dec 2026: all three packages are month to month, no minimum term.
  assert.equal(PLAN_AMOUNTS.minMonths, 0);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => (plan.price.kind === "monthly" ? plan.price.minMonths : null)), [null, 0, 0, 0]);
  // Monthly prices are shown as starting prices on public pages.
  assert.equal(planPriceFrom(PUBLIC_PLANS[1]), "from $990 a month");
  assert.equal(planPriceFrom(PUBLIC_PLANS[2]), "from $1,650 a month");
  assert.equal(planPriceFrom(PUBLIC_PLANS[3]), "from $2,950 a month");
  assert.deepEqual(LEGACY_PLAN_NAMES, { overhaul: "Stop the Leaks", capture: "Local Growth", pipeline: "Full Pipeline" });
  // The free trial is an entry line, not a plan id, and never reads as a promise of 10.
  assert.match(TRIAL_LINE, /nothing is paid for our work until 10 booked quote visits are counted in 60 days/);
  assert.match(TRIAL_NOT_PROMISE_LINE, /target, not a promise/);
  assert.equal(FOUNDING_FREE_AUDITS, 10);
  assert.equal("yearly" in PLAN_AMOUNTS, false);
  assert.doesNotMatch(publicLadderText(), LEGACY_NAMES, "the public ladder names no old plan");
  assert.ok(PRICING_DESCRIPTION.length > 0 && PRICING_DESCRIPTION.length <= 160);
  assert.notEqual(PRICING_DESCRIPTION, SITE.description);
  assert.ok(PUBLIC_PLANS.every((plan) => plan.cta === "free-check" || plan.cta === "book"));
  assert.equal(LEGAL_IDENTITY.gstRegistered, false);
  assert.equal(LEGAL_IDENTITY.abn, SITE.abn);

  const ladder = publicLadderText();
  assert.doesNotMatch(ladder, PAID_PRICE, "the public ladder shows no package price");
  assert.ok(ladder.includes(PRICE_SCOPE_LINE), "the public ladder says prices are set in the written scope");
  assert.ok(ladder.includes(MIN_TERM_LINE), "ladder states the minimum term");
  assert.doesNotMatch(ladder, RETIRED_COPY);
  assert.doesNotMatch(ladder, /\$2,?490|\$790 a year|yearly/i);
  assert.doesNotMatch(stripAllowedRefunds(ladder), /refund|buy now|stripe|checkout/i);
  assert.doesNotMatch(ladder, FOUNDING_PRICE, "the founding price is not in the public ladder");
  assertClean("ladder text", ladder);

  const ld = JSON.stringify(pricingStructuredData());
  // No package price in the JSON-LD (17 Dec 2026): paid Services carry no Offer. Only the global Scorecard Service has its $0 Offer.
  type Offer = { name: string; price: string };
  type GraphNode = { "@id"?: string; "@type"?: string; name?: string; serviceType?: string; url?: string; offers?: Offer | Offer[] };
  const graph = pricingStructuredData()["@graph"] as GraphNode[];
  const services = graph.filter((n) => n["@type"] === "Service");
  // The free Scorecard is the global Service (src/lib/site.ts), referenced by @id here. No second Service carries its name.
  const scorecardId = `${SITE_URL}/#service`;
  assert.equal(services.some((n) => n.name === SCORECARD_NAME), false, "pricing JSON-LD has no Service named like the free Scorecard");
  assert.deepEqual(graph.filter((n) => n["@id"] === scorecardId), [{ "@id": scorecardId }], "pricing JSON-LD references the global Scorecard Service by @id only");
  // The global Scorecard Service carries the $0 Offer, at the visible free price.
  const scorecard = (structuredData()["@graph"] as GraphNode[]).find((n) => n["@id"] === scorecardId && n["@type"] === "Service")!;
  const scorecardOffers = scorecard.offers as Offer[];
  assert.ok(scorecardOffers.some((o) => o.name === SCORECARD_NAME && o.price === String(numberOf(planPriceLabel(PUBLIC_PLANS[0])))), "global Scorecard Service carries its $0 Offer");
  // Each paid Service has its own @id and the package name, links to PRICING_PATH (/services) and carries no Offer.
  // No page emits this graph since /packages was removed; it stays asserted so the data cannot leak a price if it is reused.
  assert.equal(PRICING_PATH, "/services");
  assert.deepEqual(services.map((n) => n["@id"]), PAID_PLANS.map((plan) => `${SITE_URL}${PRICING_PATH}#service-${plan.slug}`), "each paid Service has its @id");
  assert.deepEqual(services.map((n) => n.name), PAID_PLANS.map((plan) => plan.name), "paid Service names equal the public package names");
  assert.ok(services.every((n) => n.offers === undefined), "paid Services carry no Offer (no package price)");
  assert.ok(services.every((n) => n.url === `${SITE_URL}${PRICING_PATH}`), "paid Services link to /services");
  assert.doesNotMatch(ld, /"price"/, "pricing JSON-LD has no price at all");
  assert.doesNotMatch(JSON.stringify(structuredData()), PAID_PRICE_LD, "site JSON-LD has no package price");
  // One serviceType across the site's Scorecard Service and every paid Service.
  assert.equal(new Set([scorecard.serviceType, ...services.map((n) => n.serviceType)]).size, 1, "serviceType is identical across Services");
  // Slugs and legacy ids both resolve to the same paid plan, and the booking page names every one.
  const bookNames = bookPlanNames();
  for (const plan of PAID_PLANS) {
    assert.equal(planFromParam(plan.slug)?.id, plan.id, `/book?plan=${plan.slug} names ${plan.id}`);
    assert.equal(planFromParam(plan.id)?.id, plan.id, `/book?plan=${plan.id} (id) names ${plan.id}`);
    assert.equal(bookNames[plan.slug], plan.name, `booking page names ${plan.slug}`);
    assert.equal(bookNames[plan.id], plan.name, `booking page names ${plan.id}`);
  }
  assert.equal(ld.includes("AggregateRating"), false);
  assert.equal(ld.includes('"@type":"Review"'), false);
  assert.doesNotMatch(ld, /\b(79|149|249|250|537|590|790)\b/);

  // /pricing and /packages each go to /services in one permanent hop; /services itself no longer redirects (next.config.ts).
  const nextConfig = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  assert.match(nextConfig, /source:\s*"\/pricing",\s*destination:\s*"\/services",\s*permanent:\s*true/, "next.config.ts redirects /pricing to /services");
  assert.match(nextConfig, /source:\s*"\/packages",\s*destination:\s*"\/services",\s*permanent:\s*true/, "next.config.ts redirects /packages to /services");
  assert.doesNotMatch(nextConfig, /source:\s*"\/services"/, "/services is the hub and does not redirect");

  // Package content, asserted on the plan cards and the plan data (the /packages page that carried them is gone).
  const cards = renderToStaticMarkup(createElement(PlanCards));
  assertClean("plan cards", cards);
  assertNoRetiredCopy("plan cards", cards);
  assert.doesNotMatch(cards, PAID_PRICE, "plan cards show no package price");
  assert.doesNotMatch(cards, LEGACY_NAMES, "plan cards name no old plan");
  assert.doesNotMatch(cards, FOUNDING_PRICE, "plan cards do not show the founding price");
  assert.equal(cards.includes(htmlEscape(GST_LINE)), false, "plan cards have no GST line (no price is shown)");
  assert.doesNotMatch(stripAllowedRefunds(cards), /refund/i);
  assert.doesNotMatch(cards, /buy\.stripe\.com|Buy now|\/api\/checkout|id="full-audit"/);
  assert.doesNotMatch(cards, /make it good|credit that month|MORKOS|BASEM EZZAT/i);
  // Owner, 16 Dec 2026: Booked Plus carries the one Recommended pill.
  assert.equal(RECOMMENDED_PLAN_ID, "booked_plus");
  assert.equal((cards.match(/data-recommended=""/g) || []).length, 1, "one plan card carries the Recommended pill");
  assert.match(cards, /data-plan-card="booked-plus"[\s\S]*?data-recommended=""/, "the Recommended pill is on Booked Plus");
  for (const plan of PAID_PLANS) {
    assert.ok(plan.tagline && plan.highlights.length > 0 && plan.highlights.length <= 5, `${plan.name} has a tagline and up to five highlights`);
    for (const item of plan.highlights) assert.ok(cards.includes(htmlEscape(item)), `plan cards show highlight: ${item}`);
    for (const item of plan.deliverables) assert.ok(cards.includes(htmlEscape(item)), `plan cards show deliverable: ${item}`);
    for (const item of plan.background) assert.ok(cards.includes(htmlEscape(item)), `plan cards show background line: ${item}`);
    assert.ok(cards.includes(`href="/book?plan=${planParam(plan)}"`), `${plan.id} CTA names the plan on /book`);
    assert.ok(cards.includes(htmlEscape(plan.name)), `plan cards name ${plan.name}`);
  }
  // No package carries a delivery promise or an on-time line: none is approved (src/lib/claims.ts APPROVED_SENTENCES).
  for (const plan of PUBLIC_PLANS) assert.equal(plan.onTime + plan.delivery, "", `${plan.name} has no delivery promise`);
  assert.ok(MIN_TERM_LINE.includes(CANCEL_LINE), "the minimum-term line carries the cancellation line");
  assert.ok(FLAT_PRICE_LINE.length > 0 && PRICE_SCOPE_LINE.length > 0);
  // The matrix shows differences only and never restates a card bullet.
  for (const group of PLAN_MATRIX) for (const row of group.rows) {
    const cells = new Set(row.values.slice(1));
    assert.ok(cells.size > 1, `matrix row differs between paid plans: ${row.label}`);
    for (const plan of PAID_PLANS) for (const item of plan.deliverables) assert.notEqual(row.label, item, `matrix row restates a card bullet: ${item}`);
  }
  for (const item of SHARED_TERMS) assertClean("shared terms", item);
  assert.doesNotMatch(JSON.stringify([PLAN_MATRIX, SHARED_TERMS]), /20\+|AEO score|30\/60\/90|\bschema\b|crawler/i);
  assert.doesNotMatch(cards + JSON.stringify([PLAN_MATRIX, SHARED_TERMS]), /WordPress|schema snippets|email support|listings clean-up|pieces a month|readiness scan|monthly review call|implement the fixes|content plan|Q&A pack|available now|coming soon|dashboard|scheduler|tracked weekly/i);

  // ---- Services hub and the six service pages (the pages that replaced /packages) ----
  assert.deepEqual([SERVICES_HUB.path, ...SERVICES.map((s) => s.path)], [...SERVICE_PATHS], "SERVICE_PATHS lists the hub then every service page in order");
  assert.equal(SERVICES.length, 6, "six services");
  assert.deepEqual(Object.keys(SERVICE_NAMES), SERVICES.map((s) => s.slug), "SERVICE_NAMES covers every service");
  // The hub and each service page: same hygiene the packages page had (claims, retired copy, no price, no refund, one h1, figure gate, no GST).
  const servicePages: { name: string; path: string; html: string }[] = [
    { name: "services hub", path: SERVICES_HUB.path, html: renderToStaticMarkup(createElement(ServicesHubPage)) },
    ...SERVICES.map((service) => ({ name: `service page ${service.path}`, path: service.path, html: renderToStaticMarkup(createElement(ServicePage, { service })) })),
  ];
  for (const page of servicePages) {
    const { name, path, html } = page;
    assertClean(name, html);
    assertNoRetiredCopy(name, html);
    assert.doesNotMatch(html, PAID_PRICE, `${name} shows no package price`);
    assert.doesNotMatch(html, PAID_PRICE_LD, `${name} JSON-LD carries no package price`);
    assert.doesNotMatch(html, FOUNDING_PRICE, `${name} does not show the founding price`);
    assert.doesNotMatch(html, LEGACY_NAMES, `${name} names no old plan`);
    assert.doesNotMatch(html, /no GST added/i, `${name} has no per-price GST label`);
    assert.doesNotMatch(html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/\bex GST\b/g, " "), /GST/, `${name} has no GST wording (legal pages only)`);
    assert.doesNotMatch(stripAllowedRefunds(html), /refund/i, `${name} has no refund wording`);
    assert.doesNotMatch(html, /buy\.stripe\.com|Buy now|\/api\/checkout|id="full-audit"/, `${name} has no checkout link`);
    assert.doesNotMatch(html, /MORKOS|BASEM EZZAT/i, `${name} shows no legal name`);
    assert.doesNotMatch(html, /href="\/(?:packages|pricing)[#"?]/, `${name} links to a removed page`);
    assert.doesNotMatch(html, /\bCustom\b|[Ss]everal regions/, `${name} has no Custom plan or Several regions copy`);
    assert.match(html, />Talk to Basem(?:<svg[\s\S]*?<\/svg>)?<\/a>/, `${name} carries the Talk to Basem button`);
    assert.ok(html.includes(`href="${path === SERVICES_HUB.path ? "/book" : `/book?service=${path.split("/").pop()}`}"`), `${name} books with its service name`);
    oneH1(name, html);
    figureGate(path, html);
  }
  // Each service page emits one Service node: the site-wide serviceType, no Offer, no price, no rating or review.
  for (const service of SERVICES) {
    const ldJson = JSON.stringify(serviceLd(service));
    const ldGraph = serviceLd(service)["@graph"] as { "@type"?: string; "@id"?: string; serviceType?: string; url?: string; offers?: unknown }[];
    const ldServices = ldGraph.filter((n) => n["@type"] === "Service");
    assert.equal(ldServices.length, 1, `${service.path} emits one Service`);
    assert.equal(ldServices[0].serviceType, SERVICE_TYPE, `${service.path} Service uses the site-wide serviceType`);
    assert.equal(ldServices[0].url, `${SITE_URL}${service.path}`, `${service.path} Service links to its own page`);
    assert.equal(ldServices[0].offers, undefined, `${service.path} Service carries no Offer`);
    assert.doesNotMatch(ldJson, /"price"|"Offer"|AggregateRating|"@type":"Review"/, `${service.path} JSON-LD has no price, Offer or rating`);
    assertClean(`${service.path} JSON-LD`, ldJson);
  }
  assert.equal(new Set(SERVICES.map((s) => serviceLd(s)["@graph"].find((n: { "@type"?: string }) => n["@type"] === "Service")!.serviceType)).size, 1, "serviceType is identical across the six service pages");
  // The hub shows each service once, as a card linking to its page.
  const hubHtml = servicePages[0].html;
  for (const service of SERVICES) assert.ok(hubHtml.includes(`href="${service.path}"`), `hub links to ${service.path}`);
  assert.equal((hubHtml.match(/data-service-card/g) || []).length, SERVICES.length, "hub shows one card per service");
  assert.ok(hubHtml.includes('"@type":"CollectionPage"') && hubHtml.includes('"@type":"ItemList"'), "hub JSON-LD is a CollectionPage with an ItemList");
  assert.doesNotMatch(hubHtml.match(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? "", /"@type":"(?:Service|Offer)"/, "hub JSON-LD has no Service or Offer node");
  // The header menu links every nav page in the server HTML (see NAV_HREFS in src/lib/navigation.ts).
  assert.ok(NAV_HREFS.includes("/services") && SERVICES.every((s) => NAV_HREFS.includes(s.path)), "nav lists the hub and all six services");

  const home = renderToStaticMarkup(createElement(HomeView, { paidAudit: false }));
  // Home leads with the Founding Offer (owner, 16 Dec 2026); no package price anywhere. Each term of the deal must show.
  for (const term of ["$0", "paid straight to Meta", "The price we agreed at our first meeting", "You owe me nothing", "An honest video about how it went"]) assert.ok(home.includes(term), `home shows the offer term: ${term}`);
  assertNoRetiredCopy("home", home);
  // Homepage mocks (src/lib/samplePreview.ts): made-up names only, one caption each, and the numbers follow the sample's shape.
  const sampleNames = [
    ...Object.values(SAMPLE_BUSINESSES),
    ...Object.values(CHAT_SAMPLES).flatMap((c) => c.names.map((n) => n.name)),
    ...SEARCH_SAMPLE.results.map((r) => (r.url === FICTIONAL_BUSINESSES.tradeshortlist.domain ? FICTIONAL_BUSINESSES.tradeshortlist.name : (r.site ?? r.title.split(" | ")[0]))),
    SCORECARD_SAMPLE.business,
    ...SCORECARD_SAMPLE.google.map((g) => g.name),
  ];
  // One approved list (src/lib/samplePreview.ts FICTIONAL_BUSINESSES): coined names checked on the listed date; domains use the reserved .example TLD.
  const approved = Object.values(FICTIONAL_BUSINESSES);
  for (const name of sampleNames) assert.ok(approved.some((b) => b.name === name), `sample name is on the approved fictional list: ${name}`);
  for (const r of SEARCH_SAMPLE.results) {
    const b = approved.find((x) => x.domain === r.url);
    assert.ok(b, `sample URL is on the approved fictional list: ${r.url}`);
    assert.ok(r.title.includes(b.name), `sample URL ${r.url} sits with its own business name`);
  }
  for (const b of approved) {
    // A ".example" domain is allowed for a fictional name that is reserved for documentation (RFC 2606).
    assert.match(b.domain, /^[a-z]+\.(?:com\.au|example)$/, `approved domain is a plain .com.au or .example: ${b.domain}`);
    assert.match(b.checkedOn, /^\d{4}-\d{2}-\d{2}$/, `approved name has a check date: ${b.name}`);
    assert.doesNotMatch(b.name, /^(?:Sample|Example)\b/, `approved name reads like a normal business: ${b.name}`);
  }
  assert.equal(new Set(approved.map((b) => b.domain)).size, approved.length, "approved domains are unique");
  assert.ok(SEARCH_SAMPLE.results.length >= 3, "the search mock shows three results");
  // Scorecard sample (src/lib/samplePreview.ts SCORECARD_SAMPLE): one subject, numbers that agree with each other.
  const sc = SCORECARD_SAMPLE;
  assert.equal(sc.google.filter((g) => g.isSubject).length, 1, "exactly one Scorecard row is the subject");
  assert.equal(sc.google.find((g) => g.isSubject)?.name, sc.business, "the subject row is the sample business");
  assert.ok(!("ai" in sc), "the free Scorecard sample carries no AI answer");
  assert.ok(sc.google.every((g) => g.rating >= 0 && g.rating <= 5 && Number.isInteger(g.reviews) && g.reviews >= 0), "ratings are 0 to 5 and review counts are whole numbers");
  assert.ok(sc.enquiry.length >= 1 && sc.fixes.length >= 1, "the sample lists enquiry checks and fixes");
  assertClean("sample preview data", JSON.stringify({ SAMPLE_BUSINESSES, CHAT_SAMPLES, SEARCH_SAMPLE, SCORECARD_SAMPLE }));
  // Homepage figures (src/lib/publicStats.ts): each has a figure, a source, a date and an https link, and the home page shows it with that link.
  assert.ok(PUBLIC_STATS.length >= 1 && PUBLIC_STATS.length <= 4);
  for (const stat of PUBLIC_STATS) {
    assert.ok(stat.figure && stat.source && stat.date, `${stat.id} needs a figure, source and date`);
    assert.ok(/^https:\/\//.test(stat.url), `${stat.id} needs an https link`);
    assert.ok(home.includes(stat.figure), `home must show ${stat.figure}`);
    assert.ok(home.includes(`href="${stat.url}"`) && home.includes(stat.date), `home must show the source link and date for ${stat.id}`);
  }
  assertClean("public stats", JSON.stringify(PUBLIC_STATS));
  assertClean("home", home);
  // One mock on the home page (the ScorecardPeek beside the Scorecard form), with one caption, below the card.
  assert.equal((home.match(/data-sample-label/g) || []).length, 1, "every homepage mock carries one caption");
  assert.equal(home.split(SAMPLE_CAPTION).length - 1, 1, "the caption text reads once on each homepage mock");
  assert.equal(home.includes("Example only"), false, "the retired label is gone");
  assert.doesNotMatch(home, /refund/i);
  oneH1("home", home);
  // Home shows no plan price (the Founding Offer price is agreed at the first meeting), so no GST line there.
  figureGate("home", home);

  const audit = renderToStaticMarkup(createElement(AuditPage));
  assertClean("audit page", audit);
  assertNoRetiredCopy("audit page", audit);
  assert.doesNotMatch(audit, /refund/i);
  assert.match(audit, /<h1[^>]*>Get your free Scorecard<\/h1>/, "audit page H1 is the free Scorecard");
  assert.ok(audit.includes(htmlEscape(freeCheckBandLine())), "audit page shows the free check band line");
  if (freeCheckLive()) assert.doesNotMatch(audit, BY_HAND_CLAIM, "live: audit page never says the Scorecard is checked by hand");
  for (const item of freeCheckMethod()) assert.ok(audit.includes(htmlEscape(item)), `audit page lists the check: ${item}`);
  assert.doesNotMatch(audit.replace(/<script[\s\S]*?<\/script>/g, " "), /bonus AI|AI check|AI assistant answers|what AI assistants say/i, "audit page promises no AI check in the free Scorecard");
  assert.ok(audit.includes("We use your details only to prepare your Scorecard and reply to you. See our "), "audit page has the privacy sentence");
  assert.match(audit, /<a[^>]*href="\/privacy"[^>]*>Privacy Policy<\/a>\./, "audit page links the Privacy Policy");
  assert.ok(audit.includes("Paid work only starts after a written scope you agree to."), "audit page says paid work follows a written scope");
  assert.match(audit, /href="\/services"[^>]*>See the services</, "audit page links to the services page");
  assert.doesNotMatch(audit, /ACL rights apply|Prices have no GST|Talk to Basem first/, "audit page has no cold disclaimer or old price line");
  assert.doesNotMatch(audit, /buy\.stripe\.com|Buy now|id="full-audit"/);
  assert.doesNotMatch(audit, /WordPress|schema snippets|email support|listings clean-up|pieces a month|readiness scan|monthly call|implement the fixes|content plan|Q&A pack/i);
  oneH1("audit page", audit);
  figureGate("/audit", audit);

  const book = renderToStaticMarkup(createElement(BookPage));
  if (freeCheckLive()) {
    for (const [name, html] of [["home", home], ["book page", book]] as const) assert.doesNotMatch(html, BY_HAND_CLAIM, `live: ${name} never says the Scorecard is checked by hand`);
  }
  assertClean("book page", book);
  for (const plan of PAID_PLANS) {
    assert.equal(book.includes(`data-plan-card="${planParam(plan)}"`), false, `book page no longer shows the ${plan.name} card`);
    for (const item of plan.deliverables) assert.equal(book.includes(htmlEscape(item)), false, `book page stays light: no work list (${item})`);
  }
  for (const service of SERVICES) assert.ok(book.includes(`data-service-card="${service.path}"`), `book page shows the ${service.label} card`);
  assert.equal(book.includes('data-shared-terms'), false, "book page has no shared-terms block");
  assert.doesNotMatch(book, /no GST added/i, "book page has no per-price GST label");
  assertNoRetiredCopy("book page", book);
  assert.doesNotMatch(stripAllowedRefunds(book), /refund/i);
  oneH1("book page", book);
  figureGate("/book", book);

  const footer = renderToStaticMarkup(createElement(Footer));
  assertClean("footer", footer);
  assert.equal(PUBLIC_IDENTITY_LINE, "GrowVera, ABN 50 329 139 726");
  assert.match(footer, /Helping Australian Solar &amp; Battery and HVAC installers/);
  assert.match(footer, /© \d{4} GrowVera · ABN 50 329 139 726/);
  assert.doesNotMatch(footer, /Sole trader|sole trader|Not registered for GST|Online only|online only|No street address is published/);
  // The founder's own LinkedIn link is allowed, by its exact address only (src/lib/claims.ts, FOUNDER_PROFILE_URLS).
  assert.doesNotMatch(FOUNDER_PROFILE_URLS.reduce((html, url) => html.replaceAll(`href="${url}"`, ""), footer), /MORKOS|BASEM EZZAT|Business name registration not confirmed|registered business name/i);
  assert.match(footer, /href="\/services"/, "footer links to the services hub");
  for (const service of SERVICES) assert.match(footer, new RegExp(`href="${service.path}"`), `footer links to ${service.path}`);
  assert.doesNotMatch(footer, /href="\/(?:packages|pricing)"/, "footer no longer links to a removed page");
  assert.doesNotMatch(footer, /Sydney, Australia/);
  // The only phone allowed in the footer is the public business line (02 8776 6399, tel:+61287766399).
  // Any other tel: link fails, and so does any Australian mobile (04xx xxx xxx, +61 4xx, +614 forms).
  assert.doesNotMatch(footer.replace(/tel:\+61287766399/g, ""), /tel:/, "footer: the only tel: link allowed is the public business line");
  assert.doesNotMatch(footer, /04\d{2}\s?\d{3}\s?\d{3}|\+61\s?4\d{2}\s?\d{3}\s?\d{3}|\+?614\d{8}/, "footer: no Australian mobile number; the only allowed phone is the public business line");
  assert.doesNotMatch(footer, /#full-audit|\$149|\$250|\$537/);

  // Owner, 18 Dec 2026: GST status is stated on the legal pages only (and the invoice footer). No GST wording beside a public price.
  // While GST_REGISTERED is false, public price blocks show AUD_NOTE only. A competitor's "ex GST" lead price is not GrowVera's price and is allowed.
  const terms = renderToStaticMarkup(createElement(TermsPage));
  const disclaimer = renderToStaticMarkup(createElement(DisclaimerPage));
  assert.equal(GST_REGISTERED, false, "GST_REGISTERED is false while GrowVera is not registered for GST");
  assert.match(terms, /GrowVera is not registered for GST/, "/terms states that GrowVera is not registered for GST");
  assert.match(disclaimer, /GrowVera is not registered for GST/, "/disclaimer states that GrowVera is not registered for GST");
  assert.doesNotMatch(terms, /GST-free|Prices are GST-free/, "/terms no longer calls prices GST-free");
  for (const [name, html] of [["home", home], ["audit", audit], ["book", book], ["footer", footer], ...servicePages.map((p) => [p.name, p.html] as const)] as const) {
    const visible = html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/\bex GST\b/g, " ");
    assert.doesNotMatch(visible, /GST/, `${name} has no GST wording beside a price (legal pages only)`);
  }
  assert.doesNotMatch(publicLadderText().replace(/\bex GST\b/g, " "), /GST/, "the public ladder text has no GST wording");

  // The founding price and the package prices are never rendered publicly (src/lib/tiers.ts).
  for (const [name, html] of [["home", home], ["audit", audit], ["book", book], ["footer", footer], ...servicePages.map((p) => [p.name, p.html] as const)] as const) {
    assert.doesNotMatch(html.replace(/<script\b[\s\S]*?<\/script>/gi, " "), FOUNDING_PRICE, `${name} shows the founding price`);
    assert.doesNotMatch(html, PAID_PRICE, `${name} shows a package price`);
    assert.doesNotMatch(html, PAID_PRICE_LD, `${name} JSON-LD carries a package price`);
    assert.doesNotMatch(html, /href="\/(?:pricing|packages)[#"]/, `${name} still links to a removed page`);
  }

  for (const [name, node] of [
    ["ClientLogos", createElement(ClientLogos)],
    ["CaseStudies", createElement(CaseStudies)],
    ["Testimonials", createElement(Testimonials)],
    ["Reviews", createElement(Reviews)],
    ["Counters", createElement(Counters)],
    ["VideoSlot", createElement(VideoSlot)],
    ["LeadMagnet", createElement(LeadMagnet)],
    ["PartnerBlock", createElement(PartnerBlock)],
    ["FounderBio", createElement(FounderBio)],
  ] as const) {
    assert.equal(renderToStaticMarkup(node), "", `${name} must render nothing while proof data is empty`);
  }

  // Owner-supplied founder photo and LinkedIn (2026-12-12): render exactly what PROOF holds, nothing invented.
  const photoHtml = renderToStaticMarkup(createElement(FounderPhoto));
  assert.ok(PROOF.founderPhoto ? photoHtml.includes(`src="${PROOF.founderPhoto.src}"`) : photoHtml === "", "FounderPhoto must match PROOF.founderPhoto");
  const linksHtml = renderToStaticMarkup(createElement(SocialLinks));
  for (const link of PROOF.socialLinks) assert.ok(linksHtml.includes(`href="${link.href}"`), `SocialLinks must render ${link.label}`);
  if (PROOF.socialLinks.length === 0) assert.equal(linksHtml, "", "SocialLinks must render nothing while empty");

  console.log("pricing check passed");
}
