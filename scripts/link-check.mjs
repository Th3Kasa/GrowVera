/**
 * Link, redirect, purge and identity gate for a running `next start`.
 *
 *   npx tsx scripts/link-check.mjs http://127.0.0.1:3456
 *
 * Checks, in order:
 *  1. Pages: every <loc> in /sitemap.xml (host rewritten to the base URL) plus
 *     the fixed list below. Each must return 200 with no redirect.
 *  2. Links: every internal <a href> and <link rel="canonical"> on those pages
 *     (skips mailto:, tel:, external hosts, /api/*, forms). Each unique target
 *     must return 200, or a 307/308 whose Location returns 200 in one hop.
 *     Redirect-source links are warnings. Chains and 404/5xx are failures.
 *  3. Redirect table: fixed old paths must return 308 in one hop to their target.
 *  4. Purge: the visible text (scripts, styles and tags stripped) of each page
 *     must not contain retired copy. <title> and meta description must not
 *     contain "Full AI Visibility Audit" or "$537".
 *  5. Identity: every non-/admin page shows "ABN 50 329 139 726" and "© 2026 GrowVera".
 *
 * Self-test hook: LINK_CHECK_EXTRA_PURGE adds purge strings, separated by "|".
 * For example, LINK_CHECK_EXTRA_PURGE="GrowVera" must make the run exit 1.
 *
 * Exit code 0 when there are no failures; 1 otherwise. Warnings never fail.
 */

const base = (process.argv[2] || "http://127.0.0.1:3456").replace(/\/$/, "");
const baseUrl = new URL(base);

const FIXED_PAGES = [
  "/", "/services", "/services/lead-generation-system", "/services/google-meta-ads", "/services/ai-follow-up-crm", "/services/seo-aeo-geo", "/services/website-landing-pages", "/services/job-booking-system", "/blog", "/how-we-check", "/about", "/book", "/audit", "/seo-vs-ai-search",
  "/solar-and-battery", "/hvac", "/privacy", "/terms", "/disclaimer",
  "/audit/received?s=ok",
];

const REDIRECTS = [
  ["/ai-visibility", "/"],
  ["/ai-visibility/industries", "/"],
  ["/ai-visibility/for/plumbers", "/"],
  ["/ai-visibility/for/solar-battery", "/solar-and-battery"],
  ["/ai-visibility/for/hvac", "/hvac"],
  ["/ducted-air-con", "/hvac"],
];

const PURGE = [
  "All industries", "e.g. Plumber", "plumber", "clinic", "salon", "$537",
  "Managed plan", "Sole trader", "sole trader", "Not registered for GST",
  "not registered for GST", "Online only", "online only",
  "No street address is published", "stores a request", "no promised turnaround",
  "does not produce a result", "Solar and battery",
  "Solar + battery", "Example only", "made-up data", "AI Visibility Check", "no bots",
  "Full AI Visibility Audit",
];
// The only allowed body mention: the /terms clause, when marked "(only if offered)".
const TERMS_ALLOWED = "Full AI Visibility Audit (only if offered)";
// GST status is allowed on the legal pages only. Every other page keeps the ban.
const GST_LEGAL_PAGES = ["/terms", "/disclaimer"];
const GST_LEGAL_ONLY = "not registered for GST";
const META_BANNED = ["Full AI Visibility Audit", "$537"];

const extra = (process.env.LINK_CHECK_EXTRA_PURGE || "").split("|").map((s) => s.trim()).filter(Boolean);
PURGE.push(...extra);

const ABN = "ABN 50 329 139 726";
const COPYRIGHT = "© 2026 GrowVera";

const failures = [];
const warnings = [];
const purgeHits = new Map(PURGE.map((s) => [s, 0]));
const fail = (where, what, status = "") => failures.push({ where, what, status });
const warn = (where, what) => warnings.push({ where, what });

function get(url) {
  return fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
}

function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function visibleText(html) {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ");
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}=(["'])(.*?)\\1`, "i"));
  return m ? decodeEntities(m[2]) : null;
}

function metaContent(html, name) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    if (attr(tag, "name")?.toLowerCase() === name) return attr(tag, "content") || "";
  }
  return "";
}

// Returns the normalised internal path+query for a href, or null if it is not checked.
function internalTarget(href, pageUrl) {
  if (!href || href.startsWith("#")) return null;
  let u;
  try {
    u = new URL(href, pageUrl);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.origin !== baseUrl.origin) return null;
  if (u.pathname.startsWith("/api/")) return null;
  u.hash = "";
  return u.pathname + u.search;
}

// Checks one internal target. Returns the number of hops or a failure reason.
const targetCache = new Map();
async function checkTarget(target) {
  if (targetCache.has(target)) return targetCache.get(target);
  const result = { ok: false, status: 0, note: "" };
  try {
    const res = await get(base + target);
    await res.text();
    result.status = res.status;
    if (res.status === 200) {
      result.ok = true;
    } else if (res.status === 307 || res.status === 308) {
      const next = new URL(res.headers.get("location") || "", base + target);
      if (next.origin !== baseUrl.origin) {
        result.note = `redirects off-site to ${next.href}`;
      } else {
        const hop = await get(next.href);
        await hop.text();
        if (hop.status === 200) {
          result.ok = true;
          result.redirect = true;
          result.note = `${res.status} to ${next.pathname + next.search} (link the target directly)`;
        } else {
          result.note = `redirect chain: ${res.status} to ${next.pathname + next.search} then ${hop.status}`;
        }
      }
    } else {
      result.note = `status ${res.status}`;
    }
  } catch (err) {
    result.note = `request error: ${err.message}`;
  }
  targetCache.set(target, result);
  return result;
}

async function main() {
  // 1. Pages
  const pagePaths = new Set(FIXED_PAGES);
  try {
    const sitemap = await get(base + "/sitemap.xml");
    const xml = await sitemap.text();
    if (sitemap.status !== 200) fail("/sitemap.xml", "sitemap not served", sitemap.status);
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const u = new URL(decodeEntities(m[1].trim()));
      pagePaths.add(u.pathname + u.search);
    }
  } catch (err) {
    fail("/sitemap.xml", `request error: ${err.message}`);
  }

  const linkSources = new Map(); // target -> first page that links it
  const linkCount = new Map(); // target -> occurrences
  let linkOccurrences = 0;
  let pagesOk = 0;
  const checkedPages = [];

  for (const path of [...pagePaths].sort()) {
    const pageUrl = base + path;
    let res;
    try {
      res = await get(pageUrl);
    } catch (err) {
      fail(path, `request error: ${err.message}`);
      continue;
    }
    const html = await res.text();
    if (res.status !== 200) {
      fail(path, "page is not 200", res.status);
      continue;
    }
    pagesOk++;
    checkedPages.push({ path, html });

    const hrefs = [];
    for (const tag of html.match(/<a\b[^>]*>/gi) || []) hrefs.push(attr(tag, "href"));
    for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
      if ((attr(tag, "rel") || "").toLowerCase().split(/\s+/).includes("canonical")) hrefs.push(attr(tag, "href"));
    }
    for (const href of hrefs) {
      const target = internalTarget(href, pageUrl);
      if (!target) continue;
      linkOccurrences++;
      linkCount.set(target, (linkCount.get(target) || 0) + 1);
      if (!linkSources.has(target)) linkSources.set(target, path);
    }
  }

  // 2. Link targets
  for (const [target, source] of linkSources) {
    const r = await checkTarget(target);
    if (!r.ok) fail(`${source} -> ${target}`, r.note || "failed", r.status || "");
    else if (r.redirect) warn(`${source} -> ${target}`, r.note);
  }

  // 3. Redirect table
  let redirectsOk = 0;
  for (const [from, to] of REDIRECTS) {
    try {
      const res = await get(base + from);
      await res.text();
      const loc = res.headers.get("location") || "";
      const dest = new URL(loc, base + from);
      const destOk = dest.origin === baseUrl.origin && dest.pathname + dest.search === to;
      if (res.status !== 308) {
        fail(from, `expected 308 to ${to}`, res.status);
      } else if (!destOk) {
        fail(from, `308 points to ${dest.pathname + dest.search}, expected ${to}`, res.status);
      } else {
        const hop = await get(base + to);
        await hop.text();
        if (hop.status !== 200) fail(from, `one hop to ${to} is ${hop.status}, not 200`, hop.status);
        else redirectsOk++;
      }
    } catch (err) {
      fail(from, `request error: ${err.message}`);
    }
  }

  // 4 and 5. Purge and identity
  let identityPages = 0;
  for (const { path, html } of checkedPages) {
    const title = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
    const desc = metaContent(html, "description");
    for (const banned of META_BANNED) {
      if (title.includes(banned) || desc.includes(banned)) fail(path, `"${banned}" in <title> or meta description`);
    }

    // The retired industry label "Ducted air-con" (old /ducted-air-con page) must not come back as a
    // link or heading on its own. The phrase inside a sentence is allowed: the /hvac H1 uses it
    // (WS1, 13 Dec 2026 report).
    for (const m of html.matchAll(/<(a|h[1-6]|li|button)\b[^>]*>\s*Ducted air-con\s*<\/\1>/gi)) fail(path, `retired label "Ducted air-con" as ${m[1]} text`);

    let text = visibleText(html);
    if (path.split("?")[0] === "/terms") text = text.split(TERMS_ALLOWED).join("");
    for (const s of PURGE) {
      if (s === GST_LEGAL_ONLY && GST_LEGAL_PAGES.includes(path.split("?")[0])) continue;
      const count = text.split(s).length - 1;
      if (count) {
        purgeHits.set(s, purgeHits.get(s) + count);
        fail(path, `purge string "${s}" (${count} hit${count > 1 ? "s" : ""})`);
      }
    }

    if (!path.startsWith("/admin")) {
      identityPages++;
      const vt = visibleText(html);
      if (!vt.includes(ABN)) fail(path, `footer missing "${ABN}"`);
      if (!vt.includes(COPYRIGHT)) fail(path, `footer missing "${COPYRIGHT}"`);
    }
  }

  // Report
  const totalDistinct = linkSources.size;
  const purgeZero = [...purgeHits.values()].every((n) => n === 0);
  console.log(`link-check against ${base}`);
  console.log("");
  console.log("Checklist");
  console.log(`- [${pagesOk === pagePaths.size ? "x" : " "}] Pages crawled: ${pagesOk} of ${pagePaths.size} returned 200`);
  console.log(`- [${failures.length === 0 ? "x" : " "}] Links checked: ${totalDistinct} unique internal targets from ${linkOccurrences} link occurrences`);
  console.log(`- [${redirectsOk === REDIRECTS.length ? "x" : " "}] Redirects verified: ${redirectsOk} of ${REDIRECTS.length} are 308 in one hop`);
  console.log(`- [${purgeZero ? "x" : " "}] Purge strings: ${PURGE.length} checked, ${purgeZero ? "0 hits each" : "hits found, see failures"}`);
  for (const s of PURGE) console.log(`      "${s}": ${purgeHits.get(s)}`);
  console.log(`- [${identityPages === checkedPages.filter((p) => !p.path.startsWith("/admin")).length ? "x" : " "}] Identity: ABN and © on ${identityPages} non-admin pages`);
  if (warnings.length) {
    console.log("");
    console.log(`Warnings (${warnings.length}, not failures)`);
    for (const w of warnings) console.log(`- ${w.where}: ${w.what}`);
  }
  console.log("");
  if (failures.length) {
    console.log(`Failures (${failures.length})`);
    for (const f of failures) console.log(`- ${f.where}: ${f.what}${f.status ? ` [${f.status}]` : ""}`);
    console.log("");
    console.log("RESULT: FAIL");
    process.exit(1);
  }
  console.log("RESULT: PASS");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
