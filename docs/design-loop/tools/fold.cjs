const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1280, 800], [1882, 1015], [1440, 900], [1024, 768], [375, 812]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(process.argv[2], { waitUntil: 'networkidle' });
    const m = await p.evaluate(() => {
      const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
      const btn = document.querySelector('#check button[type=submit]');
      const cols = [...document.querySelectorAll('#hero .gv-container > div')].map(d => Math.round(d.getBoundingClientRect().bottom));
      return { h1: r('#home-title'), firstField: r('#check-business'), button: btn ? [Math.round(btn.getBoundingClientRect().top), Math.round(btn.getBoundingClientRect().bottom)] : null, cast: r('#hero .gv-loop'), colBottoms: cols, captions: document.querySelectorAll('figcaption[data-sample-label]').length };
    });
    console.log(w + 'x' + h, JSON.stringify(m)); await p.close();
  }
  await b.close();
})();
