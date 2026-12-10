const { chromium } = require('playwright');
(async () => {
  const [url, out] = [process.argv[2], process.argv[3]];
  const b = await chromium.launch();
  for (const [w, h] of [[1882, 1015], [1440, 900], [375, 812]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}-${w}.png` }); await p.close();
  }
  await b.close();
})();
