const { chromium } = require('playwright');
(async () => {
  const [base, W, ...routes] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +W, height: 900 }, reducedMotion: 'reduce' })).newPage();
  for (const r of routes) {
    await p.goto(base + r, { waitUntil: 'networkidle' });
    const d = await p.evaluate(() => {
      const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9$’'%.,&-]*/g) || []).length;
      const main = document.querySelector('main') || document.body;
      const secs = [...main.querySelectorAll(':scope section, :scope > div > section, :scope > div > div > section')].filter((s, i, a) => !a.some((o) => o !== s && o.contains(s)));
      return { total: count(main.innerText), sections: secs.map((s) => [s.id || s.getAttribute('aria-labelledby') || s.getAttribute('aria-label') || '?', count(s.innerText)]) };
    });
    console.log(r, d.total, JSON.stringify(d.sections));
  }
  await b.close();
})();
