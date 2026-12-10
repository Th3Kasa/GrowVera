// usage: node motioncheck.cjs BASE ROUTE [W H]
const { chromium } = require('playwright');
(async () => {
  const [base, route, W = '1280', H = '800'] = process.argv.slice(2);
  const b = await chromium.launch();
  const out = { route, viewport: `${W}x${H}` };
  // 1. normal motion
  const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  let bytes = 0; const vids = new Set();
  page.on('response', async (r) => { const u = r.url(); if (/\/motion\/.*\.(webm|mp4)/.test(u)) { vids.add(u.split('/').pop()); try { const buf = await r.body(); bytes += buf.length; } catch {} } });
  await page.addInitScript(() => { window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ tag: e.element ? e.element.tagName : null, id: e.element ? (e.element.id || e.element.className || '').toString().slice(0, 60) : null, size: e.size, url: e.url ? e.url.split('/').pop() : '' }); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await page.goto(base + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  out.lcp = await page.evaluate(() => window.__lcp.slice(-1)[0]);
  out.h1 = await page.locator('h1').count();
  out.captions = await page.locator('figcaption[data-sample-label]').count();
  out.loops = await page.locator('video[data-loop]').count();
  out.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  out.playing = [];
  for (let y = 0; y < total; y += Math.round(+H * 0.9)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(900);
    const st = await page.evaluate(() => [...document.querySelectorAll('video[data-loop]')].map((v) => { const r = v.getBoundingClientRect(); return { n: (v.getAttribute('data-webm') || '').split('/').pop(), playing: !v.paused && v.readyState > 2, vis: r.bottom > 0 && r.top < innerHeight && r.width > 0 }; }));
    out.playing.push({ y, playing: st.filter((s) => s.playing).map((s) => s.n), visible: st.filter((s) => s.vis).map((s) => s.n) });
  }
  // overlap of loops with text, and edge pixels (sample outside vs inside the loop box)
  await page.evaluate(() => window.scrollTo(0, 0));
  out.overlaps = await page.evaluate(() => {
    const res = [];
    const texts = [...document.querySelectorAll('h1,h2,h3,p,li,label,button,a,input,figcaption')].filter((e) => !e.closest('.gv-loop'));
    for (const l of document.querySelectorAll('.gv-loop')) {
      const r = l.getBoundingClientRect(); if (!r.width) continue;
      for (const t of texts) { const q = t.getBoundingClientRect(); if (!q.width) continue;
        const ix = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)); const iy = Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top));
        if (ix * iy > 40) res.push({ loop: l.querySelector('video').getAttribute('data-webm').split('/').pop(), text: (t.textContent || t.tagName).trim().slice(0, 40), area: Math.round(ix * iy) }); }
    }
    return res;
  });
  out.videoBytes = bytes; out.videosFetched = [...vids];
  await ctx.close();
  // 2. reduced motion
  const rm = await b.newContext({ viewport: { width: +W, height: +H }, reducedMotion: 'reduce' });
  const p2 = await rm.newPage();
  await p2.goto(base + route, { waitUntil: 'networkidle' });
  for (let y = 0; y < total; y += Math.round(+H * 0.9)) { await p2.evaluate((yy) => window.scrollTo(0, yy), y); await p2.waitForTimeout(150); }
  await p2.waitForTimeout(800);
  out.reducedMotion = await p2.evaluate(() => ({ playing: [...document.querySelectorAll('video')].filter((v) => !v.paused).length, withSrc: [...document.querySelectorAll('video[data-loop]')].filter((v) => v.currentSrc).length, chipAnims: document.getAnimations().length }));
  await rm.close();
  await b.close();
  console.log(JSON.stringify(out));
})();
