// LG1: tree open (G2), narrow outline (G3), Home sidebar default. Usage: node lg1-tree.cjs <outDir>
const { chromium } = require('playwright'); const path = require('path'); const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); try { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded','1'); localStorage.setItem('vidya:notebook-tree','open'); localStorage.setItem('vidya:notebook:v1', JSON.stringify({ notes: [{ docId: 'own-1', title: 'My revision of fractions and a very long note title that truncates', createdAt: '2026-12-01', updatedAt: '2026-12-01', nodes: [{ nodeId:'a', docId:'own-1', parentId:null, order:0, text:'Hello', cardTrigger:null, answerLayout:'inline', collapsed:false, aiDrafted:false }] }], courseNodes: {} })); } } catch {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:5173/app/notebook/d-fractions', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, 'tree-open-1280.png') });
  const w = await p.evaluate(() => Math.round(document.querySelector('main section').getBoundingClientRect().width)); console.log('section w/ tree open', w);
  // hover row to reveal actions
  await p.hover('text=My revision of fractions'); await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(out, 'tree-hover-1280.png'), clip: { x: 60, y: 70, width: 340, height: 300 } });
  // G3: force a narrow column
  await p.evaluate(() => { document.querySelector('main section').style.maxWidth = '470px'; }); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, 'outline-narrow.png') });
  // Home default expanded
  await p.goto('http://127.0.0.1:5173/app/home', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  console.log('home collapsed?', await p.evaluate(() => document.querySelector('.app-shell').className));
  await p.screenshot({ path: path.join(out, 'home-1280.png') });
  console.log('errs', errs);
  await b.close();
})();
