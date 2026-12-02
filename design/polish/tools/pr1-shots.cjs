const { chromium } = require('playwright');
const fs = require('fs');
const B = process.env.B || 'http://127.0.0.1:5173'; const OUT = 'design/polish/qa/pr1/';
const axeSrc = (() => { try { return fs.readFileSync(require('path').join(fs.realpathSync(require('path').resolve(__dirname,'../../../node_modules/.pnpm/axe-core@4.13.0/node_modules/axe-core')),'axe.min.js'), 'utf8'); } catch { return null; } })();
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const theme of ['light', 'dark']) for (const w of [360, 1280]) {
    const ctx = await br.newContext({ viewport: { width: w, height: w < 500 ? 780 : 860 }, colorScheme: theme });
    const pg = await ctx.newPage(); const errs = []; const axeOut = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const tag = `${OUT}${w}-${theme}-`;
    const axe = async (label) => { if (!axeSrc) return; await pg.evaluate(axeSrc); const r = await pg.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })); axeOut.push(`${label}:${r.violations.map(v => v.id + '(' + v.nodes.length + ')').join(',') || 'ok'}`); };
    const go = async (q) => { await pg.addInitScript(t => { try { localStorage.setItem('vidya:theme', t); sessionStorage.clear(); localStorage.removeItem('vidya:practice:active'); } catch {} }, theme); await pg.goto(B + '/pr1-demo.html' + q, { waitUntil: 'networkidle' }); await pg.evaluate(t => { document.documentElement.dataset.theme = t; }, theme); };
    await go('?gallery'); await pg.screenshot({ path: tag + 'gallery.png', fullPage: true }); await axe('gallery');
    const ovf = () => pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    let overflow = await ovf();
    await go(''); await pg.evaluate(() => { Object.keys(localStorage).filter(k => /practice/i.test(k)).forEach(k => localStorage.removeItem(k)); }); await pg.reload({ waitUntil: 'networkidle' }); await pg.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    // Q1 number line
    await pg.screenshot({ path: tag + 'q1-numberline-empty.png' });
    const nl = pg.getByTestId('number-line-input'); await nl.focus();
    for (let i = 0; i < 7; i++) await pg.keyboard.press('ArrowRight'); // from min -> 0, then +1 x6 = 6
    await pg.keyboard.press('ArrowRight'); // 7
    await pg.screenshot({ path: tag + 'q1-numberline-placed.png' }); await axe('q1');
    await pg.getByRole('button', { name: 'Check answer' }).click(); await pg.waitForSelector('.feedback-sheet');
    await pg.screenshot({ path: tag + 'q1-correct.png' });
    await pg.locator('[data-continue]').click();
    // Q2 bar chart
    await pg.waitForSelector('.vz-chart'); await pg.screenshot({ path: tag + 'q2-barchart.png' }); await axe('q2');
    await pg.keyboard.press('Tab'); // not asserting; type via on-screen keys
    const inp = pg.getByLabel('Your mathematical answer'); await inp.fill('12');
    await pg.getByRole('button', { name: 'Check answer' }).click(); await pg.waitForTimeout(1200); // wrong -> retry
    await pg.screenshot({ path: tag + 'q2-retry.png' });
    await inp.fill('15'); await pg.getByRole('button', { name: 'Check answer' }).click(); await pg.waitForSelector('.feedback-sheet');
    await pg.getByRole('button', { name: 'Show steps' }).click(); await pg.screenshot({ path: tag + 'q2-correct-steps.png' });
    await pg.locator('[data-continue]').click();
    // Q3 multiple choice: wrong then wrong -> resolved wrong
    await pg.waitForSelector('.choice'); await pg.screenshot({ path: tag + 'q3-mcq.png' }); await axe('q3');
    for (let k = 0; k < 2; k++) { await pg.getByRole('radio').first().click(); await pg.getByRole('button', { name: 'Check answer' }).click(); await pg.waitForTimeout(1200); }
    await pg.waitForSelector('.feedback-sheet'); await pg.screenshot({ path: tag + 'q3-wrong.png' });
    await pg.locator('[data-continue]').click();
    await pg.waitForSelector('.vz-grid-fig'); await pg.screenshot({ path: tag + 'q4-areagrid.png' });
    overflow = Math.max(overflow, await ovf());
    console.log(w, theme, 'errors', errs.length, errs.slice(0, 2), 'overflow', overflow, 'axe', axeOut.join(' '));
    await ctx.close();
  }
  await br.close();
})();
