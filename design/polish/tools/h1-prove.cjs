const { chromium } = require('playwright');
const OUT = 'design/polish/qa/h1/';
const B = 'http://127.0.0.1:5173';
const txt = async (p, sel) => (await p.locator(sel).first().innerText()).replace(/\s+/g,' ');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto(B + '/app/home', { waitUntil: 'networkidle' }); await p.waitForTimeout(2200);
  const clock = () => p.getByRole('timer').getAttribute('aria-label');
  console.log('initial', await clock());
  await p.getByRole('button', { name: 'Start', exact: true }).click(); await p.waitForTimeout(3200);
  console.log('running', await clock());
  await p.getByRole('button', { name: 'Pause' }).click(); const paused = await clock(); await p.waitForTimeout(1500);
  console.log('paused', paused, 'still', await clock());
  await p.getByRole('button', { name: 'Resume' }).click(); await p.waitForTimeout(1200);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  console.log('after reload (running)', await clock(), 'btn', await p.getByRole('button', { name: /^(Pause|Start|Resume)$/ }).first().innerText());
  // fake time: seed an accumulated 125s paused session to test logging
  await p.evaluate(() => localStorage.setItem('vidya:focus-timer:v1', JSON.stringify({ startedAt: null, accumulatedMs: 125000 })));
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  console.log('seeded', await clock());
  const before = await p.evaluate(() => localStorage.getItem('vidya:study-log:v1'));
  await p.getByRole('button', { name: 'Stop and log' }).click(); await p.waitForTimeout(1500);
  console.log('status', await txt(p, '#hd-focus-h ~ p[role=status], section[aria-labelledby=hd-focus-h] p[role=status]'));
  console.log('log before', before, 'after', await p.evaluate(() => localStorage.getItem('vidya:study-log:v1')));
  await p.waitForTimeout(500);
  const today = await p.locator('ol.hd-bars button[aria-pressed]').evaluateAll(bs => bs.map(b => b.getAttribute('aria-label')));
  console.log(today.join(' | '));
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  console.log('after reload log', await p.evaluate(() => localStorage.getItem('vidya:study-log:v1')), 'timer', await clock());
  console.log('stats', await p.locator('.hd-stat').evaluateAll(e => e.map(x => x.innerText.replace(/\s+/g,' '))));
  // count-up: sample at 300ms after nav
  const p2 = await ctx.newPage(); await p2.goto(B + '/app/home'); await p2.waitForTimeout(900);
  const mid = await p2.locator('.hd-stat .hd-value').allInnerTexts(); await p2.waitForTimeout(2600);
  console.log('countup mid', mid, 'end', await p2.locator('.hd-stat .hd-value').allInnerTexts());
  // reduced motion
  const rc = await br.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); const p3 = await rc.newPage();
  await p3.goto(B + '/app/home'); await p3.waitForTimeout(150);
  console.log('reduced immediate', await p3.locator('.hd-stat .hd-value').allInnerTexts(), 'anim', await p3.locator('.hd-card').first().evaluate(e => getComputedStyle(e).animationName), 'opacity', await p3.locator('.hd-card').first().evaluate(e => getComputedStyle(e).opacity));
  // keyboard: tab through
  await p.keyboard.press('Tab'); 
  console.log('errors', errs.slice(0,5));
  await br.close();
})();
