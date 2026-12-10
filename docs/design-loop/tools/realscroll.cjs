const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const r of process.argv.slice(3)) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await p.goto(process.argv[2] + r, { waitUntil: 'networkidle' });
    const H = await p.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < H; y += 300) { await p.mouse.wheel(0, 300); await p.waitForTimeout(220); }
    await p.waitForTimeout(800);
    const m = await p.evaluate(() => ({ hiddenReveals: document.querySelectorAll('[data-reveal]:not([data-shown])').length, reveals: document.querySelectorAll('[data-reveal]').length, brokenChips: [...document.querySelectorAll('.gv-chip img')].filter(i => !i.complete || !i.naturalWidth).length, chips: document.querySelectorAll('.gv-chip img').length }));
    console.log(r, JSON.stringify(m)); await p.close();
  }
  await b.close();
})();
