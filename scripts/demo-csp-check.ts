/**
 * Real-browser proof that a demo page neither loads anything from another site
 * nor moves the visitor to one (src/lib/demoAssets.ts, src/lib/demoServe.ts;
 * src/app/demo/[id] and src/app/demo/[id]/frame). Serves hostile demos through the
 * real shell and frame responses from one local origin, with an "outside"
 * origin on its own hostname, and fails if the outside origin gets any request.
 *
 * Runs:
 *   - control (no sandbox, no CSP, no strip): must reach the outside origin,
 *     or the check proves nothing;
 *   - production (shell + sandboxed frame, CSPs, strip);
 *   - no strip (shell + sandbox + CSPs only), so the browser layers stand alone.
 * Each run covers a load-leak page and ten ways to navigate away (script,
 * onload, window.open, top.location, form submit, encoded meta refresh, link
 * clicks...). Also: scroll-reveal content still appears inside the sandbox,
 * and opening the frame URL directly lands on the shell.
 *
 * Needs Playwright's Chromium (CI: npx playwright install chromium; or
 * CHROMIUM_PATH).
 *   npx tsx scripts/demo-csp-check.ts
 */
import http from "node:http";
import type { AddressInfo } from "node:net";
import { chromium } from "playwright";
import { demoShellHtml } from "../src/lib/demoAssets";
import { demoFrameRedirect, demoFrameResponse, demoShellResponse, type DemoResponse } from "../src/lib/demoServe";

function serve(handler: http.RequestListener): Promise<{ server: http.Server; origin: string }> {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}` }));
  });
}

function hostile(out: string): string {
  return `<!doctype html><html><head>
<base href="${out}/base/">
<base data-x=">" href="${out}/base2/">
<meta http-equiv="refresh" content="1;url=${out}/refresh"><meta data-x=">" http-equiv="refresh" content="1;url=${out}/refresh2"><meta http-equiv="re&#102;resh" content="1;url=${out}/refresh3"><meta http-equiv="&#x52;efresh" content="1;url=${out}/refresh4">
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

/** Ten ways a demo could move the visitor (or its own frame) to another site. */
function navigations(out: string): [string, string][] {
  const later = (js: string) => `<script>setTimeout(function () { ${js} }, 200);</script>`;
  const page = (body: string, head = "") => `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;
  return [
    ["inline script location.href", page(`<p>x</p>${later(`location.href = "${out}/n1";`)}`)],
    ["body onload", page(`<p>x</p>`).replace("<body>", `<body onload="setTimeout(function(){ location = '${out}/n2'; }, 200)">`)],
    ["window.open", page(`<p>x</p>${later(`window.open("${out}/n3");`)}`)],
    ["top.location", page(`<p>x</p>${later(`top.location = "${out}/n4";`)}`)],
    ["window['loc'+'ation'].assign", page(`<p>x</p>${later(`window["loc" + "ation"].assign("${out}/n5");`)}`)],
    ["form submit", page(`<form id="f" action="${out}/n6" method="get"><input name="q" value="1"></form>${later(`document.getElementById("f").submit();`)}`)],
    ["encoded meta refresh", page(`<p>x</p>`, `<meta http-equiv="re&#102;resh" content="1;url=${out}/n7">`)],
    ["a.click()", page(`<a id="a" href="${out}/n8">go</a>${later(`document.getElementById("a").click();`)}`)],
    ["target=_top link", page(`<a id="a" target="_top" href="${out}/n9">go</a>${later(`document.getElementById("a").click();`)}`)],
    ["location.replace", page(`<p>x</p>${later(`location.replace("${out}/n10");`)}`)],
  ];
}

/** Scroll-reveal as the builder writes it, plus an image from our own origin: both must still work in the sandbox. */
const REVEAL = `<!doctype html><html><head><style>.r{opacity:0;transition:opacity .2s}.r.v{opacity:1}</style></head><body>
<div class="r" id="r">Hello</div><img id="i" src="/pixel.png" alt="">
<script>new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("v"); }); }).observe(document.getElementById("r"));</script>
</body></html>`;

const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64");

type Mode = "control" | "production" | "no strip";

async function main() {
  const outsideHits: string[] = [];
  const outsideServer = await serve((req, res) => {
    outsideHits.push(req.url ?? "");
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("x");
  });
  // Its own hostname (mapped to 127.0.0.1 inside Chromium), so nothing passes for sharing a host with the demo.
  const outsidePort = new URL(outsideServer.origin).port;
  const outside = { server: outsideServer.server, origin: `http://outside.test:${outsidePort}` };
  let page = "";
  let mode: Mode = "production";
  let demoOrigin = "";
  const send = (res: http.ServerResponse, r: DemoResponse) => {
    res.writeHead(r.status, r.headers);
    res.end(r.body);
  };
  const demo = await serve((req, res) => {
    if (req.url === "/demo/x") {
      if (mode === "control") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(demoShellHtml("/demo/x/frame").replace(/\ssandbox="[^"]*"/, ""));
      } else send(res, demoShellResponse("x"));
    } else if (req.url === "/demo/x/frame") {
      if (mode === "control") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(page);
        return;
      }
      const redirect = demoFrameRedirect("x", req.headers["sec-fetch-dest"] as string | undefined);
      if (redirect) return send(res, redirect);
      const r = demoFrameResponse(page, [demoOrigin]);
      send(res, mode === "no strip" ? { ...r, body: page } : r);
    } else if (req.url === "/pixel.png") {
      res.writeHead(200, { "content-type": "image/png" });
      res.end(PIXEL);
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  demoOrigin = demo.origin;

  // Local servers only: no proxy, whatever the environment sets.
  const browser = await chromium.launch({ args: ["--no-proxy-server", "--host-resolver-rules=MAP outside.test 127.0.0.1"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const failures: string[] = [];
  const shellUrl = `${demo.origin}/demo/x`;
  /** Opens the shell with this demo page in the given mode; returns outside hits, the top URL and any popup URLs. */
  const visit = async (m: Mode, html: string) => {
    mode = m;
    page = html;
    outsideHits.length = 0;
    const ctx = await browser.newContext();
    const popups: string[] = [];
    const tab = await ctx.newPage();
    // Popups opened by the page (or its frame); the tab itself is not one.
    tab.on("popup", (p) => popups.push(p.url()));
    await tab.goto(shellUrl, { waitUntil: "commit", timeout: 15_000 });
    await tab.waitForTimeout(2000);
    const result = { hits: [...outsideHits], top: tab.url(), popups };
    await ctx.close();
    return result;
  };
  try {
    const cases: [string, string][] = [["load leaks", hostile(outside.origin)], ...navigations(outside.origin)];
    for (const [name, html] of cases) {
      const control = await visit("control", html);
      if (!control.hits.length) failures.push(`control "${name}": the outside origin was never reached, so this case proves nothing`);
      if (name === "window.open" && !control.popups.length) failures.push("control window.open: no popup was seen, so popup detection is not working");
      for (const m of ["production", "no strip"] as const) {
        const r = await visit(m, html);
        if (r.hits.length) failures.push(`${m} "${name}": the outside origin received ${r.hits.join(", ")}`);
        if (r.top !== shellUrl) failures.push(`${m} "${name}": the visitor's tab moved to ${r.top}`);
        if (r.popups.length) failures.push(`${m} "${name}": a popup opened (${r.popups.join(", ")})`);
      }
      console.log(`${name}: control reached outside ${control.hits.length}x; production and no-strip reached it 0x: ${failures.some((f) => f.includes(`"${name}"`)) ? "NO" : "yes"}`);
    }

    // Scroll-reveal and our own image still work inside the sandbox.
    {
      mode = "production";
      page = REVEAL;
      const ctx = await browser.newContext();
      const tab = await ctx.newPage();
      await tab.goto(shellUrl, { waitUntil: "load", timeout: 15_000 });
      await tab.waitForTimeout(1000);
      const frame = tab.frames().find((f) => f.url().endsWith("/demo/x/frame"));
      if (!frame) failures.push("reveal: the demo frame did not load in the shell");
      else {
        const got = await frame.evaluate(() => ({
          opacity: getComputedStyle(document.getElementById("r")!).opacity,
          img: (document.getElementById("i") as HTMLImageElement).naturalWidth,
        }));
        if (got.opacity !== "1") failures.push(`reveal: content stayed at opacity ${got.opacity}`);
        if (got.img < 1) failures.push("reveal: an image from our own origin did not load in the sandbox");
        console.log(`reveal: opacity ${got.opacity}, own image width ${got.img}`);
      }
      await ctx.close();
    }

    // The frame opened directly (top-level) must land on the shell, never run on its own.
    {
      mode = "production";
      page = navigations(outside.origin)[0][1];
      outsideHits.length = 0;
      const ctx = await browser.newContext();
      const tab = await ctx.newPage();
      await tab.goto(`${demo.origin}/demo/x/frame`, { waitUntil: "commit", timeout: 15_000 });
      await tab.waitForTimeout(1500);
      if (tab.url() !== shellUrl) failures.push(`direct frame open: ended at ${tab.url()}, not the shell`);
      if (outsideHits.length) failures.push(`direct frame open: the outside origin received ${outsideHits.join(", ")}`);
      console.log(`direct frame open: ended at ${tab.url().replace(demo.origin, "")}`);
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
  console.log("demo CSP check passed: nothing reached another origin and the visitor never left the demo");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
