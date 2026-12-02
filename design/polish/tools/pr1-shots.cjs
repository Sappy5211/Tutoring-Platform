const { chromium } = require('playwright');
const B = process.env.B || 'http://127.0.0.1:5173'; const OUT = 'design/polish/qa/pr1/';
const wait = (p, ms) => p.waitForTimeout(ms);
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }).catch(() => chromium.launch());
  for (const theme of ['light', 'dark']) for (const w of [360, 1280]) {
    const ctx = await br.newContext({ viewport: { width: w, height: w < 500 ? 780 : 860 }, colorScheme: theme });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const tag = `${OUT}${w}-${theme}-`;
    await pg.addInitScript(t => { try { localStorage.setItem('vidya:theme', t); } catch {} }, theme);
    await pg.goto(B + '/pr1-demo.html#gallery'.replace('#', '?') , { waitUntil: 'networkidle' });
    await pg.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    // gallery
    await pg.evaluate(() => history.replaceState(null, '', '/pr1-demo-gallery.html'));
    await pg.goto(B + '/pr1-demo.html?gallery', { waitUntil: 'networkidle' }).catch(() => {});
    await ctx.close();
  }
  await br.close();
})();
