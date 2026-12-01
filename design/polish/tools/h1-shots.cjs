const { chromium } = require('playwright');
const B = 'http://127.0.0.1:5173'; const OUT = 'design/polish/qa/h1/';
(async () => {
  const br = await chromium.launch();
  // count-up sampling
  const c = await br.newContext({ viewport: { width: 1280, height: 900 } }); const p = await c.newPage();
  await p.goto(B + '/app/home', { waitUntil: 'commit' });
  await p.waitForSelector('.hd-stat .hd-value');
  const samples = [];
  for (let i = 0; i < 9; i++) { samples.push((await p.locator('.hd-stat .hd-value').allInnerTexts()).join(',')); await p.waitForTimeout(300); }
  console.log('countup samples (every 300ms):', samples.join(' | '));
  await c.close();
  for (const theme of ['light', 'dark']) for (const w of [360, 768, 1280]) {
    const ctx = await br.newContext({ viewport: { width: w, height: w < 500 ? 800 : 900 }, colorScheme: theme });
    const pg = await ctx.newPage();
    await pg.addInitScript(([t]) => { localStorage.setItem('vidya:theme', t); localStorage.setItem('vidya:study-log:v1', JSON.stringify({ days: (() => { const d = {}; const n = new Date(); for (let k = 0; k < 3; k++) { const x = new Date(n.getFullYear(), n.getMonth(), n.getDate() - k); d[`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`] = { practice: 10 + k * 7, cards: 5, focus: k === 0 ? 12 : 0, questions: 6 * (k+1) }; } return d; })() })); localStorage.setItem('vidya:focus-timer:v1', JSON.stringify({ startedAt: null, accumulatedMs: 754000 })); }, [theme]);
    await pg.goto(B + '/app/home', { waitUntil: 'networkidle' });
    await pg.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await pg.waitForTimeout(3200);
    await pg.screenshot({ path: `${OUT}home-${w}-${theme}.png`, fullPage: true });
    const ov = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(w, theme, 'overflow', ov);
    await ctx.close();
  }
  await br.close();
})();
