// Shared screenshot + a11y harness for the polish pass.
// Usage: node design/polish/tools/shoot.cjs <outDir> [route ...]
// Needs the dev server on http://127.0.0.1:5173 (corepack pnpm dev).
// Writes <outDir>/<slug>-<width>-<theme>.png and <outDir>/report.json
// (console errors, horizontal overflow, axe violation counts per route).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:5173';
const DEFAULT = ['/onboarding','/signin','/app/home','/app/learn','/app/topic/c6-ch7-t1','/app/notebook','/app/practice','/app/cards','/app/league','/app/flashcards','/app/upgrade',
  '/app/flashcards','/app/progress','/app/graph','/app/calendar','/app/teachers','/app/settings','/parent/overview','/teacher/dashboard','/author/library'];
const [outDir, ...routes] = process.argv.slice(2);
if (!outDir) { console.error('outDir required'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
const widths = (process.env.WIDTHS || '360,1280').split(',').map(Number);
const themes = (process.env.THEMES || 'light,dark').split(',');
let axeSrc = null; try { axeSrc = fs.readFileSync(require('path').join(require('fs').realpathSync(path.resolve(__dirname,'../../../node_modules/.pnpm/axe-core@4.13.0/node_modules/axe-core')),'axe.min.js'), 'utf8'); } catch {}
(async () => {
  const browser = await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const report = {};
  for (const r of (routes.length ? routes : DEFAULT)) for (const w of widths) for (const theme of themes) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 800 : 860 }, deviceScaleFactor: 1, colorScheme: theme, reducedMotion: process.env.MOTION === 'full' ? 'no-preference' : 'reduce' });
    const page = await ctx.newPage(); const errors = [];
    page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', e => errors.push(String(e)));
    await page.addInitScript(t => { try { localStorage.setItem('vidya:theme', t); } catch {} }, theme);
    await page.goto(BASE + r, { waitUntil: 'networkidle' }).catch(e => errors.push('nav:' + e.message));
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(400);
    const slug = r.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'root';
    await page.screenshot({ path: path.join(outDir, `${slug}-${w}-${theme}.png`), fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    let axe = null;
    if (axeSrc && theme === 'light') { await page.addScriptTag({ content: axeSrc }); axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a','wcag2aa'] })).violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') }))); }
    report[`${r} @${w} ${theme}`] = { finalUrl: page.url().replace(BASE, ''), overflow, errors: errors.slice(0, 5), axe };
    await ctx.close();
  }
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2)); await browser.close(); console.log('ok', Object.keys(report).length);
})();
