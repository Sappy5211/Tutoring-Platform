// LG1 before/after: notebook at several widths, Ask drawer open/closed. Usage: node lg1-shots.cjs <outDir> <prefix>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [outDir, prefix = 'after'] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const ROUTE = process.env.ROUTE || '/app/notebook/d-fractions';
const cases = [[360,'light'],[1150,'light'],[1280,'light'],[1440,'light'],[1280,'dark']];
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const [w, theme] of cases) for (const ask of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, colorScheme: theme, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type()==='error' && errs.push(m.text()));
    await p.goto('http://127.0.0.1:5173' + ROUTE, { waitUntil: 'networkidle' });
    await p.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    if (ask) { await p.evaluate(() => window.dispatchEvent(new Event('vidya:open-ai'))); await p.waitForTimeout(500); }
    await p.waitForTimeout(300);
    const m = await p.evaluate(() => { const s = document.querySelector('main section'); const r = s && s.getBoundingClientRect(); const o = document.querySelector('.outline'); return { section: r && Math.round(r.width), outline: o && Math.round(o.getBoundingClientRect().width), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    const name = `${prefix}-${w}-${theme}-${ask ? 'ask' : 'closed'}`;
    await p.screenshot({ path: path.join(outDir, name + '.png') });
    out[name] = { ...m, errs: errs.slice(0,3) }; await ctx.close();
  }
  fs.writeFileSync(path.join(outDir, prefix + '.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
  await b.close();
})();
