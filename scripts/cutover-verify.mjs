/**
 * Cutover verification (runbook step 7): the checks to run once
 * www.growvera.com.au is served by the Cloudflare Worker. Read-only: GET and
 * HEAD requests and DNS-over-HTTPS lookups only, plus one POST to the agent API
 * with a deliberately invalid token (refused at auth). It never submits a form,
 * never unsubscribes, never sends email and writes nothing.
 *
 *   npm run cutover:verify -- https://www.growvera.com.au
 *   npm run cutover:verify -- https://growvera-preview.th3kasax.workers.dev   # preview: expects noindex, skips the apex check
 *
 * Options:
 *   --preview            expect noindex (automatic for *.workers.dev)
 *   --production         expect index even on *.workers.dev (the production Worker before DNS moves)
 *   --skip-apex          skip the apex → www check (before DNS moves)
 *   --no-dns             skip the email DNS checks
 *   --domain <name>      the bare domain (default: the base host without "www.", or growvera.com.au)
 *   --dkim-selector <s>  also check <s>._domainkey (Zoho Mail admin → Email Authentication → DKIM)
 *
 * Exit 0 when nothing failed (skips are not failures), 1 otherwise.
 * On a network that blocks DNS-over-HTTPS the email checks print "skipped: network".
 */
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const baseArg = args.find((a, i) => /^https?:\/\//.test(a) && !["--domain", "--dkim-selector"].includes(args[i - 1]));
if (!baseArg) {
  console.error("usage: npm run cutover:verify -- <base-url> [--preview | --production] [--skip-apex] [--no-dns] [--domain growvera.com.au] [--dkim-selector <selector>]");
  process.exit(2);
}
const base = baseArg.replace(/\/$/, "");
const host = new URL(base).hostname;
const preview = !flag("--production") && (flag("--preview") || host.endsWith(".workers.dev"));
const domain = opt("--domain") || (host.startsWith("www.") ? host.slice(4) : "growvera.com.au");
const wwwOrigin = `https://www.${domain}`;
const dkimSelector = opt("--dkim-selector");

/** @type {{ check: string, status: "pass" | "fail" | "skip", detail: string }[]} */
const results = [];
const record = (check, ok, detail) => results.push({ check, status: ok ? "pass" : "fail", detail });
const skip = (check, detail) => results.push({ check, status: "skip", detail });

const get = (url, init = {}) => fetch(url, { redirect: "manual", ...init });

async function run(check, fn) {
  try {
    await fn();
  } catch (err) {
    record(check, false, `error: ${err?.cause?.code || err?.message || err}`);
  }
}

// 1. Home page: 200, and indexable on production (noindex on a preview).
await run("Home page indexing", async () => {
  const res = await get(base + "/");
  const html = await res.text();
  const header = res.headers.get("x-robots-tag") || "";
  const meta = (html.match(/<meta[^>]+name="robots"[^>]*>/i) || [""])[0];
  const content = (meta.match(/content="([^"]*)"/i) || [, ""])[1];
  const noindex = /noindex/i.test(header) || /noindex/i.test(content);
  const detail = `${res.status}; meta robots "${content || "none"}"; X-Robots-Tag "${header || "none"}"`;
  record(preview ? "Home page 200 and noindex (preview)" : "Home page 200 with no noindex", res.status === 200 && (preview ? noindex : !noindex), detail);
});

// 2. Bare domain → www, permanent, keeping path and query.
if (preview || flag("--skip-apex")) {
  skip("Apex → www permanent redirect", preview ? "preview: no apex" : "--skip-apex");
} else {
  await run("Apex → www permanent redirect", async () => {
    const res = await get(`https://${domain}/packages?cutover=1`);
    const loc = res.headers.get("location") || "";
    const want = `${wwwOrigin}/packages?cutover=1`;
    record("Apex → www permanent redirect", [301, 308].includes(res.status) && loc === want, `${res.status} → ${loc || "no Location"} (want 301/308 → ${want})`);
  });
}

// 3. robots.txt allows crawling; sitemap.xml lists only www URLs.
await run("robots.txt allows crawling", async () => {
  const res = await get(base + "/robots.txt");
  const text = await res.text();
  const blocksAll = /^\s*Disallow:\s*\/\s*$/im.test(text);
  const sitemapLine = (text.match(/^\s*Sitemap:\s*(\S+)/im) || [, ""])[1];
  record("robots.txt allows crawling", res.status === 200 && /^\s*Allow:\s*\/\s*$/im.test(text) && !blocksAll && sitemapLine === `${wwwOrigin}/sitemap.xml`, `${res.status}; Sitemap: ${sitemapLine || "none"}${blocksAll ? "; has Disallow: /" : ""}`);
});
await run("sitemap.xml lists only www URLs", async () => {
  const res = await get(base + "/sitemap.xml");
  const locs = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const off = locs.filter((u) => !u.startsWith(wwwOrigin + "/") && u !== wwwOrigin);
  record("sitemap.xml lists only www URLs", res.status === 200 && locs.length > 0 && off.length === 0, `${res.status}; ${locs.length} URLs${off.length ? `; not www: ${off.slice(0, 3).join(", ")}` : ""}`);
});

// 4. /admin without a cookie redirects to the login page.
await run("/admin without cookie → /admin/login", async () => {
  const res = await get(base + "/admin");
  const loc = res.headers.get("location") || "";
  const path = loc ? new URL(loc, base).pathname : "";
  record("/admin without cookie → /admin/login", [302, 303, 307, 308].includes(res.status) && path === "/admin/login", `${res.status} → ${loc || "no Location"}`);
});

// 5. GET /api/lead is refused (the form only POSTs; nothing is created).
await run("GET /api/lead refused", async () => {
  const res = await get(base + "/api/lead");
  record("GET /api/lead refused", res.status >= 400 && res.status < 500, `${res.status}`);
});

// 5b. The agent API refuses callers without a valid token (AGENTS_ENABLED defaults on;
// AGENT_TOKEN_* is the real gate). The POST is rejected at auth, before any tool runs.
await run("Agent API refuses without a token", async () => {
  const list = await get(base + "/api/agent/tools");
  const send = await get(base + "/api/agent/email.send", { method: "POST", headers: { authorization: "Bearer cutover-verify-not-a-token-000000", "content-type": "application/json" }, body: "{}" });
  record("Agent API refuses without a token", [401, 403].includes(list.status) && [401, 403].includes(send.status), `GET /api/agent/tools ${list.status}; POST /api/agent/email.send (bad token) ${send.status}`);
});

// 6. /unsubscribe without a receipt never claims it worked.
await run("/unsubscribe?status=done without receipt", async () => {
  const res = await get(base + "/unsubscribe?status=done");
  const done = /You(?:'|&#x27;|&apos;|&#39;|’)re unsubscribed/i.test(await res.text());
  record("/unsubscribe?status=done without receipt", res.status === 200 && !done, `${res.status}; ${done ? "claims \"You're unsubscribed\" with no receipt" : "neutral page"}`);
});

// 7. Email DNS over DNS-over-HTTPS (Cloudflare's resolver). Skipped if the network blocks it.
async function doh(name, type) {
  const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, { headers: { accept: "application/dns-json" } });
  if (!res.ok) throw Object.assign(new Error(`DoH ${res.status}`), { network: res.status === 403 || res.status === 407 });
  const body = await res.json();
  return (body.Answer || []).filter((a) => a.type === (type === "MX" ? 15 : 16)).map((a) => String(a.data).replace(/"\s*"/g, "").replace(/^"|"$/g, ""));
}
let dnsReachable = !flag("--no-dns");
if (!dnsReachable) {
  for (const c of ["MX (Zoho)", "SPF", "DMARC", "DKIM"]) skip(c, "--no-dns");
} else {
  try {
    await doh(domain, "NS");
  } catch {
    dnsReachable = false;
    for (const c of ["MX (Zoho)", "SPF", "DMARC", "DKIM"]) skip(c, "skipped: network");
  }
}
if (dnsReachable) {
  await run("MX (Zoho)", async () => {
    const mx = await doh(domain, "MX");
    record("MX (Zoho)", mx.length > 0 && mx.every((m) => /zoho/i.test(m)), mx.join(", ") || "no MX records");
  });
  await run("SPF", async () => {
    const spf = (await doh(domain, "TXT")).filter((t) => /^v=spf1/i.test(t));
    record("SPF", spf.length === 1 && /zoho/i.test(spf[0]), spf.length === 1 ? spf[0] : `${spf.length} SPF records (want exactly 1)`);
  });
  await run("DMARC", async () => {
    const dmarc = (await doh(`_dmarc.${domain}`, "TXT")).filter((t) => /^v=DMARC1/i.test(t));
    record("DMARC", dmarc.length === 1, dmarc[0] || "no v=DMARC1 record");
  });
  if (dkimSelector) {
    await run("DKIM", async () => {
      const dkim = (await doh(`${dkimSelector}._domainkey.${domain}`, "TXT")).filter((t) => /p=/.test(t));
      record("DKIM", dkim.length > 0, dkim.length ? `${dkimSelector}._domainkey has a key` : `no key at ${dkimSelector}._domainkey`);
    });
  } else {
    skip("DKIM", "no --dkim-selector given");
  }
}

const mark = { pass: "PASS", fail: "FAIL", skip: "skip" };
console.log(`Cutover verify: ${base}${preview ? " (preview)" : ""}, domain ${domain}\n`);
console.log("| Check | Result | Detail |\n|---|---|---|");
for (const r of results) console.log(`| ${r.check} | ${mark[r.status]} | ${r.detail.replace(/\|/g, "\\|")} |`);
const failed = results.filter((r) => r.status === "fail").length;
console.log(`\n${failed ? `RESULT: FAIL (${failed})` : "RESULT: PASS"}`);
process.exit(failed ? 1 : 0);
