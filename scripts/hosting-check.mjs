/**
 * Hosting parity check: the same browser and HTTP checks against any deployed
 * (or locally running) copy of the site, so two deployments can be compared
 * side by side before cutover. Read-only: it never submits the
 * lead form, never unsubscribes, never posts a webhook.
 *
 *   node scripts/hosting-check.mjs https://www.growvera.com.au https://growvera-preview.th3kasax.workers.dev
 *
 * Prints a markdown table (one column per base URL) and exits 1 if any check
 * fails on the LAST base URL (the candidate). CHROMIUM_PATH picks the browser.
 * EXPECT_ROBOTS=noindex says the candidate is a preview (default: index).
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const bases = process.argv.slice(2).map((b) => b.replace(/\/$/, ""));
if (!bases.length) {
  console.error("usage: node scripts/hosting-check.mjs <base-url> [<base-url> ...]");
  process.exit(2);
}
const expectRobots = process.env.EXPECT_ROBOTS || "index";

const PAGES = ["/", "/audit", "/services", "/services/lead-generation-system", "/book", "/how-we-check", "/hvac", "/solar-and-battery", "/seo-vs-ai-search", "/privacy", "/terms", "/disclaimer", "/admin/login", "/unsubscribe", "/audit/received", "/buy/success", "/robots.txt", "/sitemap.xml", "/llms.txt", "/opengraph-image", "/icon", "/icon.svg"];
const MOVED = [
  ["/receptionist", "/audit"],
  ["/offer/x", "/audit"],
  ["/packages", "/services"],
  ["/pricing", "/services"],
  ["/ai-visibility/for/solar-battery", "/solar-and-battery"],
  ["/ai-visibility/for/hvac", "/hvac"],
  ["/ducted-air-con", "/hvac"],
  ["/ai-visibility/industries", "/"],
  ["/ai-visibility/for/plumbing", "/"],
  ["/ai-visibility", "/"],
];
const SECURITY = {
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};
// Prerendered page, dynamic page, route handler, metadata image.
const HEADER_PATHS = ["/", "/services", "/unsubscribe", "/api/unsubscribe", "/opengraph-image"];

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

async function get(url, init = {}) {
  return fetch(url, { redirect: "manual", ...init });
}

function pngSize(buf) {
  const b = Buffer.from(buf);
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) return null;
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}

async function lcpTag(base, width) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 812 : 900 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__lcp = null;
    new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1);
      if (last) window.__lcp = { tag: last.element?.tagName ?? "?", url: last.url || "" };
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto(`${base}/`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const lcp = await page.evaluate(() => window.__lcp);
  // Lead form: consent-v3, marketing box unticked.
  const form = await page.evaluate(() => {
    const box = document.querySelector('input[name="consentMarketing"]');
    const version = document.querySelector('input[name="consentVersion"]');
    return { box: !!box, checked: box ? box.checked : null, version: version ? version.value : null, captions: document.querySelectorAll("figcaption[data-sample-label]").length };
  });
  await context.close();
  return { lcp, form };
}

async function planFlow(base, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  // Direct link.
  await page.goto(`${base}/book?plan=booked-plus`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const directNote = (await page.locator("[data-plan-note]").first().textContent().catch(() => "")) ?? "";
  const direct = /Booked Plus/.test(directNote) ? 1 : 0;
  // From a service page (/packages is gone): follow the first /book?service= link. /book names the service in the data-plan-note line.
  await page.goto(`${base}/services/lead-generation-system`, { waitUntil: "load" });
  const link = page.locator('a[href^="/book?service="]').first();
  const href = await link.getAttribute("href");
  const id = href ? new URL(href, base).searchParams.get("service") : null;
  await link.click();
  await page.waitForURL(/\/book\?service=/);
  await page.waitForTimeout(500);
  const note = (await page.locator("[data-plan-note]").first().textContent().catch(() => "")) ?? "";
  const picked = id === "lead-generation-system" && /Lead Generation System/.test(note) ? 1 : 0;
  await context.close();
  return { direct: direct === 1, fromPricing: picked === 1, id };
}

async function images(base) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const seen = [];
  page.on("response", (res) => {
    if (res.url().includes("/_next/image")) seen.push({ url: res.url(), status: res.status(), type: res.headers()["content-type"] || "", resized: res.headers()["cf-resized"] || "" });
  });
  for (const path of ["/", "/hvac"]) {
    await page.goto(`${base}${path}`, { waitUntil: "load" });
    await page.mouse.wheel(0, 20000);
    await page.waitForTimeout(800);
  }
  await context.close();
  return seen;
}

async function captions(base, path) {
  const res = await get(`${base}${path}`);
  const html = await res.text();
  return (html.match(/<figcaption[^>]*data-sample-label/g) || []).length;
}

async function checkBase(base) {
  const r = {};
  const pageStatus = [];
  for (const p of PAGES) pageStatus.push([p, (await get(base + p)).status]);
  r["Public routes 200"] = { ok: pageStatus.every(([, s]) => s === 200), detail: pageStatus.filter(([, s]) => s !== 200).map(([p, s]) => `${p} ${s}`).join(", ") || `${PAGES.length}/${PAGES.length}` };

  const moved = [];
  for (const [from, to] of MOVED) {
    const res = await get(base + from);
    const loc = res.headers.get("location") || "";
    moved.push({ from, ok: res.status === 308 && new URL(loc, base).pathname === to, got: `${res.status} ${loc}` });
  }
  r["Old paths 308"] = { ok: moved.every((m) => m.ok), detail: moved.filter((m) => !m.ok).map((m) => `${m.from} → ${m.got}`).join(", ") || `${MOVED.length}/${MOVED.length}` };

  const missing = [];
  for (const p of HEADER_PATHS) {
    const res = await get(base + p);
    for (const [k, v] of Object.entries(SECURITY)) if (res.headers.get(k) !== v) missing.push(`${p} ${k}`);
  }
  r["Security headers (static + dynamic + API)"] = { ok: missing.length === 0, detail: missing.join(", ") || `${HEADER_PATHS.length} paths` };

  const home = await (await get(base + "/")).text();
  const robots = (home.match(/<meta name="robots" content="([^"]+)"/) || [])[1] || "(none)";
  r["Home robots meta"] = { ok: expectRobots === "noindex" ? robots.startsWith("noindex") : robots.startsWith("index"), detail: robots };

  const admin = await get(base + "/admin");
  const adminLoc = admin.headers.get("location") || "";
  r["/admin → /admin/login"] = { ok: [307, 308, 302, 303].includes(admin.status) && new URL(adminLoc, base).pathname === "/admin/login", detail: `${admin.status}` };
  const adminApi = await get(base + "/api/admin/summary");
  r["/api/admin/* 401 without cookie"] = { ok: adminApi.status === 401, detail: `${adminApi.status}` };

  const unsubNo = await (await get(base + "/unsubscribe")).text();
  const unsubBad = await (await get(base + "/unsubscribe?t=abc.def")).text();
  const apiGet = await get(base + "/api/unsubscribe?t=abc.def");
  const apiBad = await get(base + "/api/unsubscribe?t=abc.def", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "List-Unsubscribe=One-Click" });
  r["Unsubscribe page, no token"] = { ok: /Unsubscribe/i.test(unsubNo) && /help@growvera\.com\.au/.test(unsubNo), detail: "renders the write-to-us path" };
  const unsubOff = /not working right now/i.test(unsubBad) && apiBad.status === 503;
  r["Unsubscribe, bad token"] = unsubOff
    ? { ok: false, detail: "UNSUBSCRIBE_SECRET not set on this deploy: page says links are not working, one-click 503 (designed fallback; set the secret to test)" }
    : { ok: /not valid/i.test(unsubBad) && apiGet.status === 303 && apiBad.status === 400, detail: `page says not valid; GET ${apiGet.status}; one-click POST ${apiBad.status}` };

  const og = await get(base + "/opengraph-image");
  const icon = await get(base + "/icon");
  const ogSize = pngSize(await og.arrayBuffer());
  const iconSize = pngSize(await icon.arrayBuffer());
  r["OG image renders"] = { ok: og.status === 200 && ogSize === "1200x630", detail: `${og.status} ${ogSize}` };
  r["Icon renders"] = { ok: icon.status === 200 && iconSize === "32x32", detail: `${icon.status} ${iconSize}` };

  for (const width of [375, 1280]) {
    const { lcp, form } = await lcpTag(base, width);
    r[`Lead form consent-v3 unticked @${width}`] = { ok: form.box && form.checked === false && form.version === "consent-v3", detail: `box ${form.box}, checked ${form.checked}, ${form.version}` };
    r[`LCP not a video @${width}`] = { ok: !!lcp && lcp.tag !== "VIDEO", detail: lcp ? `${lcp.tag}${lcp.url ? ` ${lcp.url.replace(base, "").slice(0, 60)}` : ""}` : "no LCP entry" };
    const plan = await planFlow(base, width);
    r[`Plan param flow @${width}`] = { ok: plan.direct && plan.fromPricing, detail: `?plan=booked-plus ${plan.direct ? "picked" : "NOT picked"}; service page → ${plan.id} ${plan.fromPricing ? "picked" : "NOT picked"}` };
  }

  const caps = { "/": await captions(base, "/"), "/hvac": await captions(base, "/hvac"), "/solar-and-battery": await captions(base, "/solar-and-battery") };
  r["Sample captions (1 home, 3 per industry)"] = { ok: caps["/"] === 1 && caps["/hvac"] === 3 && caps["/solar-and-battery"] === 3, detail: Object.entries(caps).map(([p, n]) => `${p} ${n}`).join(", ") };

  const imgs = await images(base);
  const okImgs = imgs.filter((i) => (i.status === 200 && /^image\//.test(i.type)) || i.status === 304);
  r["next/image responses"] = { ok: imgs.length === 0 || okImgs.length === imgs.length, detail: imgs.length ? `${okImgs.length}/${imgs.length} ok; types ${[...new Set(imgs.map((i) => i.type).filter(Boolean))].join(", ")}; cf-resized ${imgs.filter((i) => i.resized).length}/${imgs.length}` : "no /_next/image requests" };
  return r;
}

const results = [];
for (const base of bases) results.push(await checkBase(base));
await browser.close();

const rows = Object.keys(results.at(-1));
console.log(`| Check | ${bases.map((b) => new URL(b).host).join(" | ")} |`);
console.log(`|---|${bases.map(() => "---").join("|")}|`);
for (const row of rows) {
  console.log(`| ${row} | ${results.map((r) => (r[row] ? `${r[row].ok ? "✅" : "❌"} ${r[row].detail}` : "n/a")).join(" | ")} |`);
}
const failed = rows.filter((row) => !results.at(-1)[row].ok);
if (failed.length) {
  console.error(`\nFAIL on ${bases.at(-1)}: ${failed.join("; ")}`);
  process.exit(1);
}
console.error(`\nAll checks passed on ${bases.at(-1)}`);
