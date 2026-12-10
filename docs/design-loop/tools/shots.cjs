// usage: node shots.cjs <baseUrl> <outDir> [route ...]
const { chromium } = require('playwright');
const fs = require('fs');
const base = process.argv[2], out = process.argv[3];
const routes = process.argv.slice(4).length ? process.argv.slice(4) :
  ['/', '/solar-and-battery', '/hvac', '/pricing', '/how-we-check', '/book', '/seo-vs-ai-search', '/privacy', '/terms', '/disclaimer', '/audit'];
const dsf = Number(process.env.DSF || 1);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const report = [];
  for (const [w, h] of [[375, 812], [1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: process.env.RM ? 'reduce' : 'no-preference' });
    for (const r of routes) {
      const p = await ctx.newPage();
      await p.goto(base + r, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => console.log('goto', r, e.message));
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); });
      await p.waitForTimeout(500);
      // Capture what a visitor sees after scrolling: reveals shown, lazy images loaded.
      await p.evaluate(async () => {
        document.querySelectorAll('[data-reveal]').forEach(e => e.setAttribute('data-shown', ''));
        document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
        await Promise.all([...document.images].map(i => i.complete && i.naturalWidth ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
      });
      await p.waitForTimeout(900);
      const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, h1: document.querySelectorAll('h1').length, h: document.body.scrollHeight,
        heads: [...document.querySelectorAll('h1,h2,h3')].map(e => e.tagName + ':' + e.innerText.trim().slice(0, 70)) }));
      const name = (r === '/' ? 'home' : r.slice(1).replace(/\//g, '_')) + '-' + w;
      await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
      report.push({ route: r, width: w, overflow: m.sw > m.iw, sw: m.sw, h1: m.h1, height: m.h, heads: m.heads });
      await p.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
  for (const x of report) console.log(x.route, x.width, 'overflow=' + x.overflow, 'h1=' + x.h1, 'height=' + x.height);
  await b.close();
})();
