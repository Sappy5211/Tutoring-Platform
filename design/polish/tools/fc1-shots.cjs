const { chromium } = require('playwright');
const B = 'http://127.0.0.1:5173'; const OUT = 'design/polish/qa/fc1/'; const tag = process.argv[2] || '';
(async () => {
  const br = await chromium.launch();
  for (const theme of ['light', 'dark']) for (const w of [360, 1280]) {
    const ctx = await br.newContext({ viewport: { width: w, height: w < 500 ? 780 : 860 }, colorScheme: theme, reducedMotion: 'no-preference' });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e)));
    await pg.addInitScript(t => { try { localStorage.setItem('vidya:theme', t); } catch {} }, theme);
    await pg.goto(B + '/app/flashcards', { waitUntil: 'networkidle' });
    await pg.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await pg.waitForSelector('[data-testid=flip]');
    await pg.waitForTimeout(500);
    const f = `${OUT}${tag}${w}-${theme}`;
    await pg.screenshot({ path: f + '-front.png' });
    await pg.getByRole('button', { name: /Show answer/ }).click();
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: f + '-mid.png' });
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: f + '-back.png' });
    console.log(w, theme, 'errors', errs.length, 'overflow', await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    await ctx.close();
  }
  await br.close();
})();
