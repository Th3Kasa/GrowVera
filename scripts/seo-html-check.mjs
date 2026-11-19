/**
 * Rendered regression against a running `next start`.
 * Expects a production-like build (VERCEL_ENV is not "preview"), built with the
 * same PUBLIC_ENGINES value this script sees. Run through tsx so it can share
 * the truthful-claims guard in lib/claims.ts:
 *
 *   npx tsx scripts/seo-html-check.mjs http://127.0.0.1:3456
 *
 * Also run it with the PAID_AUDIT_ENABLED value the server was built and
 * started with: the Full Audit button, price, JSON-LD offer, /buy redirect and
 * checkout 503 are checked against it.
 */
import { findBannedClaims, findNamedBannedPhrases, formatClaimHits } from "../lib/claims.ts";
import { FAQS, VISIBLE_FAQ_COUNT, paidAuditEnabled } from "../lib/tiers.ts";
import { ANSWER_ENGINES } from "../lib/answerEngines.ts";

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
  const visibleQs = FAQS.slice(0, VISIBLE_FAQ_COUNT).map((item) => item.q);
  if (JSON.stringify(asked) !== JSON.stringify(visibleQs)) fail(`FAQPage questions ${JSON.stringify(asked)}`);
  for (const item of FAQS.slice(VISIBLE_FAQ_COUNT)) {
    if (!home.includes(item.q)) fail(`home HTML missing FAQ ${item.q}`);
    if (jsonLd[1].includes(item.q)) fail(`FAQPage includes collapsed question ${item.q}`);
  }
} catch (error) {
  fail(`jsonld parse ${error}`);
}
if (!nav || !nav[0].includes("Free check")) fail("navbar button is not Free check");
if (nav && nav[0].includes("Free audit")) fail("navbar still says Free audit");

const audit = await expectIndexable("/audit", "https://www.growvera.com.au/audit");
const pricing = await expectIndexable("/pricing", "https://www.growvera.com.au/pricing");
function claims(name, body) {
  // Only /terms may name the legal party (lib/legalParty.ts, owner decision 18 Nov 2026).
  const allowLegalParty = name === "/terms";
  for (const line of formatClaimHits(name, findBannedClaims(body, { allowLegalParty }))) fail(line);
  for (const line of formatClaimHits(name, findNamedBannedPhrases(body, { allowLegalParty }))) fail(line);
}
for (const [name, html] of [["home", home], ["audit", audit]]) {
  if (!html.includes('name="company_url"')) fail(`${name} missing honeypot`);
  for (const label of ["Business name", "Trade", "Suburb", "Email", "Website"]) {
    if (!html.includes(`>${label}</label>`) && !html.includes(`>${label} <`)) fail(`${name} missing label ${label}`);
  }
  for (const field of ["trade", "suburb"]) {
    const input = html.match(new RegExp(`<input[^>]*name="${field}"[^>]*>`))?.[0] ?? "";
    if (!/\brequired\b/.test(input)) fail(`${name} ${field} input is not required`);
  }
  if (!html.includes("https://cal.com/growvera/book-audit")) fail(`${name} missing book-a-review link`);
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
if (!/>ACL rights apply</.test(audit)) fail("audit page missing the ACL line");
if (/refund/i.test(audit)) fail("audit page says more than ACL rights apply about refunds");
const gstLine = "GrowVera is not registered for GST, so no GST is added.";
if (!pricing.includes(gstLine)) fail("pricing page missing the GST line");
if (!audit.includes(gstLine)) fail("audit page missing the GST line");
if (!home.includes(gstLine)) fail("home page missing the GST line");
// Owner decisions 18 Nov 2026: Free A$0 · Full Audit A$537 one-off · Managed "Contact us" (no public price).
for (const text of ["A$537", "Contact us"]) {
  if (!pricing.includes(text)) fail(`pricing page missing ${text}`);
}
for (const [name, html] of [["pricing", pricing], ["home", home]]) {
  for (const old of ["A$79", "A$249", "A$250", "A$790", "A$590", "Custom price"]) {
    if (html.includes(old)) fail(`${name} page still shows the old price ${old}`);
  }
  if (/\bMonitor\b|\bBuild\b/.test(html.replace(/<script[\s\S]*?<\/script>/gi, " "))) fail(`${name} page still names the Monitor or Build plan`);
}
if (/buy\.stripe\.com|Buy now|id="full-audit"|\/api\/checkout/.test(pricing)) fail("pricing page has a checkout control");
const plannedOnly = /WordPress|schema snippets|email support|listings clean-up|pieces a month|readiness scan|monthly call|implement the fixes|content plan|Q&A pack|available now|coming soon/i;
for (const [name, html] of [["home", home], ["audit", audit], ["pricing", pricing]]) {
  if (plannedOnly.test(html)) fail(`${name} still states a planned-only inclusion`);
}
if (!pricing.includes("Book a call with Basem")) fail("pricing page missing the Basem booking call");
{
  const blocks = [...pricing.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  if (blocks.length < 1) fail("pricing page missing jsonld");
  for (const block of blocks) {
    if (/AggregateRating|Review|"price":"(?:79|149|249|250|537|590|790)"/.test(block)) fail("pricing JSON-LD has a paid Offer, review or rating");
  }
  if (pricing.includes("GrowVera | GrowVera")) fail("pricing title duplicated");
}
const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? "";
if (!footer.includes("Australian local service businesses")) fail("footer audience");
if (!footer.includes("GrowVera, ABN 50 329 139 726")) fail("footer identity line");
if (!footer.includes("Sole trader · Not registered for GST · Online only")) fail("footer status line");
if (!footer.includes("No street address is published.")) fail("footer online only");
if (/MORKOS|BASEM EZZAT|Business name registration not confirmed|registered business name/i.test(footer)) fail("footer publishes a legal name, a registration placeholder, or a business-name claim");
if (!footer.includes('href="/pricing"')) fail("footer missing pricing");
if (/Sydney, Australia|tel:/.test(footer)) fail("footer publishes a street-style location or a phone link");
if (!/<nav[\s\S]*?href="\/pricing"[\s\S]*?<\/nav>/.test(home)) fail("navbar missing Pricing");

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
  const card = howWeCheck.match(/<div data-sample-check[\s\S]*?<\/table>/)?.[0] ?? "";
  if (!card) fail("/how-we-check has no sample card");
  if (!/data-sample-ribbon[^>]*>\s*<strong[^>]*>Made-up example\.<\/strong>/.test(card)) fail('/how-we-check sample card does not open with the "Made-up example" ribbon');
  if ((howWeCheck.match(/<h1\b/gi) || []).length !== 1) fail("/how-we-check h1 count");
  if ((howWeCheck.match(/<main\b/gi) || []).length !== 1) fail("/how-we-check main count");
  if (!/<caption\b/.test(howWeCheck) || !/<th scope="row"/.test(howWeCheck)) fail("/how-we-check table caption or row headers missing");
  if (!howWeCheck.includes('href="/#check"')) fail("/how-we-check does not link to the form at /#check");
  if (!/What a check can(?:&#x27;|')t tell you/.test(howWeCheck)) fail("/how-we-check missing the limits list");
  const visible = howWeCheck.replace(/<script[\s\S]*?<\/script>/gi, " ");
  for (const engine of ANSWER_ENGINES) {
    if (new RegExp(`\\b${engine}\\b`).test(visible)) fail(`/how-we-check names ${engine}`);
  }
  if (!howWeCheck.includes("AI assistants")) fail("/how-we-check missing the generic engine wording");
  if (!paidAudit && /Full Audit ·|#full-audit/.test(howWeCheck)) fail("/how-we-check links to the Full Audit while PAID_AUDIT_ENABLED is off");
}
if (!/<nav[\s\S]*?href="\/how-we-check"[\s\S]*?<\/nav>/.test(home)) fail("navbar missing How we check");
if (!/<footer[\s\S]*?href="\/how-we-check"[\s\S]*?<\/footer>/.test(home)) fail("footer missing How we check");
if (!/id="how-it-works"[\s\S]*?href="\/how-we-check"[\s\S]*?id="faq"/.test(home)) fail('home "How it works" missing the link to /how-we-check');

for (const [path, html] of [["/", home], ["/audit", audit], ["/pricing", pricing], ["/how-we-check", howWeCheck], ["/privacy", privacy], ["/terms", terms], ["/disclaimer", disclaimer]]) {
  claims(path, html);
  if (/admin session|Manage billing/i.test(html)) fail(`${path} contains an internal billing note`);
  if (html.includes("TO CONFIRM")) fail(`${path} contains TO CONFIRM`);
  if (/draft pending review|pending lawyer review/i.test(html)) fail(`${path} contains an internal review banner`);
}
// Per-page "Last updated" dates (components/LegalDocument.tsx). Bump a date here only with that page's wording.
for (const [path, html, date] of [["/privacy", privacy, "18 November 2026"], ["/terms", terms, "18 November 2026"], ["/disclaimer", disclaimer, "12 November 2026"]]) {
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
  "https://www.growvera.com.au/pricing",
  "https://www.growvera.com.au/how-we-check",
  "https://www.growvera.com.au/privacy",
  "https://www.growvera.com.au/terms",
  "https://www.growvera.com.au/disclaimer",
]) {
  if (!sitemap.body.includes(url)) fail(`sitemap missing ${url}`);
}
if (sitemap.body.includes("https://growvera.com.au/")) fail("sitemap uses apex");
claims("/sitemap.xml", sitemap.body);

const services = await fetch(base + "/services", { redirect: "manual" });
const location = services.headers.get("location") || "";
const resolvedPath = location ? new URL(location, base).pathname : "";
if (services.status !== 308 || resolvedPath !== "/") {
  fail(`services redirect ${services.status} ${location}`);
}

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

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("seo html check passed");
