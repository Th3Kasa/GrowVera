import { readFileSync } from "node:fs";
/**
 * Rendered regression against a running `next start` or the vinext Worker build (`vite preview`).
 * Expects a production-like build (DEPLOY_ENV is not "preview"), built with the
 * same PUBLIC_ENGINES value this script sees. Run through tsx so it can share
 * the truthful-claims guard in src/lib/claims.ts:
 *
 *   npx tsx scripts/seo-html-check.mjs http://127.0.0.1:3456
 *
 * Also run it with the PAID_AUDIT_ENABLED value the server was built and
 * started with: the Full Audit button, price, JSON-LD offer, /buy redirect and
 * checkout 503 are checked against it.
 */
import { FOUNDER_PROFILE_URLS, findBannedClaims, findNamedBannedPhrases, formatClaimHits } from "../src/lib/claims.ts";
import { paidAuditEnabled } from "../src/lib/tiers.ts";
import { ANSWER_ENGINES } from "../src/lib/answerEngines.ts";
import { INDUSTRIES, RULES_SENTENCE, getIndustry } from "../src/lib/landing/industries.ts";
import { findClinicIssues } from "../src/lib/clinicRules.ts";
import { SAMPLE_CAPTION } from "../src/lib/samplePreview.ts";
import { AUD_NOTE } from "../src/lib/plans.ts";
import { SCORECARD_SAMPLE } from "../src/lib/samplePreview.ts";
import { industryPath } from "../src/lib/landing/industries.ts";
import { GUIDE_ROUTES, SERVICE_ROUTES } from "../src/lib/site.ts";
import { BLOG_POSTS, HAS_APPROVED_POST } from "../src/lib/blog.ts";
import { SERVICES, SERVICES_HUB } from "../src/lib/services.ts";
import { NAV_HREFS } from "../src/lib/navigation.ts";
import { visibleText } from "../src/lib/claims.ts";

/** Copy the pages in scope must not show. The retired Full AI Visibility Audit may not appear anywhere, /terms included (its clause was removed 10 Dec 2026). */
const RETIRED_COPY = [/\$537\b/, /Full AI Visibility Audit/, /clinic/i, /salon/i, /plumb/i, /sole trader/i, /not registered for GST/i];

const paidAudit = paidAuditEnabled();

const base = (process.argv[2] || "http://127.0.0.1:3456").replace(/\/$/, "");
const failures = [];

function fail(message) {
  failures.push(message);
}

function directives(content) {
  return content.split(",").map((part) => part.trim().toLowerCase()).filter(Boolean);
}

function robotsTags(html) {
  return [...html.matchAll(/<meta[^>]*name=["']robots["'][^>]*>/gi)].map((match) => {
    const content = match[0].match(/content=["']([^"']*)["']/i);
    return content ? content[1] : "";
  });
}

async function text(path, redirect = "follow") {
  const response = await fetch(base + path, { redirect });
  const body = await response.text();
  return { response, body };
}

function meta(html, attr, key) {
  const pattern = new RegExp(`<meta[^>]*${attr}=["']${key}["'][^>]*>`, "i");
  const tag = html.match(pattern);
  if (!tag) return null;
  const content = tag[0].match(/content=["']([^"']*)["']/i);
  return content ? content[1] : null;
}

function canonical(html) {
  const tag = html.match(/<link[^>]*rel=["']canonical["'][^>]*>/i);
  if (!tag) return null;
  const href = tag[0].match(/href=["']([^"']*)["']/i);
  return href ? href[1] : null;
}

function title(html) {
  const tag = html.match(/<title[^>]*>(.*?)<\/title>/i);
  return tag ? tag[1] : "";
}

async function expectIndexable(path, expectedCanonical) {
  const { response, body } = await text(path);
  if (response.status !== 200) fail(`${path} status ${response.status}`);
  const tags = robotsTags(body);
  if (tags.length !== 1) fail(`${path} robots tags ${JSON.stringify(tags)}`);
  const tokens = directives(tags[0] || "");
  if (!tokens.includes("index") || !tokens.includes("follow") || tokens.includes("noindex")) {
    fail(`${path} robots content ${tags[0]}`);
  }
  if (canonical(body) !== expectedCanonical) fail(`${path} canonical ${canonical(body)}`);
  const ogUrl = meta(body, "property", "og:url");
  if (ogUrl !== expectedCanonical) fail(`${path} og:url ${ogUrl}`);
  if (!meta(body, "property", "og:image")) fail(`${path} missing og:image`);
  if (!meta(body, "name", "twitter:image")) fail(`${path} missing twitter:image`);
  const head = body.match(/<head[\s\S]*?<\/head>/)?.[0] ?? "";
  if (head.includes("https://growvera.com.au/") || head.includes("https://growvera.com.au\"")) {
    fail(`${path} head still references the apex origin`);
  }
  const description = meta(body, "name", "description") || "";
  if (description.length === 0 || description.length > 160) fail(`${path} description length ${description.length}`);
  const pageTitle = title(body);
  if (pageTitle.includes("GrowVera | GrowVera")) fail(`${path} duplicated brand in title ${pageTitle}`);
  return body;
}

const home = await expectIndexable("/", "https://www.growvera.com.au");
if (!home.includes("Skip to content") || !home.includes('href="#content"') || !home.includes('id="content"')) {
  fail("homepage missing skip link");
}
// Owner, 16 Dec 2026: home shows "$" figures ($0 fee, a $10,000 example) with no GST line, so it states the currency once, by the first price.
if ((home.replace(/<script[\s\S]*?<\/script>/gi, " ").split(AUD_NOTE).length - 1) !== 1) fail(`home must state "${AUD_NOTE}" exactly once`);
const nav = home.match(/<nav[\s\S]*?<\/nav>/);
if (!nav || /opacity:\s*0/.test(nav[0])) fail("primary nav is hidden with opacity 0");
if ((home.match(/<main\b/gi) || []).length !== 1) fail("homepage main count");
if (!home.includes('lang="en-AU"')) fail("lang");
const jsonLd = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1]);
if (jsonLd.length !== 2) fail(`jsonld blocks ${jsonLd.length}`);
if (jsonLd[0] && (jsonLd[0].includes("FAQPage") || jsonLd[0].includes("AggregateRating"))) fail("unexpected schema type");
try {
  const nodes = JSON.parse(jsonLd[0])["@graph"];
  const graph = nodes.map((node) => node["@type"]).sort();
  if (JSON.stringify(graph) !== JSON.stringify(["Organization", "Service", "WebSite"])) fail(`schema types ${graph}`);
  const prices = (nodes.find((node) => node["@type"] === "Service")?.offers ?? []).map((offer) => offer.price);
  const expected = paidAudit ? ["0", "537"] : ["0"];
  if (JSON.stringify(prices) !== JSON.stringify(expected)) fail(`jsonld offer prices ${JSON.stringify(prices)}, expected ${JSON.stringify(expected)} (PAID_AUDIT_ENABLED ${paidAudit ? "on" : "off"})`);
  const faqLd = JSON.parse(jsonLd[1]);
  if (faqLd["@type"] !== "FAQPage") fail("home FAQ JSON-LD type");
  const asked = (faqLd.mainEntity ?? []).map((item) => item.name);
  // The home page's six questions (src/components/home/HomeView.tsx HOME_FAQS), all in the HTML and in FAQPage JSON-LD.
  const homeQs = [
    "Do I really pay nothing until you hit 10?",
    "What happens if you don't get me to 10?",
    "How much will you charge after 10?",
    "What counts as a booked quote visit?",
    "Are the leads shared with other installers?",
    "Why do you want a video?",
  ];
  if (JSON.stringify(asked) !== JSON.stringify(homeQs)) fail(`FAQPage questions ${JSON.stringify(asked)}`);
  for (const q of homeQs) if (!home.includes(q)) fail(`home HTML missing FAQ ${q}`);
} catch (error) {
  fail(`jsonld parse ${error}`);
}
// The header button is Talk to Basem (plan 2026-12-19); the old "Get my free Scorecard" header button was dropped.
if (!nav || !nav[0].includes(">Talk to Basem<")) fail("navbar button is not Talk to Basem");
if (nav && nav[0].includes("Get my free Scorecard")) fail("navbar still has the Get my free Scorecard button");
// The menu panels are in the server HTML (hidden until opened), so every nav link must be in the header markup.
for (const href of NAV_HREFS) if (!nav || !nav[0].includes(`href="${href}"`)) fail(`navbar missing ${href}`);
if (nav && /href="\/(?:how-we-check|seo-vs-ai-search)"/.test(nav[0])) fail("navbar still links to How It Works or SEO vs AI (moved to the footer)");
if (nav && /href="\/ai-visibility\/industries"/.test(nav[0])) fail("navbar still links to Industries (removed from the nav)");
if (!nav || !nav[0].includes('href="/book"')) fail("navbar missing the Talk to Basem link to /book");
if (nav && nav[0].includes("Free audit")) fail("navbar still says Free audit");

const audit = await expectIndexable("/audit", "https://www.growvera.com.au/audit");
// The services hub and the six service pages replaced /packages (19 Dec 2026). Each is checked like the old pricing page was.
const hub = await expectIndexable(SERVICES_HUB.path, `https://www.growvera.com.au${SERVICES_HUB.path}`);
const servicePages = [];
for (const service of SERVICES) servicePages.push([service.path, await expectIndexable(service.path, `https://www.growvera.com.au${service.path}`)]);
const pricingPages = [["/services", hub], ...servicePages];
const pricing = pricingPages.map(([, html]) => html).join("\n");
// /pricing and /packages are each one permanent hop to /services (next.config.ts), and /services itself does not redirect.
for (const old of ["/pricing", "/packages"]) {
  const response = await fetch(base + old, { redirect: "manual" });
  const to = response.headers.get("location") || "";
  if (![301, 308].includes(response.status) || new URL(to, base).pathname !== "/services") fail(`${old} is not a permanent redirect to /services: ${response.status} ${to}`);
}
const book = (await text("/book")).body;
// /book: one H1, the Pick a time link to the calendar, the calendar card's "Open calendar in new tab" link, and the loading skeleton in the calendar component.
if ((book.match(/<h1\b/g) || []).length !== 1 || !book.includes(">Talk to Basem</h1>")) fail("/book H1 is not Talk to Basem");
if (!book.includes('href="#book-call"') || !book.includes('id="book-call"')) fail("/book Pick a time link has no calendar target");
if (!book.includes("Open calendar in new tab")) fail('/book missing the "Open calendar in new tab" link');
if (!book.includes("Back to GrowVera")) fail("/book missing the back link to /");
if (!/<meta name="robots" content="noindex, follow"/.test(book)) fail("/book is not noindex, follow");
if (/<link rel="canonical"/.test(book)) fail("/book has a canonical link (robots-guard treats canonical pages as indexable)");
if (!book.includes("Times on the calendar are Sydney time.")) fail("/book does not say the calendar time zone");
if (!/data-calendar-skeleton/.test(readFileSync(new URL("../src/components/book/CalendarEmbed.tsx", import.meta.url), "utf8"))) fail("/book calendar component has no loading skeleton");
// CountUp must render each figure once: a doubled figure back to back means a twin text node (e.g. sr-only plus clone).
for (const [path, html] of [["/", home], ["/book", book]]) {
  if (/(\$[\d,.]+)\s*\1/.test(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, ""))) fail(`${path} repeats a figure back to back (CountUp twin text)`);
}
function claims(name, body) {
  // Only /terms may name the legal party (src/lib/legalParty.ts, owner decision 18 Nov 2026).
  const allowLegalParty = name === "/terms";
  for (const line of formatClaimHits(name, findBannedClaims(body, { allowLegalParty }))) fail(line);
  for (const line of formatClaimHits(name, findNamedBannedPhrases(body, { allowLegalParty }))) fail(line);
}
for (const [name, html] of [["home", home], ["audit", audit]]) {
  if (!html.includes('name="company_url"')) fail(`${name} missing honeypot`);
  // Step 1 of the Scorecard form (src/components/ScorecardForm.tsx): the trade toggle, then four fields. Website is asked after the request.
  if (!html.includes(">Trade</legend>")) fail(`${name} missing the trade toggle`);
  for (const label of ["Business name", "Suburb", "Your name", "Email"]) {
    if (!html.includes(`>${label}</label>`) && !html.includes(`>${label} <`)) fail(`${name} missing label ${label}`);
  }
  for (const field of ["trade", "suburb"]) {
    const input = html.match(new RegExp(`<input[^>]*name="${field}"[^>]*>`))?.[0] ?? "";
    if (!/\brequired\b/.test(input)) fail(`${name} ${field} input is not required`);
  }
  if (!html.includes('href="/book"')) fail(`${name} missing the /book link`);
  if (/buy\.stripe\.com|Buy now/i.test(html)) fail(`${name} has a payment link`);
  const hasButton = html.includes('id="full-audit"');
  if (paidAudit && !hasButton) fail(`${name} missing the Full Audit button while PAID_AUDIT_ENABLED is on`);
  if (!paidAudit && hasButton) fail(`${name} shows the Full Audit checkout control while PAID_AUDIT_ENABLED is off`);
  if (!paidAudit && /#full-audit|\/buy\/audit|\/api\/checkout/.test(html)) fail(`${name} links to checkout while PAID_AUDIT_ENABLED is off`);
}
for (const path of ["/privacy", "/terms", "/disclaimer"]) {
  const { body } = await text(path);
  if (!paidAudit && /Full Audit ·|#full-audit/.test(body)) fail(`${path} links to the Full Audit while PAID_AUDIT_ENABLED is off`);
}
if (/fix sprint|\/buy\/sprint/i.test(home + audit + pricing)) fail("public pages mention the Fix Sprint");
if (!/href="\/services"[^>]*>See the services</.test(audit)) fail("audit page missing the See the services link");
if (/ACL rights apply|Prices have no GST/.test(audit)) fail("audit page still has the cold price disclaimer");
if (/refund/i.test(audit)) fail("audit page mentions refunds");
// No package price is shown (Webco-style rebuild, owner 17 Dec 2026), so the "price shown is what you pay" GST line is gone too.
for (const [path, html] of pricingPages) if (html.includes("the price shown is what you pay")) fail(`${path} has the GST line for a shown price`);
// Home shows no plan price (Founding Offer, 16 Dec 2026: price agreed at the first meeting), so no GST line there.
// Owner decision 9 Dec 2026 (docs/deliverable-check.md), plan renamed 10 Dec 2026: 16 Dec 2026 pivot: Scorecard $0 · Booked $990 · Booked Plus $1,650 · Booked Ultra $2,950, all a month.
// Package prices ($990, $1,650, $2,950 in src/lib/tiers.ts) stay internal: never on a public page (owner, 17 Dec 2026).
for (const [name, html] of [...pricingPages, ["home", home], ["audit", audit], ["/book", book]]) {
  if (/\$\s?(?:990|1,?650|2,?950)(?![\d,])/.test(html)) fail(`${name} page shows a package price`);
  if (/href="\/pricing[#"]/.test(html)) fail(`${name} page still links to /pricing`);
}
// Owner, 16 Dec 2026: no "no GST added" label on prices.
for (const [path, html] of pricingPages) if (/no GST added/i.test(html)) fail(`${path} still says "no GST added"`);
for (const [name, html] of [...pricingPages, ["home", home], ["audit", audit], ["/book", book]]) {
  for (const old of ["$79", "$149", "$249", "$250", "$590", "$790", "Custom price", "Full AI Visibility Audit"]) {
    if (html.includes(old)) fail(`${name} page still shows the old price or plan ${old}`);
  }
  if (/\bManaged\b/.test(html)) fail(`${name} page still names the Managed plan`);
  if (/\bMonitor\b|\bBuild\b/.test(html.replace(/<script[\s\S]*?<\/script>/gi, " "))) fail(`${name} page still names the Monitor or Build plan`);
  // While PAID_AUDIT_ENABLED is off, the legacy audit price and the "Contact us" line stay off every public page.
  if (!paidAudit && (html.includes("$537") || html.includes("Contact us"))) fail(`${name} shows $537 or "Contact us" while PAID_AUDIT_ENABLED is off`);
}
for (const [path, html] of pricingPages) if (/buy\.stripe\.com|Buy now|id="full-audit"|\/api\/checkout/.test(html)) fail(`${path} has a checkout control`);
const plannedOnly = /WordPress|schema snippets|email support|listings clean-up|pieces a month|readiness scan|monthly review call|implement the fixes|content plan|Q&A pack|available now|coming soon/i;
for (const [name, html] of [["home", home], ["audit", audit], ...pricingPages]) {
  if (plannedOnly.test(html)) fail(`${name} still states a planned-only inclusion`);
}
for (const [path, html] of pricingPages) {
  if (!/>Talk to Basem(?:<svg[\s\S]*?<\/svg>)?<\/a>/.test(html)) fail(`${path} missing the Talk to Basem booking call`);
  if (/swipe/i.test(html)) fail(`${path} has a swipe note`);
  // The hub books with a plain /book link; each service page books with its own ?service= link, which /book reads.
  const bookHref = path === "/services" ? 'href="/book"' : `href="/book?service=${path.split("/").pop()}"`;
  if (!html.includes(bookHref)) fail(`${path} missing ${bookHref}`);
  if ((html.match(/<h1\b/g) || []).length !== 1) fail(`${path} h1 count`);
  if (path !== "/services" && !html.includes('href="/services"')) fail(`${path} does not link back to /services`);
}
for (const [name, html] of [["home", home], ["audit", audit], ...pricingPages, ["/book", book]]) {
  if (/\bsalary\b|\baward wage|appointment setter|hire an admin/i.test(html)) fail(`${name} makes a salary comparison`);
}
{
  const siteWideBlock = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1])[0];
  for (const [path, html] of pricingPages) {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1]);
    if (blocks.length < 1) fail(`${path} missing jsonld`);
    if (blocks.some((block) => /"price":"?(?:990|1650|2950)\b/.test(block))) fail(`${path} JSON-LD carries a package price`);
    for (const block of blocks) {
      // No package price in the JSON-LD (17 Dec 2026); never ratings, reviews or a retired price. No page-level Offer.
      if (/"@type":"(?:AggregateRating|Review)"|"price":"(?:79|149|249|250|537|590|790)"/.test(block)) fail(`${path} JSON-LD has a review, a rating or a retired price`);
      // The root layout block (first on every page) carries the free $0 Scorecard Offer. Only page-level blocks must have no Offer.
      if (block !== siteWideBlock && /"@type":"Offer"/.test(block)) fail(`${path} JSON-LD carries an Offer`);
    }
    if (html.includes("GrowVera | GrowVera")) fail(`${path} title duplicated`);
  }
}
const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? "";
if (!footer.includes("Helping Australian Solar &amp; Battery and HVAC installers")) fail("footer audience");
if (!/©\s*\d{4} GrowVera · ABN 50 329 139 726/.test(footer)) fail("footer bottom bar (ABN line)");
// Identity and GST strings removed from every public page (owner commitments, 9 Dec 2026).
for (const path of ["/", "/services", ...SERVICE_ROUTES.filter((p) => p !== "/services"), "/audit", "/book", "/how-we-check", "/seo-vs-ai-search", ...INDUSTRIES.map((i) => industryPath(i.slug))]) {
  const { body } = await text(path);
  if (/Sole trader|sole trader|Not registered for GST|Online only|online only|No street address is published/.test(body)) fail(`${path} shows a removed identity or GST line`);
}
// The founder's own LinkedIn link is allowed, by its exact address only (src/lib/claims.ts, FOUNDER_PROFILE_URLS).
if (/MORKOS|BASEM EZZAT|Business name registration not confirmed|registered business name/i.test(FOUNDER_PROFILE_URLS.reduce((html, url) => html.replaceAll(`href="${url}"`, ""), footer))) fail("footer publishes a legal name, a registration placeholder, or a business-name claim");
for (const path of ["/services", ...SERVICE_ROUTES]) if (!footer.includes(`href="${path}"`)) fail(`footer missing ${path}`);
if (/href="\/(?:packages|pricing)"/.test(footer)) fail("footer still links to /packages or /pricing");
for (const path of ["/how-we-check", "/seo-vs-ai-search"]) if (!footer.includes(`href="${path}"`)) fail(`footer missing ${path}`);
if (/Sydney, Australia/.test(footer)) fail("footer publishes a street-style location");
if (!footer.includes('href="tel:+61287766399"')) fail("footer missing the business phone link");
if ([...footer.matchAll(/href="tel:([^"]*)"/g)].some((m) => m[1] !== "+61287766399")) fail("footer has a tel: link other than the business phone");

// Payment gate on the live routes.
const buy = await fetch(base + "/buy/audit", { redirect: "manual" });
const buyTo = buy.headers.get("location") || "";
if (!paidAudit && (buy.status !== 303 || new URL(buyTo, base).pathname !== "/audit")) fail(`/buy/audit while off: ${buy.status} ${buyTo}`);
const sprint = await fetch(base + "/buy/sprint", { redirect: "manual" });
if (sprint.status !== 303 || new URL(sprint.headers.get("location") || "/", base).pathname !== "/audit") fail(`/buy/sprint ${sprint.status} ${sprint.headers.get("location")}`);
const checkout = await fetch(base + "/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offer: "audit" }) });
const checkoutBody = await checkout.json().catch(() => ({}));
if (!paidAudit && (checkout.status !== 503 || checkoutBody.code !== "paid_audit_disabled")) fail(`/api/checkout while off: ${checkout.status} ${JSON.stringify(checkoutBody)}`);
if (paidAudit && checkout.status === 503 && checkoutBody.code === "paid_audit_disabled") fail("/api/checkout refuses while PAID_AUDIT_ENABLED is on");
const llms = await text("/llms.txt");
if (llms.response.status !== 200) fail(`llms ${llms.response.status}`);
claims("/llms.txt", llms.body);
if (!llms.body.includes("help@growvera.com.au")) fail("llms missing contact");
const privacy = await expectIndexable("/privacy", "https://www.growvera.com.au/privacy");
const terms = await expectIndexable("/terms", "https://www.growvera.com.au/terms");
const disclaimer = await expectIndexable("/disclaimer", "https://www.growvera.com.au/disclaimer");
if ((privacy.match(/<main\b/gi) || []).length !== 1) fail("privacy nested main");
if ((terms.match(/<main\b/gi) || []).length !== 1) fail("terms nested main");
if ((disclaimer.match(/<main\b/gi) || []).length !== 1) fail("disclaimer nested main");
// /how-we-check: the open method with a worked example on a made-up business.
const howWeCheck = await expectIndexable("/how-we-check", "https://www.growvera.com.au/how-we-check");
{
  const card = howWeCheck.match(/<div data-sample-check[\s\S]*?<\/figure>/)?.[0] ?? "";
  if (!card) fail("/how-we-check has no sample card");
  if (/data-sample-ribbon|Made-up example/.test(howWeCheck)) fail("/how-we-check still shows a top ribbon or the Made-up example bar");
  if ((card.match(/Illustrative example using fictional businesses\./g) || []).length !== 1) fail("/how-we-check sample card needs exactly one caption");
  if ((howWeCheck.match(/<h1\b/gi) || []).length !== 1) fail("/how-we-check h1 count");
  if ((howWeCheck.match(/<main\b/gi) || []).length !== 1) fail("/how-we-check main count");
  {
    // Structure of the sample card (src/components/visuals/ScorecardSample.tsx): headings in order, lists, status labels, one subject row.
    const statusText = { ok: "Found", fix: "Needs fix", missing: "Missing" };
    let at = -1;
    for (const heading of ["1. Website enquiry path", "2. Google reviews, next to nearby installers", "Fixes to look at first (sample)"]) {
      const i = card.search(new RegExp(`<h[2-4][^>]*>${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h[2-4]>`));
      if (i <= at) fail(`/how-we-check sample heading "${heading}" is not a heading element, or is out of order`);
      at = i;
    }
    if (/AI assistant answers|Bonus:|bonus AI|AI check|questions a homeowner would ask/i.test(card)) fail("/how-we-check sample card still promises an AI check in the free Scorecard");
    if ((card.match(/<ul\b/g) || []).length < 2 || !/<ol\b/.test(card) || !/<li\b/.test(card)) fail("/how-we-check sample lists are not ul/ol with li items");
    for (const item of SCORECARD_SAMPLE.enquiry) {
      if (!card.includes(`${item.label}</b>`)) fail(`/how-we-check sample enquiry item missing: ${item.label}`);
      if (!card.includes(`>${statusText[item.status]}</span>`)) fail(`/how-we-check sample status missing: ${statusText[item.status]}`);
    }
    if ((card.match(/\(this business\)/g) || []).length !== 1) fail("/how-we-check sample must mark exactly one row as the subject business");
  }
  if (!howWeCheck.includes('href="/audit#check"')) fail("/how-we-check does not link to the form at /audit#check");
  if (!howWeCheck.includes("Straight answers before you request one")) fail("/how-we-check missing the straight-answers card");
  if (!/Checked by Basem before it(?:&#x27;|')s sent/.test(howWeCheck)) fail("/how-we-check missing the Checked by Basem bullet");
  if (!/Get my free Scorecard/.test(howWeCheck) || !howWeCheck.includes(">Talk to Basem<")) fail("/how-we-check missing the closing CTAs");
  const visible = howWeCheck.replace(/<script[\s\S]*?<\/script>/gi, " ");
  for (const engine of ANSWER_ENGINES) {
    if (new RegExp(`\\b${engine}\\b`).test(visible)) fail(`/how-we-check names ${engine}`);
  }
  if (!howWeCheck.includes("AI assistants")) fail("/how-we-check missing the generic engine wording");
  if (!paidAudit && /Full Audit ·|#full-audit/.test(howWeCheck)) fail("/how-we-check links to the Full Audit while PAID_AUDIT_ENABLED is off");
}
if (!/<footer[\s\S]*?href="\/how-we-check"[\s\S]*?<\/footer>/.test(home)) fail("footer missing How we check");
if (!/id="scorecard"[\s\S]*?href="\/how-we-check"[\s\S]*?id="final-cta"/.test(home)) fail('home Scorecard section missing the link to /how-we-check');

for (const [path, html] of [["/", home], ["/audit", audit], ...pricingPages, ["/how-we-check", howWeCheck], ["/privacy", privacy], ["/terms", terms], ["/disclaimer", disclaimer]]) {
  claims(path, html);
  if (/admin session|Manage billing/i.test(html)) fail(`${path} contains an internal billing note`);
  if (html.includes("TO CONFIRM")) fail(`${path} contains TO CONFIRM`);
  if (/draft pending review|pending lawyer review/i.test(html)) fail(`${path} contains an internal review banner`);
}
// Per-page "Last updated" dates (src/components/LegalDocument.tsx). Bump a date here only with that page's wording.
// The dates come from LEGAL_UPDATED in src/components/LegalDocument.tsx, so bumping one there is all it takes.
const legalSrc = readFileSync(new URL("../src/components/LegalDocument.tsx", import.meta.url), "utf8");
const legalDate = (page) => {
  const m = legalSrc.match(new RegExp(`\\b${page}:\\s*"([^"]+)"`));
  if (!m) fail(`LEGAL_UPDATED.${page} not found in src/components/LegalDocument.tsx`);
  return m ? m[1] : "";
};
for (const [path, html, date] of [["/privacy", privacy, legalDate("privacy")], ["/terms", terms, legalDate("terms")], ["/disclaimer", disclaimer, legalDate("disclaimer")]]) {
  if (!html.includes(`Last updated: ${date}`)) fail(`${path} missing last updated date ${date}`);
  if (!html.includes('href="/privacy"') || !html.includes('href="/terms"') || !html.includes('href="/disclaimer"')) {
    fail(`${path} missing legal cross-links`);
  }
}

// Unsubscribe: confirmation page is noindex and truthful; a GET never unsubscribes (it redirects to the page).
{
  const { response, body } = await text("/unsubscribe?t=not-a-real-token");
  if (response.status !== 200) fail(`/unsubscribe status ${response.status}`);
  const tokens = directives(robotsTags(body)[0] || "");
  if (!tokens.includes("noindex")) fail(`/unsubscribe robots ${JSON.stringify(robotsTags(body))}`);
  if (!/link is not valid|links are not working/i.test(body)) fail("/unsubscribe does not explain a bad link");
  if (!body.includes("no-referrer")) fail("/unsubscribe missing referrer policy");
  claims("/unsubscribe", body);
  const api = await fetch(`${base}/api/unsubscribe?t=abc`, { redirect: "manual" });
  if (api.status !== 303 || !(api.headers.get("location") || "").includes("/unsubscribe?t=abc")) fail(`GET /api/unsubscribe ${api.status} ${api.headers.get("location")}`);
}

const missing = await text("/this-page-does-not-exist-seo");
if (missing.response.status !== 404) fail(`404 status ${missing.response.status}`);
const missingRobots = robotsTags(missing.body);
if (missingRobots.length === 0) fail("404 has no robots meta");
for (const content of missingRobots) {
  const tokens = directives(content);
  if (!tokens.includes("noindex")) fail(`404 robots missing noindex: ${content}`);
  if (tokens.includes("index") || tokens.includes("follow")) fail(`404 conflicting robots: ${content}`);
}

const robots = await text("/robots.txt");
if (robots.response.status !== 200 || !robots.response.headers.get("content-type")?.includes("text/plain")) {
  fail(`robots.txt ${robots.response.status} ${robots.response.headers.get("content-type")}`);
}
if (!robots.body.includes("Sitemap: https://www.growvera.com.au/sitemap.xml")) fail("robots sitemap");
if (/^disallow:\s*\/\s*$/im.test(robots.body)) fail("robots disallows the whole site");

const sitemap = await text("/sitemap.xml");
if (sitemap.response.status !== 200 || !sitemap.response.headers.get("content-type")?.includes("xml")) {
  fail(`sitemap ${sitemap.response.status} ${sitemap.response.headers.get("content-type")}`);
}
for (const url of [
  "https://www.growvera.com.au",
  "https://www.growvera.com.au/audit",
  ...[SERVICES_HUB.path, ...SERVICE_ROUTES, ...(HAS_APPROVED_POST ? ["/blog"] : [])].map((p) => `https://www.growvera.com.au${p}`),
  "https://www.growvera.com.au/how-we-check",
  "https://www.growvera.com.au/privacy",
  "https://www.growvera.com.au/terms",
  "https://www.growvera.com.au/disclaimer",
]) {
  if (!sitemap.body.includes(url)) fail(`sitemap missing ${url}`);
}
for (const url of INDUSTRIES.map((i) => `https://www.growvera.com.au${i.path}`)) {
  if (!sitemap.body.includes(`<loc>${url}</loc>`)) fail(`sitemap missing ${url}`);
}
if (sitemap.body.includes("https://www.growvera.com.au/book<")) fail("sitemap lists /book (noindex)");
if ((sitemap.body.match(/<loc>/g) || []).length !== 8 + SERVICE_ROUTES.length + (HAS_APPROVED_POST ? 1 : 0) + BLOG_POSTS.filter((p) => p.approved).length + INDUSTRIES.length + GUIDE_ROUTES.filter((g) => g.approved).length) fail(`sitemap URL count ${(sitemap.body.match(/<loc>/g) || []).length}`);
if (sitemap.body.includes("https://growvera.com.au/")) fail("sitemap uses apex");
claims("/sitemap.xml", sitemap.body);

// No package price and no /pricing link on any page in the sitemap, or in llms.txt (owner, 17 Dec 2026).
for (const path of [...sitemap.body.matchAll(/<loc>https:\/\/www\.growvera\.com\.au([^<]*)<\/loc>/g)].map((m) => m[1] || "/").concat("/llms.txt")) {
  const { body } = await text(path);
  if (/\$\s?(?:990|1,?650|2,?950)(?![\d,])|"price":\s*"?(?:990|1650|2950)\b/.test(body)) fail(`${path} shows a package price`);
  if (/href="\/pricing[#"]/.test(body)) fail(`${path} links to /pricing`);
}

// /blog is indexable and in the sitemap only once a blog post is approved (src/lib/blog.ts); until then it is noindex.
if (HAS_APPROVED_POST) await expectIndexable("/blog", "https://www.growvera.com.au/blog");

const icon = await fetch(base + "/favicon.ico");
const iconType = icon.headers.get("content-type") || "";
if (icon.status !== 200 || iconType.includes("text/html")) fail(`favicon.ico ${icon.status} ${iconType}`);

const og = meta(home, "property", "og:image");
if (og) {
  const imageUrl = new URL(og);
  const localImage = imageUrl.hostname === "www.growvera.com.au" ? `${base}${imageUrl.pathname}${imageUrl.search}` : og;
  const image = await fetch(localImage);
  const imageType = image.headers.get("content-type") || "";
  if (image.status !== 200 || !imageType.includes("image/")) fail(`og:image ${image.status} ${imageType} ${localImage}`);
}

// Industry pages (src/lib/landing/industries.ts): one static route per installer.
{
  for (const href of INDUSTRIES.map((i) => industryPath(i.slug))) {
    if (!footer.includes(`href="${href}"`)) fail(`footer missing ${href}`);
  }
  const jsonLdBlocks = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const withoutScripts = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, " ");
  const common = (path, html, expectedTitle) => {
    if ((html.match(/<h1\b/gi) || []).length !== 1) fail(`${path} h1 count`);
    if ((html.match(/<main\b/gi) || []).length !== 1) fail(`${path} main count`);
    if (title(html).replace(/&amp;/g, "&") !== expectedTitle) fail(`${path} title ${title(html)}`);
    claims(path, html);
    for (const block of jsonLdBlocks(html)) {
      if (/AggregateRating|"Review"|reviewRating|ratingValue|streetAddress/.test(block)) fail(`${path} JSON-LD has a rating, review or street address`);
      try {
        JSON.parse(block);
      } catch (error) {
        fail(`${path} JSON-LD parse ${error}`);
      }
    }
    // Every in-page link has a target on the page.
    for (const m of html.matchAll(/href="#([^"]+)"/g)) {
      if (m[1] !== "content" && !html.includes(`id="${m[1]}"`)) fail(`${path} links to #${m[1]}, which is not on the page`);
    }
    if (!paidAudit && /Full Audit ·|#full-audit|\/buy\/audit|\/api\/checkout/.test(html)) fail(`${path} links to checkout while PAID_AUDIT_ENABLED is off`);
  };

  for (const industry of INDUSTRIES) {
    const path = industry.path;
    const html = await expectIndexable(path, `https://www.growvera.com.au${path}`);
    common(path, html, industry.title);
    const visible = visibleText(withoutScripts(html));
    // Inline highlight tags (the .gv-mark span) are dropped without a space, so "leads</span>:" reads "leads:".
    const h1 = visibleText((html.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? "").replace(/<!--[\s\S]*?-->/g, "").replace(/<\/?(?:span|mark|em|strong)\b[^>]*>/g, "")).trim();
    if (h1 !== industry.h1) fail(`${path} H1 reads "${h1}"`);
    if (!visible.includes(`Built for ${industry.audience}`)) fail(`${path} missing the eyebrow`);
    // Owner, 16 Dec 2026: /hvac shows "$" figures (the $0 Scorecard step) without the full GST line, so it states the currency once.
    if (path === "/hvac" && (visible.split(AUD_NOTE).length - 1) !== 1) fail(`/hvac must state "${AUD_NOTE}" exactly once`);
    // The hero is the Scorecard form itself (src/components/ScorecardForm.tsx), posting natively to /api/lead without JavaScript, starting on this page's trade.
    const engineTrade = industry.slug === "hvac" ? "air conditioning installer" : "solar installer";
    const tradeChecked = new RegExp(`value="${engineTrade}"[^>]*checked|checked[^>]*value="${engineTrade}"`);
    const forms = [...html.matchAll(/<form[^>]*id="hero-check"[^>]*>[\s\S]*?<\/form>/g)].map((m) => m[0]);
    if (forms.length !== 1) fail(`${path} has ${forms.length} hero Scorecard forms, expected 1`);
    for (const form of forms) {
      if (!/action="\/api\/lead"/.test(form)) fail(`${path} hero form does not post to /api/lead without JavaScript`);
      if (!tradeChecked.test(form)) fail(`${path} hero form does not start on the ${engineTrade} trade`);
      if (!/name="business"[^>]*required|required[^>]*name="business"/.test(form)) fail(`${path} business field is not required`);
      if (/online or national/.test(form)) fail(`${path} hero form still has the online or national box`);
    }
    // One form per industry page, in the hero (owner, redesign v2): no second #check form, and no link to a missing #check.
    if (html.includes('id="check"')) fail(`${path} has a second #check form`);
    if (/href="#check"/.test(html)) fail(`${path} links to #check, which is not on the page`);
    if (!tradeChecked.test(html)) fail(`${path} full form does not start on the ${engineTrade} trade`);
    if (!visible.includes(`Get your free Scorecard for your ${industry.noun}`)) fail(`${path} missing the second form heading`);
    if (!visible.includes("What homeowners check before they call you back")) fail(`${path} missing the checks heading`);
    for (const check of industry.checks) if (!visible.includes(check.title)) fail(`${path} missing check "${check.title}"`);
    for (const faq of industry.faqs) if (!visible.includes(faq.q)) fail(`${path} missing FAQ "${faq.q}"`);
    // The mocks carry the made-up-data label, unblurred.
    // Count the HTML element only: the RSC payload repeats the text, so a plain text count doubles.
    const captions = (html.match(/<figcaption data-sample-label=""/g) || []).length;
    if (captions !== 3) fail(`${path} has ${captions} "${SAMPLE_CAPTION}" captions, expected one per mock (3)`);
    if (html.includes("Example only")) fail(`${path} still shows the retired "Example only" label`);
    for (const name of [...industry.shift.answer.names.map((n) => n.name)]) if (!visible.includes(name)) fail(`${path} mock missing ${name}`);
    if (industry.rules) {
      if (!visible.includes(RULES_SENTENCE)) fail(`${path} missing the advertising rules sentence`);
    } else if (html.includes('id="advertising-rules"')) fail(`${path} has a rules block it should not have`);
    const relatedLinks = (html.match(/data-related-industry=""/g) || []).length;
    if (relatedLinks !== INDUSTRIES.length - 1) fail(`${path} has ${relatedLinks} related industry links, expected ${INDUSTRIES.length - 1}`);
    for (const other of INDUSTRIES.filter((i) => i.slug !== industry.slug)) {
      if (!html.includes(`href="${other.path}"`)) fail(`${path} does not link to related page ${other.path}`);
    }
    if (/View all industries|all industries|\/ai-visibility/i.test(html)) fail(`${path} still links to the retired industry index or ai-visibility paths`);
    // The industry page renders no price summary now: it must not show the legacy audit price or "Contact us" while the audit is off.
    if (!paidAudit && (html.includes("$537") || html.includes("Contact us"))) fail(`${path} shows $537 or "Contact us" while PAID_AUDIT_ENABLED is off`);
    for (const old of ["$79", "$249", "$250", "$790", "$590", "Custom price"]) if (html.includes(old)) fail(`${path} shows the old price ${old}`);
    for (const engine of ANSWER_ENGINES) if (new RegExp(`\\b${engine}\\b`).test(visible)) fail(`${path} names ${engine}`);
    for (const word of RETIRED_COPY) if (word.test(html)) fail(`${path} shows retired copy ${word}`);
    const ld = jsonLdBlocks(html).map((b) => JSON.parse(b));
    const page = ld.find((b) => (b["@graph"] ?? []).some((n) => n["@type"] === "Service" && String(n.serviceType).includes(industry.audience)));
    if (!page) fail(`${path} JSON-LD missing the industry Service`);
    else {
      const types = page["@graph"].map((n) => n["@type"]);
      if (JSON.stringify(types) !== JSON.stringify(["Service", "BreadcrumbList", "FAQPage"])) fail(`${path} JSON-LD types ${types}`);
      const asked = page["@graph"].find((n) => n["@type"] === "FAQPage").mainEntity.map((q) => q.name);
      if (JSON.stringify(asked) !== JSON.stringify(industry.faqs.map((f) => f.q))) fail(`${path} FAQPage does not mirror the visible FAQ`);
      const crumbs = page["@graph"].find((n) => n["@type"] === "BreadcrumbList").itemListElement.map((i) => i.name);
      if (JSON.stringify(crumbs) !== JSON.stringify(["Home", industry.name])) fail(`${path} breadcrumbs ${crumbs}`);
    }
    // Health-clinic wording rules apply to any industry page that uses it (there are no health industries in INDUSTRIES now).
    for (const hit of findClinicIssues(visible)) fail(`${path} clinic rule [${hit.rule}] "${hit.match}"`);
  }

  // Redirects: the moved pages and every retired /ai-visibility path (next.config.ts).
  const redirects = [
    ["/ai-visibility/for/solar-battery", "/solar-and-battery"],
    ["/ai-visibility/for/hvac", "/hvac"],
    ["/ducted-air-con", "/hvac"],
    ["/ai-visibility/for/plumbers", "/"],
    ["/ai-visibility/industries", "/"],
    ["/ai-visibility", "/"],
    ["/ai-visibility/for/not-an-industry", "/"],
  ];
  for (const [from, to] of redirects) {
    const res = await fetch(base + from, { redirect: "manual" });
    const location = res.headers.get("location") || "";
    const resolved = location ? new URL(location, base).pathname : "";
    if (res.status !== 308 || resolved !== to) fail(`${from} redirect ${res.status} ${location}, expected 308 to ${to}`);
  }
}

// Copy that must be gone from the pages in scope (owner commitments, 9 Dec 2026). The terms
// "Full AI Visibility Audit (only if offered)" clause is the one allowed mention.
for (const path of [...INDUSTRIES.map((i) => i.path), "/seo-vs-ai-search", "/terms", "/privacy", "/disclaimer"]) {
  const { body } = await text(path);
  // Owner, 18 Dec 2026: the GrowVera-is-not-registered-for-GST statement lives on /terms and /disclaimer only, so it is not retired copy there.
  const legalGstPage = path === "/terms" || path === "/disclaimer";
  for (const word of RETIRED_COPY) {
    if (legalGstPage && word.source === "not registered for GST") continue;
    if (word.test(body)) fail(`${path} shows retired copy ${word}`);
  }
  if (legalGstPage && !/GrowVera is not registered for GST/.test(body)) fail(`${path} must state that GrowVera is not registered for GST`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("seo html check passed");
