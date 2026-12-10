/**
 * Real-browser proof that a demo page loads nothing from another site
 * (lib/demoAssets.ts; app/demo/[id]). Serves a hostile demo, with every known
 * strip bypass, from one local origin and an "outside" origin on another port,
 * opens it in Chromium and fails if the outside origin gets any request.
 *
 * Two runs:
 *   1. as served in production: stripped, with the Content-Security-Policy;
 *   2. the CSP alone (no strip), so the browser layer is proven on its own.
 *      (A meta refresh is left out of run 2: CSP cannot stop navigation, which
 *      is why the strip removes it, proven in run 1.)
 *
 * Needs Playwright's Chromium (CI: npx playwright install chromium; or
 * CHROMIUM_PATH).
 *   npx tsx scripts/demo-csp-check.ts
 */
import http from "node:http";
import type { AddressInfo } from "node:net";
import { chromium } from "playwright";
import { demoCsp, stripThirdPartyAssets } from "../lib/demoAssets";

function serve(handler: http.RequestListener): Promise<{ server: http.Server; origin: string }> {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}` }));
  });
}

function hostile(out: string, withRefresh: boolean): string {
  return `<!doctype html><html><head>
<base href="${out}/base/">
<base data-x=">" href="${out}/base2/">
${withRefresh ? `<meta http-equiv="refresh" content="0;url=${out}/refresh"><meta data-x=">" http-equiv="refresh" content="1;url=${out}/refresh2"><meta http-equiv="re&#102;resh" content="1;url=${out}/refresh3"><meta http-equiv="&#x52;efresh" content="1;url=${out}/refresh4">` : ""}
<link rel="stylesheet" href="${out}/link.css">
<link rel="prefetch" href="${out}/prefetch.js">
<link rel="preconnect" href="${out}/">
<style>
  @import url("${out}/import.css");
  @font-face { font-family: X; src: url(${out}/font.woff2?a=1&amp;b=2); }
  .a { background: url("${out}/amp.png?x=1&amp;amp;y=2"); }
  .b { background-image: image-set("${out}/set.png" 1x); }
  body { font-family: X, sans-serif; }
</style>
</head><body>
<p class="a b">demo</p>
<img src="rel.png">
<img alt="x>y" src="${out}/after-gt.png">
<img srcset=${out}/unquoted.png 1x>
<svg width="10" height="10"><use href="${out}/sprite.svg#i"></use></svg>
<form id="f" action="${out}/form" method="post"><input name="q" value="1"></form>
<a id="p" href="#here" ping="${out}/ping">here</a>
<script>
  setTimeout(function () {
    try { fetch("${out}/fetch"); } catch (e) {}
    try { new Image().src = "${out}/js-image.png"; } catch (e) {}
    try { document.getElementById("p").click(); } catch (e) {}
    try { document.getElementById("f").submit(); } catch (e) {}
  }, 300);
</script>
</body></html>`;
}

async function main() {
  const outsideHits: string[] = [];
  const outsideServer = await serve((req, res) => {
    outsideHits.push(req.url ?? "");
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("x");
  });
  // Its own hostname (mapped to 127.0.0.1 inside Chromium), so the strip is tested on its own, not because of a shared host.
  const outsidePort = new URL(outsideServer.origin).port;
  const outside = { server: outsideServer.server, origin: `http://outside.test:${outsidePort}` };
  let page = "";
  let withCsp = true;
  const demo = await serve((req, res) => {
    if (req.url === "/demo") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", ...(withCsp ? { "content-security-policy": demoCsp() } : {}) });
      res.end(page);
    } else {
      res.writeHead(404);
      res.end();
    }
  });

  // Local servers only: no proxy, whatever the environment sets.
  const browser = await chromium.launch({ args: ["--no-proxy-server", "--host-resolver-rules=MAP outside.test 127.0.0.1"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const failures: string[] = [];
  try {
    // Control: no CSP and no strip. The outside origin must be reached, or this check proves nothing.
    {
      withCsp = false;
      outsideHits.length = 0;
      page = hostile(outside.origin, false);
      const ctx = await browser.newContext();
      const tab = await ctx.newPage();
      await tab.goto(`${demo.origin}/demo`, { waitUntil: "commit", timeout: 15_000 });
      await tab.waitForTimeout(1500);
      await ctx.close();
      console.log(`control (no CSP, no strip): outside origin hits ${outsideHits.length}`);
      if (outsideHits.length < 5) failures.push(`control run reached the outside origin only ${outsideHits.length} times; the check cannot tell a leak from a broken test`);
      withCsp = true;
    }
    for (const [name, html] of [
      ["stripped + CSP (production)", stripThirdPartyAssets(hostile(outside.origin, true))],
      ["CSP alone (no strip)", hostile(outside.origin, false)],
    ] as const) {
      outsideHits.length = 0;
      page = html;
      const ctx = await browser.newContext();
      const tab = await ctx.newPage();
      const seen: string[] = [];
      tab.on("request", (r) => seen.push(r.url()));
      await tab.goto(`${demo.origin}/demo`, { waitUntil: "commit", timeout: 15_000 });
      await tab.waitForTimeout(1500);
      const offsite = seen.filter((u) => !u.startsWith(demo.origin) && !u.startsWith("data:"));
      // Chromium may report a blocked request before CSP stops it; the outside server's own log is the proof.
      if (outsideHits.length) failures.push(`${name}: the outside origin received ${outsideHits.join(", ")}`);
      if (!tab.url().startsWith(`${demo.origin}/demo`)) failures.push(`${name}: the page navigated to ${tab.url()}`);
      console.log(`${name}: outside origin hits ${outsideHits.length}; off-site requests attempted ${offsite.length} (blocked by the browser)`);
      await ctx.close();
    }
  } finally {
    await browser.close();
    outside.server.close();
    demo.server.close();
  }
  if (failures.length) {
    console.error(`demo CSP check FAILED:\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  console.log("demo CSP check passed: nothing reached another origin");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
