const { chromium } = require('playwright'); const path = require('path'); const out = process.argv[2]; const reduce = process.argv[3] === 'reduce';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:4173/app/learn', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  const btns = await p.locator('main button:visible').evaluateAll(els => els.slice(0, 12).map(e => (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40)));
  console.log(btns);
  const t = p.locator('button[aria-label^="More options for"]').first();
  await t.click(); await p.waitForTimeout(100);
  if (await p.locator('text=Browse chapter').count()) await p.click('text=Browse chapter');
  const tag = reduce ? 'rm-' : '';
  for (const ms of [40, 80, 120]) { await p.waitForTimeout(ms === 40 ? 0 : 40); await p.screenshot({ path: path.join(out, `${tag}tree-${ms}.png`) }); }
  await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, `${tag}tree-end.png`) });
  console.log('tree', await p.locator('[role=tree]').count(), errs); await b.close();
})();
