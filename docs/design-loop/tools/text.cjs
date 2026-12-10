const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })).newPage();
  await p.goto(process.argv[2], { waitUntil: 'networkidle' });
  for (const s of process.argv.slice(3)) { const t = await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => e.innerText).join('\n---\n'), s); console.log('### ' + s + '\n' + t); }
  await b.close();
})();
