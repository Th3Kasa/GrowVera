const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [base, w, h, out, ...routes] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5], ...process.argv.slice(6)];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const rows = [];
  for (const r of routes) {
    const p = await ctx.newPage(); await p.goto(base + r, { waitUntil: 'networkidle' });
    const n = await p.evaluate(() => [...document.querySelectorAll('.gv-loop')].filter(e => e.offsetParent).length);
    for (let i = 0; i < n; i++) {
      const info = await p.evaluate((i) => { const e = [...document.querySelectorAll('.gv-loop')].filter(e => e.offsetParent)[i]; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, name: e.querySelector('video').getAttribute('poster') }; }, i);
      await p.waitForTimeout(300);
      const file = `${out}/${r.replace(/\//g, '_') || '_'}-${w}-${i}.png`;
      await p.screenshot({ path: file });
      rows.push({ route: r, w, file, ...info });
    }
    await p.close();
  }
  fs.writeFileSync(`${out}/rows-${w}.json`, JSON.stringify(rows));
  await b.close();
})();
