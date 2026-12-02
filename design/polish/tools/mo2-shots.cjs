// MO2 proof frames. Usage: node mo2-shots.cjs <outDir> [reduce]
const { chromium } = require('playwright'); const path = require('path'); const out = process.argv[2]; const reduce = process.argv[3] === 'reduce';
const B = 'http://127.0.0.1:4173';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const tag = reduce ? 'rm-' : '';
  // #4 flashcards
  await p.goto(B + '/app/flashcards', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  console.log('flip-next present', await p.locator('.flip-next').count());
  await p.screenshot({ path: path.join(out, tag + 'cards-0-stack.png') });
  await p.keyboard.press('Space'); await p.waitForTimeout(700);
  await p.keyboard.press('3');
  for (const t of [60, 90, 120]) { await p.waitForTimeout(t); await p.screenshot({ path: path.join(out, `${tag}cards-rate-${t}.png`) }); }
  // #6 focus ring
  await p.goto(B + '/app/home', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  await p.click('.ft-trigger'); await p.click('text=Start focus'); await p.keyboard.press('Escape'); await p.waitForTimeout(2200);
  const d = []; for (let i = 0; i < 4; i++) { d.push(await p.evaluate(() => getComputedStyle(document.querySelector('.ft-trigger .ft-ring__bar')).strokeDashoffset)); await p.waitForTimeout(250); }
  console.log('ring dashoffset samples (250ms apart)', d.join(' '));
  await p.screenshot({ path: path.join(out, tag + 'focus-pill.png'), clip: { x: 500, y: 0, width: 500, height: 80 } });
  // tree sheet
  await p.goto(B + '/app/learn', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  const folder = p.locator('[class*="folder"] >> visible=true').first();
  console.log('tree opener count', await p.locator('text=Folders').count());
  await p.screenshot({ path: path.join(out, tag + 'learn.png') });
  console.log('errs', errs); await b.close();
})();
