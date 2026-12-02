// UX2: recents on hover + tree open. Usage: node ux2-shots.cjs <outDir>
const { chromium } = require('playwright'); const path = require('path'); const out = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[360, 780], [1280, 860]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://127.0.0.1:5173/app/learn', { waitUntil: 'networkidle' });
    // visit two topics so they become recents
    const links = await p.evaluate(() => 0);
    await p.waitForTimeout(600);
    const hit = p.locator('.gf-hit').first();
    await hit.scrollIntoViewIfNeeded();
    // open tree, visit last topic via keyboard, come back
    await hit.click(); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(out, `tree-${w}.png`) });
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowRight');
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    await p.goBack(); await p.waitForTimeout(800);
    await p.locator('.gf-hit').first().scrollIntoViewIfNeeded();
    if (w > 400) { await p.locator('.gf-hit').first().hover(); await p.waitForTimeout(500); }
    await p.screenshot({ path: path.join(out, `recents-hover-${w}.png`) });
    console.log(w, 'url', p.url(), 'errs', errs, 'recents', await p.evaluate(() => localStorage.getItem('vidya:recents:v1')));
    await ctx.close();
  }
  await b.close();
})();
