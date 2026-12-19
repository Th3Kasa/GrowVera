/**
 * Focused regressions for public indexing and canonical metadata.
 * Does not boot Next. The rendered HTML check is scripts/seo-html-check.mjs.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { canonicalOrigin, CANONICAL_HOST, GUIDE_ROUTES, INDEXABLE_ROUTES, ROUTE_LASTMOD, SERVICE_ROUTES, SITE, SITE_URL, absoluteUrl, pageMetadata, publicRobots, siteDescription, structuredData } from "../src/lib/site";
import { FAQS, paidAuditEnabled } from "../src/lib/tiers";
import { findBannedClaims } from "../src/lib/claims";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { checkClaims } from "./claims-check";
import { checkHowWeCheck } from "./how-we-check-check";
import { checkPricing } from "./pricing-check";
import { checkLanding } from "./landing-check";
import { INDUSTRIES, industryPath } from "../src/lib/landing/industries";
import { SERVICE_PATHS } from "../src/lib/services";
import { BLOG_POSTS } from "../src/lib/blog";
import { postMetadata } from "../src/app/research/_guide/meta";
import { industryStructuredData } from "../src/lib/landing/schema";

const forbidden = { test: (text: string) => findBannedClaims(text).length > 0 };

assert.equal(CANONICAL_HOST, "www.growvera.com.au");
assert.equal(canonicalOrigin(undefined), "https://www.growvera.com.au");
assert.equal(canonicalOrigin("https://growvera.com.au"), "https://www.growvera.com.au");
assert.equal(canonicalOrigin("https://growvera.com.au/"), "https://www.growvera.com.au");
assert.equal(canonicalOrigin("https://www.growvera.com.au/"), "https://www.growvera.com.au");
assert.equal(SITE_URL, "https://www.growvera.com.au");
assert.ok(SITE.description.length <= 160, `description is ${SITE.description.length} characters`);

// Paid audit switch: only the exact strings "1" and "true" turn it on.
for (const raw of ["", "0", "false", "TRUE", "yes", " 1", "on"]) assert.equal(paidAuditEnabled(raw), false, `PAID_AUDIT_ENABLED=${raw}`);
for (const raw of ["1", "true"]) assert.equal(paidAuditEnabled(raw), true, `PAID_AUDIT_ENABLED=${raw}`);
assert.equal(SITE.description, siteDescription(paidAuditEnabled()));
assert.ok(!/149|250|537|full audit/i.test(siteDescription(false)), "description names no paid audit while it is off");
assert.ok(siteDescription(true).includes("$537 AUD") && siteDescription(true).length <= 160);
const offersOf = (paid: boolean) =>
  ((structuredData(paid)["@graph"] as { "@type": string; offers?: { name: string; price: string }[] }[]).find((node) => node["@type"] === "Service")?.offers ?? []).map((o) => `${o.name}:${o.price}`);
assert.deepEqual(offersOf(false), ["Enquiry & Visibility Scorecard:0"], "JSON-LD omits the paid Offer while it is off");
assert.deepEqual(offersOf(true), ["Enquiry & Visibility Scorecard:0", "Full AI Visibility Audit:537"]);
assert.ok(!JSON.stringify(structuredData(false)).includes("537"));
assert.ok(!/\$|guarantee|ranking/i.test(SITE.description));
assert.equal(forbidden.test(SITE.description), false, SITE.description);
assert.equal(forbidden.test(FAQS.map((item) => `${item.q} ${item.a}`).join("\n")), false);
assert.equal(forbidden.test(readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8")), false);
assert.ok(readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes("help@growvera.com.au"));

for (const env of [undefined, "production", "development", ""]) {
  const robotsMeta = publicRobots(env);
  assert.equal(robotsMeta && typeof robotsMeta === "object" && "index" in robotsMeta ? robotsMeta.index : null, true, env ?? "undefined");
  assert.equal(robotsMeta && typeof robotsMeta === "object" && "follow" in robotsMeta ? robotsMeta.follow : null, true);
}
const preview = publicRobots("preview");
assert.deepEqual(preview, { index: false, follow: false });

const home = pageMetadata({ path: "/", description: SITE.description, deployEnv: "production" });
assert.equal(home.alternates && "canonical" in home.alternates ? home.alternates.canonical : null, "/");
assert.equal(home.openGraph && "url" in home.openGraph ? home.openGraph.url : null, "/");
assert.equal(home.robots && typeof home.robots === "object" && "index" in home.robots ? home.robots.index : null, true);

const audit = pageMetadata({
  path: "/audit",
  title: "Free AI Visibility Check",
  description: "Request page",
  deployEnv: "production",
});
assert.equal(audit.alternates && "canonical" in audit.alternates ? audit.alternates.canonical : null, "/audit");
assert.equal(audit.openGraph && "url" in audit.openGraph ? audit.openGraph.url : null, "/audit");
assert.notEqual(audit.description, SITE.description);
// Page openGraph replaces the layout's, so og:site_name must come from pageMetadata (Google site-name signal).
assert.equal(audit.openGraph && "siteName" in audit.openGraph ? audit.openGraph.siteName : null, SITE.name);

const previewHome = pageMetadata({ path: "/", description: SITE.description, deployEnv: "preview" });
assert.equal(previewHome.robots && typeof previewHome.robots === "object" && "index" in previewHome.robots ? previewHome.robots.index : null, false);

const graph = structuredData()["@graph"] as { "@type": string }[];
assert.deepEqual(graph.map((node) => node["@type"]).sort(), ["Organization", "Service", "WebSite"]);
const website = graph.find((node) => node["@type"] === "WebSite") as { name?: string; alternateName?: string[] };
assert.equal(website.name, "GrowVera");
assert.deepEqual(website.alternateName, ["Grow Vera", "growvera.com.au"]);
const serialised = JSON.stringify(structuredData());
assert.equal(serialised.includes("FAQPage"), false);
assert.equal(serialised.includes("AggregateRating"), false);
assert.equal(serialised.includes("https://growvera.com.au"), false);
assert.equal(forbidden.test(serialised), false);
assert.ok(serialised.includes("https://www.growvera.com.au"));

const robotsTxt = robots();
assert.equal(robotsTxt.sitemap, "https://www.growvera.com.au/sitemap.xml");
const rules = Array.isArray(robotsTxt.rules) ? robotsTxt.rules : [robotsTxt.rules];
assert.ok(rules.some((rule) => rule.allow === "/" || (Array.isArray(rule.allow) && rule.allow.includes("/"))));
const disallowed = rules.flatMap((rule) => (Array.isArray(rule.disallow) ? rule.disallow : rule.disallow ? [rule.disallow] : []));
for (const path of ["/", "/audit", "/services", "/how-we-check", "/privacy", "/terms", "/disclaimer"]) {
  assert.equal(disallowed.includes(path), false, path);
}

const urls = sitemap().map((entry) => entry.url);
assert.deepEqual(urls, INDEXABLE_ROUTES.map((route) => absoluteUrl(route.path)));
const today = new Date().toISOString().slice(0, 10);
for (const entry of sitemap()) {
  assert.equal(typeof entry.lastModified, "string", `${entry.url} has no string lastModified`);
  assert.match(String(entry.lastModified), /^\d{4}-\d{2}-\d{2}$/, `${entry.url} lastModified is not YYYY-MM-DD`);
  assert.ok(String(entry.lastModified) <= today, `${entry.url} lastModified ${entry.lastModified} is after today (${today})`);
}
assert.deepEqual(Object.keys(ROUTE_LASTMOD).sort(), INDEXABLE_ROUTES.map((route) => route.path).sort(), "ROUTE_LASTMOD keys match INDEXABLE_ROUTES paths");
assert.ok(urls.includes("https://www.growvera.com.au/how-we-check"), "sitemap lists /how-we-check");
assert.ok(!urls.includes("https://www.growvera.com.au/book"), "sitemap does not list /book (noindex)");
assert.ok(readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes("https://www.growvera.com.au/how-we-check"), "llms.txt lists /how-we-check");
assert.ok(readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes("https://www.growvera.com.au/services"), "llms.txt lists /services");
for (const path of SERVICE_PATHS) assert.ok(readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes(`https://www.growvera.com.au${path}`), `llms.txt lists ${path}`);
assert.ok(!readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes("growvera.com.au/packages"), "llms.txt no longer lists /packages");

// Industry pages (src/lib/landing/industries.ts): one static route per industry, after the core routes, then approved guides (WS5).
// Core routes: 8 originals (/packages is gone) and the services hub and six service pages (SERVICE_ROUTES).
// /blog and approved blog posts are counted separately: /blog is in the sitemap only once a post is approved.
const approvedGuides = GUIDE_ROUTES.filter((guide) => guide.approved);
// site.ts cannot import services.ts (module cycle through plans.ts), so it repeats the paths. They must match.
assert.deepEqual([...SERVICE_ROUTES], [...SERVICE_PATHS], "site.ts SERVICE_ROUTES equals services.ts SERVICE_PATHS");
const CORE_ROUTE_COUNT = 8 + SERVICE_ROUTES.length;
const approvedPosts = BLOG_POSTS.filter((post) => post.approved);
assert.equal(urls.length, CORE_ROUTE_COUNT + INDUSTRIES.length + approvedGuides.length + approvedPosts.length + (approvedPosts.length ? 1 : 0), `sitemap has ${urls.length} URLs`);
assert.ok(urls.includes("https://www.growvera.com.au/seo-vs-ai-search"), "sitemap lists /seo-vs-ai-search");
assert.equal(INDUSTRIES.length, 2);
for (const industry of INDUSTRIES) assert.ok(urls.includes(`https://www.growvera.com.au${industry.path}`), `sitemap lists ${industry.path}`);
assert.ok(!urls.some((url) => url.includes("/ai-visibility")), "sitemap has no /ai-visibility URLs");
for (const path of INDUSTRIES.map((i) => industryPath(i.slug))) {
  assert.equal(disallowed.some((rule) => path.startsWith(rule)), false, `robots blocks ${path}`);
}
{
  for (const industry of INDUSTRIES) {
    const ld = industryStructuredData(industry);
    const nodes = ld["@graph"] as { "@type": string; "@id"?: string; serviceType?: string; provider?: { "@id": string }; areaServed?: { name: string } }[];
    // F-05 (docs/research/claude-seo/schema-geo-local.md): no stub Organization and no address-less ProfessionalService here.
    // The site Organization is published once (src/lib/site.ts); the Service references it by @id.
    assert.deepEqual(nodes.map((n) => n["@type"]), ["Service", "BreadcrumbList", "FAQPage"], industry.slug);
    const [service, , faqNode] = nodes as unknown as [typeof nodes[number], unknown, { mainEntity: { name: string }[] }];
    assert.deepEqual(faqNode.mainEntity.map((q) => q.name), industry.faqs.map((f) => f.q), `${industry.slug} FAQPage mirrors the visible FAQ`);
    assert.equal(service.serviceType, `AI visibility / answer engine optimisation for ${industry.audience}`);
    assert.equal(service.provider?.["@id"], "https://www.growvera.com.au/#organization", "Service provider references the site Organization @id");
    assert.equal(service.areaServed?.name, "Australia");
    const text = JSON.stringify(ld);
    assert.doesNotMatch(text, /AggregateRating|"Review"|reviewRating|ratingValue|streetAddress|"address"|https:\/\/growvera\.com\.au/, industry.slug);
    assert.equal(forbidden.test(text), false, `${industry.slug} JSON-LD claims`);
    const page = pageMetadata({ path: industryPath(industry.slug), title: industry.title, description: industry.metaDescription, deployEnv: "production" });
    assert.equal(page.alternates && "canonical" in page.alternates ? page.alternates.canonical : null, industry.path);
  }
}

// Responsive visibility: an inline display style beats a Tailwind md:hidden / lg:block class
// (that is how /pricing once showed its mobile cards on desktop). No element may carry both.
{
  const tsx: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".tsx")) tsx.push(p);
    }
  };
  walk("src/app");
  walk("src/components");
  for (const file of tsx) {
    for (const m of readFileSync(file, "utf8").matchAll(/<[A-Za-z][^<>]*?className="([^"]*)"[^<>]*?>/g)) {
      const toggles = /(?:sm|md|lg|xl):(?:hidden|block|flex|grid)\b|(?:^|\s)hidden(?:\s|$)/.test(m[1]);
      assert.equal(toggles && /style=\{\{[^}]*\bdisplay\s*:/.test(m[0]), false, `${file}: inline display on a responsive-visibility element (${m[1]})`);
    }
  }
}

// B2 technical audit (docs/growth/seo-audit.md).
// Static pages only: a [dynamic] segment and its subtree are skipped; (route groups) add no URL segment.
const PRIVATE_ROUTES: Record<string, string> = {
  "/admin": "operator dashboard, noindex in its page",
  "/admin/login": "operator sign-in, noindex in its layout",
  "/admin/queue": "operator letter queue (local store only), noindex in its page",
  "/admin/clients": "operator client CRM and delivery tracker (D1), noindex in its page",
  "/admin/support": "operator support inbox (D1), noindex in its page",
  "/portal": "signed-in client portal home, noindex in its page",
  "/portal/login": "client portal sign-in, noindex in its page",
  "/portal/setup/password": "client portal forced password change, noindex in its page",
  "/portal/setup/2fa": "client portal two-step sign-in setup, noindex in its page",
  "/portal/setup/passkey": "client portal passkey offer, noindex in its page",
  "/portal/verify": "client portal second sign-in step, noindex in its page",
  "/portal/support": "signed-in client support chat, noindex in its page",
  "/audit/received": "confirmation after a Scorecard request, noindex",
  "/book": "booking page every Talk to Basem link opens; noindex, follow, no canonical (WS1, 12 Dec 2026)",
  "/buy/success": "payment return page, noindex",
  "/pay-invoice": "client payment page, noindex",
  "/pay-invoice/full": "client payment page, noindex",
  "/pay-invoice/instalments": "client payment page, noindex",
  "/unsubscribe": "email opt-out page, noindex",
};
/**
 * Dynamic page routes, each with why it is not in the sitemap. Every one must
 * set robots index: false in its source (a study page only drops it once the
 * owner approves that study; see src/content/studies/README.md).
 */
const DYNAMIC_ROUTES: Record<string, string> = {
  "/blog/[slug]": "blog posts: each post sets noindex in postMetadata until approved: true in src/lib/blog.ts; approved posts are in the sitemap",
  "/research/[slug]": "data-led study pages: noindex and out of the sitemap until the owner approves a real study",
  "/count/[token]": "a Founding Offer client's private count page: noindex, out of the sitemap, disallowed in robots.txt",
  "/admin/clients/[id]": "operator client detail page (D1): noindex, out of the sitemap, under /admin which robots.txt disallows",
  "/admin/support/[clientId]": "operator view of one client's support channel (D1): noindex, out of the sitemap, under /admin which robots.txt disallows",
};
function pageRoutes(dir: string, prefix = ""): string[] {
  const routes: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) {
      if (name === "page.tsx") routes.push(prefix || "/");
      continue;
    }
    if (name.startsWith("_") || name.startsWith("@")) continue;
    routes.push(...pageRoutes(path, prefix + (/^\(.*\)$/.test(name) ? "" : `/${name}`)));
  }
  return routes;
}
const allPages = pageRoutes("src/app");
const dynamicPages = allPages.filter((route) => route.includes("["));
for (const route of dynamicPages) {
  assert.ok(route in DYNAMIC_ROUTES, `${route} is a dynamic page route but is not listed in DYNAMIC_ROUTES (scripts/seo-check.ts) with its reason`);
  if (route === "/blog/[slug]") {
    for (const post of BLOG_POSTS) {
      const robots = postMetadata(post.content.post!, post.description).robots as { index?: boolean } | undefined;
      assert.equal(robots?.index === false, !post.approved, `${post.href}: noindex must match approved (an unapproved post must be noindex, an approved one indexable)`);
      assert.equal(urls.includes(absoluteUrl(post.href)), Boolean(post.approved), `${post.href}: sitemap membership must match approved`);
    }
    continue;
  }
  assert.match(readFileSync(join("src", "app", route, "page.tsx"), "utf8"), /index:\s*false/, `${route} must set robots index: false`);
  assert.equal(urls.some((u) => u.includes(route.split("/[")[0] + "/")), false, `${route} pages must not be in the sitemap`);
}
for (const route of Object.keys(DYNAMIC_ROUTES)) assert.ok(dynamicPages.includes(route), `DYNAMIC_ROUTES lists ${route} but no page file exists for it`);
const pages = allPages.filter((route) => !route.includes("["));
const indexable: string[] = INDEXABLE_ROUTES.map((route) => route.path);
for (const route of pages) {
  const draftGuide = GUIDE_ROUTES.some((guide) => guide.path === route && !guide.approved) || (route === "/blog" && !BLOG_POSTS.some((post) => post.approved));
  if (draftGuide) assert.match(readFileSync(join("src", "app", route, "page.tsx"), "utf8"), /index:\s*false/, `${route} is an unapproved guide (GUIDE_ROUTES) but its page does not set robots index: false`);
  assert.ok(indexable.includes(route) || route in PRIVATE_ROUTES || draftGuide, `${route} has a page file (src/app${route === "/" ? "" : route}/page.tsx) but is in neither INDEXABLE_ROUTES (src/lib/site.ts), GUIDE_ROUTES (src/lib/site.ts) nor PRIVATE_ROUTES (scripts/seo-check.ts)`);
}
for (const path of indexable) assert.ok(pages.includes(path) || BLOG_POSTS.some((post) => post.approved && post.href === path), `INDEXABLE_ROUTES lists ${path} but no page file exists for it`);
for (const path of Object.keys(PRIVATE_ROUTES)) {
  assert.ok(pages.includes(path), `PRIVATE_ROUTES lists ${path} but no page file exists for it`);
  assert.equal(urls.includes(absoluteUrl(path)), false, `${path} is private but is in the sitemap`);
  const segments = path.split("/").filter(Boolean);
  const dirs = ["", ...segments.map((_, i) => `/${segments.slice(0, i + 1).join("/")}`)];
  const noindex = dirs.some((dir) => ["page.tsx", "layout.tsx"].some((file) => {
    const source = join("src", "app", dir, file);
    return existsSync(source) && /index:\s*false/.test(readFileSync(source, "utf8"));
  }));
  assert.ok(noindex, `${path} is private but neither its page nor a layout above it sets robots index: false`);
}

// Canonicals: every indexable page sets its canonical through pageMetadata().
for (const route of pages.filter((path) => indexable.includes(path))) {
  const source = join("src", "app", route === "/" ? "" : route, "page.tsx");
  assert.match(readFileSync(source, "utf8"), /pageMetadata\(/, `${source} does not call pageMetadata(), so it has no canonical`);
}

// Structured data: every JSON-LD root parses as JSON and declares https://schema.org.
for (const ld of [structuredData(false), structuredData(true), ...INDUSTRIES.map((industry) => industryStructuredData(industry))]) {
  const parsed = JSON.parse(JSON.stringify(ld)) as { "@context"?: unknown };
  assert.equal(parsed["@context"], "https://schema.org", "JSON-LD @context");
}

// robots.txt keeps private and API paths out of crawling.
for (const path of ["/admin", "/api/"]) assert.ok(disallowed.includes(path), `robots.ts does not disallow ${path}`);

// public/llms.txt: no banned claims, and every growvera link points at an indexable route.
const llmsUrl = new URL("../public/llms.txt", import.meta.url);
assert.ok(existsSync(llmsUrl), "public/llms.txt is missing");
const llms = readFileSync(llmsUrl, "utf8");
assert.deepEqual(findBannedClaims(llms), [], "public/llms.txt has banned claims");
const linked = [
  ...[...llms.matchAll(/https:\/\/www\.growvera\.com\.au(\/[^\s)\]>"']*)?/g)].map((m) => m[1] ?? "/"),
  ...[...llms.matchAll(/\]\((\/[^\s)]*)\)/g)].map((m) => m[1]),
].map((path) => path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/");
assert.ok(linked.length > 0, "public/llms.txt lists no growvera.com.au links");
const brokenLinks = [...new Set(linked)].filter((path) => !indexable.includes(path));
assert.deepEqual(brokenLinks, [], `public/llms.txt links to routes that are not in INDEXABLE_ROUTES: ${brokenLinks.join(", ")}`);

checkHowWeCheck();
checkPricing();
checkLanding();

checkClaims()
  .then(() => console.log("seo check passed"))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
