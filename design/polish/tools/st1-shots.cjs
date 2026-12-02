// Screenshots + min rendered SVG text size for the Class 6 lesson pages. Usage: node design/polish/tools/st1-shots.cjs <outDir> [width] [theme]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [outDir, W = '390', theme = 'light'] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }).catch(() => chromium.launch());
  for (let n = 1; n <= 10; n++) {
    const ctx = await b.newContext({ viewport: { width: +W, height: 800 }, colorScheme: theme });
    const p = await ctx.newPage();
    await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    await p.goto('file://' + path.resolve(`apps/web/public/materials/class6/ch${n}.html`));
    await p.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = false)));
    const r = await p.evaluate(() => {
      let min = 99, small = [];
      document.querySelectorAll('svg text').forEach((t) => { const m = t.getScreenCTM(); const fs = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (fs < min) min = fs; if (fs < 12) small.push(t.textContent + ':' + fs.toFixed(1)); });
      return { min: +min.toFixed(1), small, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    console.log('ch' + n, JSON.stringify(r));
    await p.screenshot({ path: path.join(outDir, `ch${n}-${W}-${theme}.png`), fullPage: true });
    await ctx.close();
  }
  await b.close();
})();
