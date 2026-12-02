// Builds apps/web/public/materials/class6/ch1..ch10.html (self-contained lesson pages).
// Usage: node design/polish/stitch/build-lessons.mjs
// Visual design came from Stitch project 11811922390996376780; content = content/class6/KNOWLEDGE_BASE.md only.
import fs from "node:fs";
const OUT = new URL("../../../apps/web/public/materials/class6/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

/* ---------- inline text helpers: **bold**, *italic*, {a/b} fractions, {3 2/7} mixed numbers ---------- */
const node = (s) => (/^\d+$/.test(s) ? `<mn>${s}</mn>` : `<mi>${s}</mi>`);
const frac = (w, a, b) => `<math>${w ? `<mn>${w}</mn>` : ""}<mfrac>${node(a)}${node(b)}</mfrac></math>`;
const tx = (s) =>
  s
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([a-zA-Z])\*/g, "<i>$1</i>")
    .replace(/\{(?:(\d+)\s)?([^/{}\s]+)\/([^/{}\s]+)\}/g, (_, w, a, b) => frac(w, a, b));
const plain = (s) => tx(s).replace(/<[^>]+>/g, "");

/* ---------- SVG helpers (viewBox width 340 so 13.5px text renders >= 12px on a 390px phone) ---------- */
const INK = "var(--ink)", MUT = "var(--ink-muted)", ACC = "var(--accent)", SOFT = "var(--accent-soft)", SUB = "var(--surface-subtle)", BD = "var(--border-strong)", SURF = "var(--surface)";
const FS = 13.5;
const svg = (W, H, inner, label) =>
  `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label.replace(/"/g, "'")}"><title>${label}</title>${inner}</svg>`;
const T = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${o.s || FS}" font-weight="${o.w || 500}" fill="${o.c || INK}"${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ""}>${s}</text>`;
const L = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || INK}" stroke-width="${o.w || 2}"${o.d ? ` stroke-dasharray="${o.d}"` : ""} stroke-linecap="round"/>`;
const R = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${o.f || "none"}" stroke="${o.c === undefined ? INK : o.c}" stroke-width="${o.w || 2}"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
const C = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || "none"}" stroke="${o.c === undefined ? "none" : o.c}" stroke-width="${o.w || 2}"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
const arrowHead = (x, y, dir, c = INK, s = 7) => {
  // dir: angle in degrees (screen), tip at x,y
  const a = (dir * Math.PI) / 180, p = (da) => [x - s * Math.cos(a + da), y - s * Math.sin(a + da)];
  const [x1, y1] = p(0.45), [x2, y2] = p(-0.45);
  return `<polygon points="${x},${y} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="${c}"/>`;
};
// stacked fraction inside an SVG: numerator over bar over denominator, centred at x, bar at y
const sf = (x, y, a, b, o = {}) => {
  const s = o.s || FS, w = Math.max(String(a).length, String(b).length) * s * 0.34 + 4;
  return T(x, y - 3, a, { s, c: o.c, w: o.w }) + L(x - w, y, x + w, y, { w: 1.5, c: o.c || INK }) + T(x, y + s - 1, b, { s, c: o.c, w: o.w });
};
// number line: ticks every `step` between min..max drawn from x0..x1 at height y. labels: fn(value)=>svg or null
const numberLine = ({ x0, x1, y, min, max, step, label, major = () => true, tickH = 6 }) => {
  const sx = (v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  let s = L(x0 - 8, y, x1 + 8, y, { w: 2 });
  for (let v = min; v <= max + 1e-9; v += step) {
    const mj = major(v), x = sx(v);
    s += L(x, y - (mj ? tickH + 3 : tickH - 1), x, y + (mj ? tickH + 3 : tickH - 1), { w: mj ? 2 : 1.5, c: mj ? INK : MUT });
    const lb = label(v, x);
    if (lb) s += lb;
  }
  return { s, sx };
};

/* ---------- reusable visuals ---------- */
const dotRows = () => {
  let s = "";
  const cxs = [45, 128, 211, 294];
  for (let k = 1; k <= 4; k++) {
    const cx = cxs[k - 1], top = 78 - (k - 1) * 15;
    for (let r = 1; r <= k; r++) for (let j = 0; j < r; j++) s += C(cx + (j - (r - 1) / 2) * 17, top + (r - 1) * 15, 5.5, { f: ACC });
    s += T(cx, 108, [1, 3, 6, 10][k - 1], { s: 17, w: 700 });
  }
  return svg(340, 120, s, "Triangles made of dots with 1, 3, 6 and 10 dots");
};
const dotSquares = () => {
  let s = "";
  const cxs = [45, 128, 211, 294];
  for (let n = 1; n <= 4; n++) {
    const cx = cxs[n - 1], top = 78 - (n - 1) * 15;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += C(cx + (j - (n - 1) / 2) * 17, top + i * 15, 5.5, { f: ACC });
    s += T(cx, 108, `${n * n}`, { s: 17, w: 700 });
    s += T(cx, 126, `${n} × ${n}`, { c: MUT });
  }
  return svg(340, 134, s, "Square arrays of dots: 1 by 1, 2 by 2, 3 by 3 and 4 by 4, with 1, 4, 9 and 16 dots");
};
const lineRayVisual = () => {
  let s = "";
  s += T(8, 34, "Segment", { a: "start", w: 600 }) + L(120, 30, 300, 30, { c: ACC, w: 3 }) + C(120, 30, 5, { f: ACC }) + C(300, 30, 5, { f: ACC }) + T(120, 52, "A") + T(300, 52, "B");
  s += T(8, 94, "Line", { a: "start", w: 600 }) + L(104, 90, 326, 90, { c: ACC, w: 3 }) + arrowHead(104, 90, 180, ACC, 10) + arrowHead(326, 90, 0, ACC, 10) + C(150, 90, 5, { f: ACC }) + C(260, 90, 5, { f: ACC }) + T(150, 112, "A") + T(260, 112, "B");
  s += T(8, 154, "Ray", { a: "start", w: 600 }) + L(120, 150, 326, 150, { c: ACC, w: 3 }) + arrowHead(326, 150, 0, ACC, 10) + C(120, 150, 5, { f: ACC }) + C(230, 150, 5, { f: ACC }) + T(120, 172, "A") + T(230, 172, "B");
  return svg(340, 182, s, "A line segment AB with two endpoints, a line AB with arrows both ways, and a ray AB starting at A");
};
const angleTile = (deg, name) => {
  const cx = 50, cy = 64, Ln = 52, r = 20, rad = (deg * Math.PI) / 180;
  const ex = cx + Ln * Math.cos(rad), ey = cy - Ln * Math.sin(rad);
  let s = L(cx, cy, cx + Ln, cy, { w: 2.5 }) + L(cx, cy, ex, ey, { w: 2.5 });
  if (deg === 90) s += `<path d="M ${cx} ${cy - 14} L ${cx + 14} ${cy - 14} L ${cx + 14} ${cy}" fill="none" stroke="${ACC}" stroke-width="2"/>`;
  else {
    const ax = cx + r * Math.cos(rad), ay = cy - r * Math.sin(rad);
    s += `<path d="M ${cx + r} ${cy} A ${r} ${r} 0 ${deg > 180 ? 1 : 0} 0 ${ax.toFixed(1)} ${ay.toFixed(1)}" fill="none" stroke="${ACC}" stroke-width="2.5"/>`;
  }
  s += C(cx, cy, 3.5, { f: INK });
  return svg(110, 120, s, `${name} angle of ${deg} degrees`);
};
const angleGrid = () => {
  const t = [
    [40, "Acute", "between 0° and 90°"],
    [90, "Right", "exactly 90°"],
    [130, "Obtuse", "between 90° and 180°"],
    [180, "Straight", "exactly 180°"],
    [250, "Reflex", "between 180° and 360°"],
  ];
  return `<div class="tiles">${t.map(([d, n, r]) => `<div class="tile">${angleTile(d, n)}<b>${n}</b><span>${r}</span></div>`).join("")}</div>`;
};
const kaprekar = () =>
  `<div class="chain" role="img" aria-label="Kaprekar chain: 2100, then 2088, then 8532, then 6174">${["2100", "2088", "8532", "6174"].map((n, i) => `${i ? '<span class="arr" aria-hidden="true">→</span>' : ""}<span class="chip${i === 3 ? " hit" : ""}">${n}</span>`).join("")}</div>`;
const numberLine300 = () => {
  const { s, sx } = numberLine({ x0: 26, x1: 314, y: 62, min: 300, max: 900, step: 100, label: (v, x) => T(x, 92, v.toLocaleString("en-US"), { w: v === 700 ? 700 : 500, c: v === 700 ? ACC : INK }) });
  const x3 = sx(300), x4 = sx(400);
  return svg(340, 110, s + `<path d="M ${x3} 36 v-8 h${x4 - x3} v8" fill="none" stroke="${ACC}" stroke-width="2"/>` + T((x3 + x4) / 2, 20, "100", { c: ACC, w: 700 }) + C(sx(700), 62, 6, { f: ACC }), "Number line from 300 to 900 in six equal steps of 100, with 700 marked");
};
const tally = (n) => {
  let s = "", x = 4;
  for (let g = 0; g < Math.floor(n / 5); g++) { for (let i = 0; i < 4; i++) s += L(x + i * 7, 4, x + i * 7, 24, { w: 2 }); s += L(x - 4, 22, x + 25, 6, { w: 2 }); x += 38; }
  for (let i = 0; i < n % 5; i++) s += L(x + i * 7, 4, x + i * 7, 24, { w: 2 });
  return svg(168, 28, s, `${n} tally marks`).replace("<svg ", '<svg class="tally" ');
};
const DATA = [["Cricket", 16], ["Kabaddi", 12], ["Chess", 8], ["Football", 20]];
const freqTable = () =>
  `<table><thead><tr><th>Game</th><th>Tally</th><th class="num">Frequency</th></tr></thead><tbody>${DATA.map(([g, n]) => `<tr><td>${g}</td><td>${tally(n)}</td><td class="num">${n}</td></tr>`).join("")}<tr><td><strong>Total</strong></td><td></td><td class="num"><strong>56</strong></td></tr></tbody></table>`;
const pictograph = () => {
  let s = "";
  DATA.forEach(([g, n], i) => {
    const y = 28 + i * 42, full = Math.floor(n / 8), half = (n % 8) / 4 === 1;
    s += T(8, y + 5, g, { a: "start" });
    for (let k = 0; k < full; k++) s += C(112 + k * 32, y, 12, { f: ACC });
    if (half) s += `<path d="M ${112 + full * 32} ${y - 12} A 12 12 0 0 0 ${112 + full * 32} ${y + 12} Z" fill="${ACC}"/>`;
  });
  return svg(340, 180, s, "Pictograph of favourite games. Key: one circle is 8 pupils. Cricket 2 circles, Kabaddi 1 and a half, Chess 1, Football 2 and a half.");
};
const barChart = () => {
  const x0 = 56, y0 = 190, top = 20, h = y0 - top, pw = h / 20;
  let s = "";
  for (let v = 0; v <= 20; v += 4) s += L(x0, y0 - v * pw, 330, y0 - v * pw, { c: BD, w: 1 }) + T(x0 - 8, y0 - v * pw + 5, v, { a: "end" });
  s += L(x0, top - 4, x0, y0, { w: 2 }) + L(x0, y0, 330, y0, { w: 2 });
  DATA.forEach(([g, n], i) => {
    const bx = x0 + 14 + i * 66;
    s += R(bx, y0 - n * pw, 42, n * pw, { f: ACC, c: "none" }) + T(bx + 21, y0 - n * pw - 6, n, { w: 700 }) + T(bx + 21, y0 + 20, g);
  });
  s += T(14, 105, "Number of pupils", { r: -90 }) + T(193, 232, "Game", { c: MUT });
  return svg(340, 240, s, "Bar graph of favourite game, Class 6B. Cricket 16, Kabaddi 12, Chess 8, Football 20 pupils. One division is 4 pupils.");
};
const primeGrid = () => {
  const P = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);
  return `<div class="ngrid" role="img" aria-label="Numbers 1 to 35 with the primes 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 and 31 highlighted">${Array.from({ length: 35 }, (_, i) => `<span class="${P.has(i + 1) ? "p" : ""}">${i + 1}</span>`).join("")}</div>`;
};
const factorTree = () => {
  const n = (x, y, v, leaf) => C(x, y, 23, { f: leaf ? ACC : SUB, c: leaf ? "none" : BD, w: 1.5 }) + T(x, y + 6, v, { s: 17, w: 700, c: leaf ? "var(--on-accent)" : INK });
  const e = (x1, y1, x2, y2) => L(x1, y1, x2, y2, { c: BD, w: 2 });
  let s = e(170, 40, 110, 95) + e(170, 40, 230, 95) + e(230, 95, 190, 160) + e(230, 95, 270, 160) + e(270, 160, 240, 215) + e(270, 160, 300, 215);
  s += n(170, 30, 84) + n(110, 95, 7, 1) + n(230, 95, 12) + n(190, 160, 3, 1) + n(270, 160, 4) + n(240, 215, 2, 1) + n(300, 215, 2, 1);
  return svg(340, 245, s, "Factor tree of 84. 84 splits into 7 and 12. 12 splits into 3 and 4. 4 splits into 2 and 2. The prime leaves are 7, 3, 2 and 2.");
};
const rectGrid = () => {
  const cell = 30, x = 62, y = 34;
  let s = R(x, y, 7 * cell, 3 * cell, { f: SOFT, c: ACC, w: 3 });
  for (let i = 1; i < 7; i++) s += L(x + i * cell, y, x + i * cell, y + 3 * cell, { c: ACC, w: 1 });
  for (let j = 1; j < 3; j++) s += L(x, y + j * cell, x + 7 * cell, y + j * cell, { c: ACC, w: 1 });
  s += T(x + 105, 22, "7 cm") + T(36, y + 50, "3 cm");
  return svg(340, 140, s, "A rectangle 7 cm long and 3 cm wide split into 21 unit squares");
};
const lShape = () => {
  const k = 24, x = 62, y = 34;
  let s = `<path d="M ${x} ${y} H ${x + 7 * k} V ${y + 4 * k} H ${x + 9 * k} V ${y + 6 * k} H ${x} Z" fill="${SOFT}" stroke="${ACC}" stroke-width="3"/>`;
  s += R(x + 7 * k, y, 2 * k, 4 * k, { c: MUT, w: 1.5, d: "5 4" });
  s += T(x + 4.5 * k, 22, "9 m") + T(36, y + 3 * k + 5, "6 m") + T(x + 8 * k, y + 2 * k + 5, "2 × 4", { c: MUT }) + T(x + 3.5 * k, y + 3 * k, "46 m²", { w: 700, c: ACC, s: 17 });
  return svg(340, 200, s, "An L-shaped floor made from a 9 m by 6 m rectangle with a 2 m by 4 m corner removed. Its area is 46 square metres.");
};
const triangleVis = () => {
  const x0 = 50, y0 = 112, bw = 220, ax = 130, ay = 12;
  let s = `<polygon points="${x0},${y0} ${x0 + bw},${y0} ${ax},${ay}" fill="${SOFT}" stroke="${ACC}" stroke-width="3" stroke-linejoin="round"/>`;
  s += L(ax, ay, ax, y0, { c: INK, w: 2, d: "5 4" }) + `<path d="M ${ax} ${y0 - 12} h 12 v 12" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  s += T(x0 + bw / 2, y0 + 22, "base 11 cm") + T(ax + 8, 98, "height 6 cm", { a: "start" });
  return svg(340, 140, s, "A triangle with base 11 cm and a dashed perpendicular height of 6 cm");
};
const sfBar = (x, y, w, parts, shaded, color = ACC) => {
  let s = "";
  for (let i = 0; i < parts; i++) s += R(x + (i * w) / parts, y, w / parts, 26, { f: i < shaded ? color : SURF, c: INK, w: 1.5 });
  return s;
};
const fracNumberLine = () => {
  const { s, sx } = numberLine({
    x0: 24, x1: 314, y: 76, min: 0, max: 2, step: 1 / 6, tickH: 5,
    major: (v) => Math.abs(v - Math.round(v)) < 1e-6,
    label: (v, x) => (Math.abs(v - Math.round(v)) < 1e-6 ? T(x, 104, Math.round(v), { s: 15, w: 700 }) : null),
  });
  return svg(340, 118, s + C(sx(11 / 6), 76, 7, { f: ACC }) + sf(sx(11 / 6), 40, 11, 6, { c: ACC, w: 700, s: 15 }), "Number line from 0 to 2 divided into sixths. The point 11 over 6 is marked just before 2.");
};
const fracWall = () => {
  let s = T(8, 24, "1", { a: "start", s: 16, w: 700 }) + sfBar(62, 8, 268, 1, 1, SOFT);
  s += sf(30, 78, 3, 4, { s: 15 }) + sfBar(62, 56, 268, 4, 3);
  s += sf(30, 128, 6, 8, { s: 15 }) + sfBar(62, 106, 268, 8, 6);
  s += L(62 + 201, 40, 62 + 201, 140, { c: ACC, w: 1.5, d: "4 4" });
  return svg(340, 150, s, "Three bars of the same length. One whole. Three quarters shaded. Six eighths shaded to exactly the same point.");
};
const fracCompare = () => {
  let s = sf(30, 42, 5, 8, { s: 15 }) + sfBar(62, 20, 268, 8, 5) + sf(30, 100, 7, 12, { s: 15 }) + sfBar(62, 78, 268, 12, 7, "var(--accent-mid)");
  return svg(340, 120, s, "Two bars of the same length. Five eighths is shaded slightly further than seven twelfths.");
};
const circleVis = () => {
  const cx = 150, cy = 110, r = 80;
  let s = C(cx, cy, r, { c: INK, w: 2.5 });
  const a1 = (-80 * Math.PI) / 180, a2 = (-30 * Math.PI) / 180;
  s += `<path d="M ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}" fill="none" stroke="${ACC}" stroke-width="6" stroke-linecap="round"/>`;
  s += L(cx - r, cy, cx + r, cy, { c: MUT, w: 1.75, d: "5 4" }) + L(cx, cy, cx + 57, cy + 57, { c: ACC, w: 2.5 }) + C(cx, cy, 4, { f: INK });
  s += T(cx - 12, cy - 10, "O", { w: 700 }) + T(cx + 84, cy + 76, "radius r", { a: "start", c: ACC, w: 700 }) + T(cx - 28, cy + 24, "diameter 2r", { c: MUT }) + T(cx + 92, cy - 62, "arc", { a: "start", c: ACC, w: 700 });
  return svg(340, 210, s, "A circle with centre O, a radius r, a diameter 2r and one highlighted arc");
};
const rectDiag = () => {
  const x0 = 80, y0 = 30, w = 180, h = 110;
  let s = R(x0, y0, w, h, { w: 2.5 }) + L(x0, y0 + h, x0 + w, y0, { c: ACC }) + L(x0, y0, x0 + w, y0 + h, { c: ACC });
  [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]].forEach(([x, y], i) => {
    const dx = i % 2 ? -1 : 1, dy = i < 2 ? 1 : -1;
    s += `<path d="M ${x + dx * 12} ${y} v ${dy * 12} h ${-dx * 12}" fill="none" stroke="${MUT}" stroke-width="1.5"/>`;
  });
  s += T(x0 - 14, y0 + h + 18, "A") + T(x0 + w + 14, y0 + h + 18, "B") + T(x0 + w + 14, y0 - 6, "C") + T(x0 - 14, y0 - 6, "D");
  s += C(x0 + w / 2, y0 + h / 2, 4, { f: INK });
  return svg(340, 180, s, "Rectangle ABCD with both diagonals drawn. The diagonals are equal and cross at their middle points.");
};
const twoCircles = () => {
  const A = 115, B = 225, cy = 105, r = 75, dy = Math.sqrt(r * r - 55 * 55);
  let s = C(A, cy, r, { c: INK, w: 2 }) + C(B, cy, r, { c: INK, w: 2 }) + L(A, cy, B, cy, { c: MUT, w: 1.75, d: "5 4" });
  s += C(A, cy, 4.5, { f: INK }) + C(B, cy, 4.5, { f: INK }) + C(170, cy - dy, 6, { f: ACC }) + C(170, cy + dy, 6, { f: ACC });
  s += T(A - 6, cy + 22, "A", { w: 700 }) + T(B + 6, cy + 22, "B", { w: 700 });
  return svg(340, 200, s, "Two circles of equal radius centred at A and B. They cross at two points, one above and one below the line AB.");
};
const symGrid = () => {
  const cell = 36, x0 = 26, y0 = 8, S = [[], [3, 4], [2, 3, 4, 5], [1, 2, 5, 6], [2, 3, 4, 5], []];
  let s = "";
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) s += R(x0 + c * cell, y0 + r * cell, cell, cell, { f: S[r].includes(c) ? ACC : SURF, c: BD, w: 1 });
  s += L(x0 + 4 * cell, y0 - 4, x0 + 4 * cell, y0 + 6 * cell + 4, { c: INK, w: 3, d: "7 5" });
  return svg(340, 232, s, "A grid of 8 columns and 6 rows with a dashed vertical mirror line down the middle. The shaded shape on the left is the exact mirror image of the shape on the right.");
};
const squareTurns = () => {
  let s = "";
  const pos = [[0, 0], [1, 0], [1, 1], [0, 1]];
  pos.forEach(([px, py], i) => {
    const x = 14 + i * 82;
    s += R(x, 12, 58, 58, { w: 2.5 }) + C(x + 14 + px * 30, 26 + py * 30, 7, { f: ACC }) + T(x + 29, 96, `${i * 90}°`, { s: 15 });
  });
  return svg(340, 108, s, "A square with a dot in one corner, turned by 0, 90, 180 and 270 degrees. After 90, 180 and 270 degrees the dot has moved to a new corner.");
};
const hopLine = () => {
  const { s, sx } = numberLine({ x0: 22, x1: 318, y: 96, min: -7, max: 7, step: 1, label: (v, x) => T(x, 128, String(v).replace("-", "−"), { s: 13.5, w: v === 0 ? 700 : 500 }), major: (v) => v === 0 });
  const a = sx(-5), b = sx(4);
  return svg(340, 140, s + `<path d="M ${a} 88 Q ${(a + b) / 2} 14 ${b - 3} 86" fill="none" stroke="${ACC}" stroke-width="3"/>` + arrowHead(b, 90, 80, ACC, 10) + C(a, 96, 6, { f: INK }) + C(b, 96, 6, { f: ACC }) + T((a + b) / 2, 28, "−5 + 9 = 4", { c: ACC, w: 700, s: 15 }), "Number line from minus 7 to 7. An arrow hops 9 steps right from minus 5 and lands on 4.");
};
const tokenStep = (n, title, inner, note) => `<li class="tstep"><b>${n}. ${title}</b><div class="tokens">${inner}</div>${note ? `<p class="tnote">${note}</p>` : ""}</li>`;
const tk = (s) => `<span class="tk ${s === "+" ? "pos" : "neg"}" aria-label="${s === "+" ? "positive token" : "negative token"}">${s === "+" ? "+" : "−"}</span>`;
const zp = () => `<span class="zp" aria-label="zero pair">${tk("+")}${tk("−")}</span>`;
const tokenVis = () =>
  `<ol class="tsteps">${tokenStep(1, "Start with 2", tk("+") + tk("+"))}${tokenStep(2, "Add 3 zero pairs. Each pair is worth 0.", tk("+") + tk("+") + zp() + zp() + zp())}${tokenStep(3, "Take away the 3 negative tokens", tk("+").repeat(5), "5 positive tokens are left, so 2 − (−3) = 5.")}</ol>`;
const symTable = () =>
  `<table><thead><tr><th>Shape</th><th class="num">Mirror lines</th><th class="num">Turn order</th></tr></thead><tbody>${[["Equilateral triangle", 3, 3], ["Square", 4, 4], ["Rectangle (not a square)", 2, 2], ["Regular pentagon", 5, 5], ["Scalene triangle", 0, 1]].map(([s, a, b]) => `<tr><td>${s}</td><td class="num">${a}</td><td class="num">${b}</td></tr>`).join("")}</tbody></table>`;
const rulesTable = () =>
  `<table><thead><tr><th>Rule</th><th class="num">Example</th></tr></thead><tbody>${[["Two positives: add", "2 + 7 = 9"], ["Two negatives: add, keep the minus", "−4 + (−9) = −13"], ["Different signs: subtract the smaller size from the larger, keep the sign of the larger", "−11 + 6 = −5"], ["Opposites make 0", "4 + (−4) = 0"], ["Subtracting a negative: add the opposite", "2 − (−7) = 9"]].map(([a, b]) => `<tr><td>${a}</td><td class="num">${b}</td></tr>`).join("")}</tbody></table>`;
const seqChips = () => {
  const S = [["Counting numbers", "1, 2, 3, 4, 5", "add 1"], ["Odd numbers", "1, 3, 5, 7, 9", "add 2"], ["Even numbers", "2, 4, 6, 8, 10", "add 2"], ["Triangular numbers", "1, 3, 6, 10, 15", "add 2, then 3, then 4, then 5"], ["Square numbers", "1, 4, 9, 16, 25", "1×1, 2×2, 3×3, …"], ["Cube numbers", "1, 8, 27, 64, 125", "1×1×1, 2×2×2, …"], ["Virahāṅka numbers", "1, 2, 3, 5, 8, 13, 21", "add the two terms before"], ["Powers of two", "1, 2, 4, 8, 16", "double each time"], ["Powers of three", "1, 3, 9, 27, 81", "triple each time"]];
  return `<dl class="seq">${S.map(([n, t, r]) => `<div><dt>${n}</dt><dd><span class="terms">${t}</span><span class="rule">${r}</span></dd></div>`).join("")}</dl>`;
};

/* ---------- content ---------- */
const P = (s) => ({ p: s }), H = (s) => ({ h: s }), V = (html, cap) => ({ v: html, cap }), RAW = (html) => ({ raw: html }), OL = (a) => ({ ol: a }), UL = (a) => ({ ul: a });
const CH = {};

CH[1] = {
  title: "Patterns in Mathematics",
  learn: "spot the rule in a pattern, meet the number sequences mathematicians love, and see them as dots.",
  body: [
    H("What is a pattern?"),
    P("A **pattern** is something that repeats in a way you can describe. It can be in numbers, shapes or arrangements."),
    P("A **sequence** is a list of numbers in order. Each number in the list is called a **term**."),
    P("A **rule** tells you how to get the next term. It can use the term before, or the place of the term in the list."),
    P("Look at 4, 8, 12. If the rule is “add 4”, the next term is 16. Another rule could fit these three terms and then change. So always say your rule."),
    P("A **conjecture** is a guess that you think is always true. Test it on many cases. One case where it fails is a **counterexample**, and it shows the guess is wrong."),
    H("Number sequences to know"),
    RAW(seqChips()),
    P("Virahāṅka numbers are linked to the way Indian scholars counted rhythms in poetry."),
    H("See numbers as dots"),
    P("Dots show why these numbers have their names."),
    P("A **triangular number** is the sum of the first *n* counting numbers. For example, 1 + 2 + 3 + 4 = 10."),
    V(dotRows(), "Triangular numbers: rows of 1, 2, 3 and 4 dots make 1, 3, 6 and 10 dots."),
    P("A **square number** is an *n* by *n* array of dots, so it equals *n* × *n*."),
    V(dotSquares(), "Square numbers: 1 × 1, 2 × 2, 3 × 3 and 4 × 4 make 1, 4, 9 and 16 dots."),
    P("A **cube number** is an *n* by *n* by *n* stack of dots. For example, 3 × 3 × 3 = 27."),
  ],
  ex: { t: "Add the first 5 odd numbers", steps: ["Write them: 1, 3, 5, 7, 9.", "Add them one at a time: 1 + 3 = 4, then 4 + 5 = 9, then 9 + 7 = 16, then 16 + 9 = 25.", "Notice that 25 = 5 × 5. It is a square number."], ans: "The sum of the first *n* odd numbers is *n* × *n*. Here *n* = 5, so the sum is 25." },
  key: ["A rule must work for every term, not just the first few.", "Adding the same amount each time is one kind of growth. Doubling or tripling is another.", "A number can belong to more than one sequence. The number 1 is triangular, square and a cube."],
  care: "Three terms that fit a rule do not prove the rule. Check more terms before you trust it.",
  chk: { q: "What is the next triangular number after 1, 3, 6, 10?", a: "15. Each step adds one more than the step before: +2, +3, +4, then +5." },
};

CH[2] = {
  title: "Lines and Angles",
  learn: "name points, lines and rays, sort angles by size, and measure them with a protractor.",
  body: [
    H("Points, segments, lines and rays"),
    P("A **point** shows a position. We name it with a capital letter, like A."),
    P("A **line segment** joins two points called endpoints. You can measure its length."),
    P("A **line** goes on forever in both directions. Two points are enough to name it."),
    P("A **ray** starts at one point and goes on forever in one direction. In ray AB, the starting point is A."),
    V(lineRayVisual(), "A segment AB, a line AB and a ray AB."),
    H("Angles"),
    P("An **angle** is made by two rays that start at the same point. That point is the **vertex**. The rays are the **arms**."),
    P("In angle PQR, the middle letter Q is the vertex."),
    P("The size of an angle is how far one arm turns. It does not depend on how long you draw the arms."),
    H("Special angles"),
    P("A **full turn** is 360°. A **straight angle** is half a turn, 180°. A **right angle** is a quarter turn, 90°."),
    P("One **degree** is {1/360} of a full turn."),
    P("Two lines that meet at a right angle are **perpendicular**."),
    H("Types of angles"),
    P("Compare an angle with 90° and 180° to name it."),
    RAW(angleGrid()),
    H("Measuring with a protractor"),
    OL(["Put the centre of the protractor on the vertex.", "Line up the baseline with one arm.", "Start at the zero on that arm.", "Follow the other arm to the number on the same scale."]),
    P("Sometimes neither arm sits on zero, but both readings are on the same scale. Subtract them. Readings 26° and 68° give 68° − 26° = 42°."),
    P("Estimate first. A 65° angle read from the wrong scale looks like 115°. Your estimate will warn you."),
  ],
  ex: { t: "A half-turn of 180° contains a turn of 71°. How much is left?", steps: ["The whole half-turn is 180°.", "Take away the known turn: 180° − 71°.", "180° − 71° = 109°."], ans: "109°. Also, an outside turn of 250° leaves a smaller turn of 360° − 250° = 110°." },
  key: ["The size of an angle is the turn between its arms.", "Acute is under 90°. Obtuse is between 90° and 180°. Reflex is between 180° and 360°.", "Estimate before you read a protractor, then check the scale."],
  care: "A longer arm does not make a bigger angle.",
  chk: { q: "Is an angle of 130° acute, obtuse or reflex?", a: "Obtuse, because 130° is between 90° and 180°." },
};

CH[3] = {
  title: "Number Play",
  learn: "play with digits, number lines and number rules, and learn to estimate.",
  body: [
    H("Place value and digit sums"),
    P("The **digit sum** adds only the digits. For 5,037 it is 5 + 0 + 3 + 7 = 15."),
    P("The **value** of a number counts each digit’s place. 5,037 is 5 thousands, 0 hundreds, 3 tens and 7 ones."),
    P("Rearranging digits changes the value but not the digit sum."),
    P("To make the largest number from some digits, put the biggest digit first."),
    H("Number lines"),
    P("On a number line, numbers grow to the right. Equal gaps in value have equal lengths."),
    P("Take a line from 300 to 900 with 6 equal steps. Each step is (900 − 300) ÷ 6 = 100."),
    P("So the marks are 300, 400, 500, 600, 700, 800 and 900. The fourth mark after 300 is 700."),
    V(numberLine300(), "A number line from 300 to 900. Each step is 100."),
    H("Kaprekar’s routine"),
    P("Pick a 4-digit number with at least two different digits. Then repeat these steps."),
    OL(["Arrange its digits from largest to smallest to make the biggest number.", "Arrange them from smallest to largest to make the smallest number.", "Subtract the small number from the big one. Keep four digits."]),
    P("Start with 2100. First, 2100 − 0012 = 2088. Next, 8820 − 0288 = 8532. Next, 8532 − 2358 = 6174."),
    V(kaprekar(), "Starting from 2100, the routine reaches 6174."),
    P("From 6174, the digits give 7641 − 1467 = 6174 again. The number stays at 6174."),
    H("Palindromes and the Collatz rule"),
    P("A **palindrome** reads the same forwards and backwards, like 7447."),
    P("In reverse-and-add, you reverse the digits and add. For example, 52 + 25 = 77, a palindrome."),
    P("The Collatz rule: if the number is even, halve it. If it is odd, multiply by 3 and add 1."),
    P("From 13 you get 13, 40, 20, 10, 5, 16, 8, 4, 2, 1. Nobody knows yet whether every starting number reaches 1."),
    H("Mental maths and estimates"),
    P("297 + 148: move 3 from 148 to 297. That gives 300 + 145 = 445."),
    P("642 − 296: add 4 to both numbers. That gives 646 − 300 = 346. The difference stays the same."),
    P("An **estimate** is a quick answer that is close, not exact. The sign ≈ means “is about”."),
  ],
  ex: { t: "Estimate 497 × 19", steps: ["Round 497 to 500.", "Round 19 to 20.", "Multiply: 500 × 20 = 10,000."], ans: "497 × 19 ≈ 10,000." },
  key: ["Adding or subtracting the same amount from both numbers keeps a difference the same.", "Round numbers to estimate, then use the estimate to check an exact answer.", "A digit sum does not change when you rearrange the digits."],
  care: "An estimate is not the exact answer. Write ≈, not =.",
  chk: { q: "Work out 297 + 148 using 300.", a: "300 + 145 = 445." },
};

CH[4] = {
  title: "Data Handling and Presentation",
  learn: "collect data, show it with tally marks, pictographs and bar graphs, and read graphs carefully.",
  body: [
    H("Collecting and counting"),
    P("**Data** are facts or counts you collect to answer a question."),
    P("The **frequency** of a category is how many times it appears."),
    P("Class 6B voted for their favourite game. We make a tally mark for each vote. The fifth mark crosses a group of four. So two full groups and one more mark is 11."),
    RAW(freqTable()),
    P("Check the total: 16 + 12 + 8 + 20 = 56 pupils."),
    H("Pictographs"),
    P("A **pictograph** uses repeated symbols. The **key** tells you what one symbol is worth. A half symbol is half of that."),
    V(pictograph(), "Key: 1 circle = 8 pupils. A half circle = 4 pupils."),
    P("If one symbol is 8, then 2 and a half symbols show {2 1/2} × 8 = 20."),
    H("Bar graphs"),
    P("In a **bar graph**, each bar stands for one category. Bars have equal width, with gaps between them. They all start at zero."),
    V(barChart(), "Favourite game, Class 6B. 1 division = 4 pupils."),
    P("The scale goes up in equal steps. If one division is 4, then 5 divisions are 20."),
    H("Reading a graph"),
    P("Read the title, the labels and the scale first."),
    P("Compare two bars by subtracting. Cricket has 16 and Chess has 8. So Cricket has 16 − 8 = 8 more pupils."),
    P("Two graphs can look the same but show different values if their scales are different. A scale that is missing or cut off can mislead."),
    P("A picture can also mislead. If you make an icon twice as tall and twice as wide, its area becomes four times bigger."),
  ],
  ex: { t: "How many more pupils chose Football than Kabaddi?", steps: ["Read Football: 20.", "Read Kabaddi: 12.", "Subtract: 20 − 12 = 8."], ans: "8 more pupils chose Football." },
  key: ["The frequencies add up to the number of observations.", "Read the key or the scale before you read a symbol or a bar.", "Bars in a bar graph have equal widths and start at zero."],
  care: "Bigger pictures do not always mean bigger numbers. Check the scale.",
  chk: { q: "One symbol is worth 8. What do 2 and a half symbols show?", a: "{2 1/2} × 8 = 20." },
};

CH[5] = {
  title: "Prime Time",
  learn: "find factors and multiples, spot primes, break numbers into prime factors, and test divisibility.",
  body: [
    H("Factors and multiples"),
    P("A **factor** of a number divides it exactly, with nothing left over."),
    P("A **multiple** of a number is what you get by multiplying it by 1, 2, 3 and so on."),
    P("To find all factors of 36, list pairs that multiply to 36: 1 × 36, 2 × 18, 3 × 12, 4 × 9 and 6 × 6."),
    P("Stop when the pairs repeat. The factors of 36 are 1, 2, 3, 4, 6, 9, 12, 18 and 36. Write 6 only once."),
    P("A **common factor** divides two numbers. The common factors of 15 and 20 are 1 and 5."),
    P("A **common multiple** is a multiple of both numbers. The common multiples of 15 and 20 start 60, 120, …"),
    H("Primes and composites"),
    P("A **prime number** has exactly two factors: 1 and itself."),
    P("A **composite number** has more than two factors."),
    P("The numbers 0 and 1 are neither prime nor composite. The number 2 is the only even prime."),
    P("Odd numbers are not always prime. For example, 49 = 7 × 7."),
    P("The **Sieve of Eratosthenes** finds primes. List numbers from 2. Keep the smallest number that is not crossed out, then cross out its multiples. Repeat. For numbers up to 35, the primes are 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 and 31."),
    RAW(primeGrid()),
    P("Two numbers are **co-prime** if the only factor they share is 1. For example, 8 and 15 are co-prime, though neither is prime."),
    P("A **perfect number** equals the sum of its factors, not counting itself. For example, 1 + 2 + 4 + 7 + 14 = 28."),
    H("Prime factorisation"),
    P("Every number greater than 1 can be written as a product of primes. A **factor tree** shows how."),
    V(factorTree(), "Factor tree of 84. The prime leaves are 7, 3, 2 and 2."),
    H("Divisibility tests"),
    UL(["By 2: the last digit is 0, 2, 4, 6 or 8.", "By 5: the last digit is 0 or 5.", "By 10: the last digit is 0.", "By 4: the number made by the last two digits is divisible by 4.", "By 8: the number made by the last three digits is divisible by 8."]),
    P("Test 6,124. The last two digits make 24, and 4 divides 24. So 4 divides 6,124. The last three digits make 124. Dividing 124 by 8 leaves remainder 4. So 8 does not divide 6,124."),
  ],
  ex: { t: "Write 84 as a product of primes", steps: ["Split 84 = 7 × 12.", "Split 12 = 3 × 4, and 4 = 2 × 2.", "The leaves are 2, 2, 3 and 7. All are prime.", "Check: 2 × 2 × 3 × 7 = 84."], ans: "84 = 2 × 2 × 3 × 7." },
  key: ["A prime has exactly two factors. A composite has more.", "Keep every repeated prime factor: 84 has two 2s.", "However you split a number, you reach the same prime factors."],
  care: "A number that ends in an odd digit is not always prime. Check 49 = 7 × 7.",
  chk: { q: "Is 49 prime?", a: "No. 49 = 7 × 7, so its factors are 1, 7 and 49." },
};

CH[6] = {
  title: "Perimeter and Area",
  learn: "measure the distance around a shape, the space inside it, and the area of triangles and joined shapes.",
  body: [
    H("Perimeter"),
    P("**Perimeter** is the total length around the edge of a closed shape. Add each side once."),
    P("A rectangle with length *l* and width *w* has perimeter 2 × (*l* + *w*). A square with side *s* has perimeter 4 × *s*."),
    P("A triangle’s perimeter is *a* + *b* + *c*. For a shape with *n* equal sides of length *s*, the perimeter is *n* × *s*."),
    P("A 9 cm by 4 cm rectangle has perimeter 2 × (9 + 4) = 26 cm."),
    H("Area"),
    P("**Area** is the amount of flat space a shape covers. We count it in square units."),
    P("A square with sides of 1 cm has an area of 1 cm². A rectangle has area *l* × *w*. A square has area *s* × *s*."),
    V(rectGrid(), "A 7 cm by 3 cm rectangle. Perimeter 20 cm. Area 21 cm²."),
    P("Take 1 m = 100 cm. Then 1 m² = 100 × 100 = 10,000 cm². Do not use 100."),
    P("Rectangles with the same perimeter can have different areas. A 1 by 7 and a 3 by 5 rectangle both have perimeter 16 cm. Their areas are 7 cm² and 15 cm²."),
    H("Triangles"),
    P("The **height** of a triangle is the straight (perpendicular) distance from the top corner to the base. A sloping side is not the height."),
    P("A diagonal cuts a rectangle into two equal triangles. So a triangle’s area is half of base × height."),
    V(triangleVis(), "A triangle with base 11 cm and height 6 cm. Area = 11 × 6 ÷ 2 = 33 cm²."),
    H("Joined shapes"),
    P("Split a shape into rectangles and triangles, then add their areas. Or take a missing piece away from a big rectangle."),
    P("An L-shaped floor is a 9 m by 6 m rectangle with a 2 m by 4 m corner removed. Its area is 54 − 8 = 46 m²."),
    V(lShape(), "An L-shaped floor. Area = 9 × 6 − 2 × 4 = 46 m²."),
  ],
  ex: { t: "A rectangle has perimeter 34 m and length 11 m. Find its width.", steps: ["Half of the perimeter is length + width: 34 ÷ 2 = 17 m.", "Width = 17 − 11."], ans: "The width is 6 m." },
  key: ["Perimeter is a length, in units like cm. Area counts squares, in units like cm².", "A triangle’s area is half of base × height.", "Different ways of splitting a shape give the same area."],
  care: "The same perimeter does not mean the same area.",
  chk: { q: "What is the area of a 7 cm by 3 cm rectangle?", a: "7 × 3 = 21 cm²." },
};

CH[7] = {
  title: "Fractions",
  learn: "share things equally, write and compare fractions, and add them.",
  body: [
    H("Parts of a whole"),
    P("Share 5 equal loaves among 4 people. Each person gets {5/4} of a loaf."),
    P("In a fraction, the **denominator** (bottom number) tells how many equal parts make one whole. The **numerator** (top number) counts how many parts you have."),
    P("So {7/9} means seven parts, each one {1/9}. A **unit fraction** has 1 on top."),
    P("The bigger the denominator, the smaller each part."),
    P("A fraction is less than 1 when the numerator is smaller than the denominator. It equals 1 when they are the same. It is more than 1 when the numerator is bigger."),
    H("Fractions on a number line"),
    P("To mark {11/6}, split each whole into 6 equal steps. Count 11 steps from 0. You pass 1 at {6/6} and take 5 more steps."),
    V(fracNumberLine(), "Marked on the line: {11/6}, which is the same as {1 5/6}."),
    H("Mixed numbers"),
    P("A **mixed number** has a whole part and a fraction part. {3 2/7} means 3 + {2/7}."),
    P("To change {23/7} to a mixed number, divide 23 by 7. You get 3 with remainder 2. So {23/7} = {3 2/7}."),
    P("To go back, multiply the whole by the denominator and add the numerator. {4 3/8} = (8 × 4 + 3) ÷ 8 = {35/8}."),
    H("Equivalent fractions"),
    P("**Equivalent fractions** name the same amount. Multiply the top and bottom by the same number. {5/7} = {15/21}, and {3/4} = {6/8}."),
    V(fracWall(), "{3/4} and {6/8} shade the same length."),
    P("To write a fraction in **simplest form**, divide the top and bottom by their highest common factor. For {42/56}, divide both by 14 to get {3/4}."),
    P("You can check equivalence by cross-multiplying. {8/12} = {14/21} because 8 × 21 = 168 and 12 × 14 = 168."),
    H("Comparing and adding"),
    P("With the same denominator, compare the numerators."),
    P("With different denominators, first write both with the same denominator. For {5/8} and {7/12}, use 24. They become {15/24} and {14/24}. So {5/8} is greater."),
    V(fracCompare(), "{5/8} and {7/12} on bars of equal length."),
    P("To add fractions, make the denominators the same. Then add the numerators. The Indian mathematician Brahmagupta described this common-denominator method."),
  ],
  ex: { t: "Add {1/3} + {1/4}", steps: ["A common denominator for 3 and 4 is 12.", "{1/3} = {4/12} and {1/4} = {3/12}.", "Add the numerators: 4 + 3 = 7. The denominator stays 12."], ans: "{1/3} + {1/4} = {7/12}." },
  key: ["Multiplying the top and bottom by the same number keeps the fraction equal.", "To compare or add fractions, use the same denominator first.", "Only compare fractions of the same whole."],
  care: "Adding the same number to the top and bottom changes the fraction.",
  chk: { q: "Write {23/7} as a mixed number.", a: "{3 2/7}, because 23 = 7 × 3 + 2." },
};

CH[8] = {
  title: "Playing with Constructions",
  learn: "draw circles and rectangles exactly with a ruler, protractor and compass.",
  body: [
    H("Circles"),
    P("A **circle** is all the points that are the same distance from a fixed point. That point is the **centre**, O. The distance is the **radius**, *r*."),
    P("The **diameter** is 2*r*. An **arc** is a part of the circle."),
    V(circleVis(), "A circle with its centre, radius, diameter and an arc."),
    P("To draw a circle, use the ruler to set the compass to the radius. Put the point on the centre. Swing the pencil round."),
    H("Rectangles and squares"),
    P("A **rectangle** has four right angles. Its opposite sides are equal and parallel."),
    P("A **square** is a rectangle with all sides equal."),
    P("Name the corners in order around the shape. In rectangle ABCD, AB and CD are opposite sides. A **diagonal** joins corners that are not next to each other. AC and BD are diagonals."),
    V(rectDiag(), "The diagonals of a rectangle are equal. They cut each other in half."),
    P("In a square, the diagonals also cross at right angles. They split each corner into two 45° angles."),
    H("Constructing a rectangle"),
    P("To draw a rectangle with length *l* and width *w*:"),
    OL(["Draw AB with length *l*.", "At A and at B, draw lines at right angles to AB, on the same side.", "Mark D and C at distance *w* along these lines.", "Join D to C.", "Check the four angles and the opposite sides."]),
    P("For a square, use *w* = *l*."),
    P("You can also start with a side AB = *s* and a diagonal AC = *d*. The diagonal must be longer than the side. Draw a line at right angles to AB at B. Then draw an arc of radius *d* from A. It cuts the line at C."),
    H("Equal distances"),
    P("Draw two circles with the same radius *r*, centred at A and B. Let AB = *d*."),
    P("If *r* is more than {d/2}, the circles meet at two points. If *r* equals {d/2}, they meet at one point, the middle of AB. If *r* is less than {d/2}, they do not meet."),
    V(twoCircles(), "Two circles of equal radius meet at two points that are the same distance from A and from B."),
    P("If *r* = *d*, the meeting points make equilateral triangles on AB."),
  ],
  ex: { t: "Construct a rectangle 6 cm by 4 cm", steps: ["Draw AB = 6 cm.", "Draw lines at right angles at A and B, on the same side.", "Mark D and C 4 cm up each line.", "Join D to C and check."], ans: "ABCD is the rectangle." },
  key: ["Use the ruler for lengths, the protractor for angles and the compass for equal distances.", "Check each finished drawing by measuring.", "The diagonals of a rectangle are equal and cut each other in half."],
  care: "Four equal sides do not always make a square.",
  chk: { q: "A circle has radius 5 cm. What is its diameter?", a: "2 × 5 = 10 cm." },
};

CH[9] = {
  title: "Symmetry",
  learn: "find lines of symmetry, turn shapes, and count how often a shape matches itself.",
  body: [
    H("Lines of symmetry"),
    P("A **line of symmetry** is a line where you can fold a shape so that both halves match exactly."),
    P("Points on the line stay where they are. Matching points are the same distance from the line, on opposite sides."),
    V(symGrid(), "The dashed line is a line of symmetry. The right side is a mirror image of the left."),
    P("To finish a symmetric shape on a grid, move each point straight to the line. Then move the same distance beyond it."),
    P("Equal areas are not enough. A diagonal of a rectangle that is not a square makes two equal halves, but it is not a line of symmetry."),
    P("An equilateral triangle has 3 lines of symmetry. An isosceles triangle with two equal sides has 1. A scalene triangle has 0."),
    P("A rectangle that is not a square has 2. A square has 4. A regular shape with *n* sides has *n*. A circle has infinitely many."),
    H("Rotational symmetry"),
    P("A shape has **rotational symmetry** if turning it about its centre makes it match itself before a full turn."),
    V(squareTurns(), "A square matches itself after every 90° turn."),
    P("The **smallest matching turn** is called α. The **order** of rotation is how many times it matches in one full turn. Order = 360° ÷ α."),
    P("A square has α = 90°, so its order is 360 ÷ 90 = 4. A rectangle that is not a square has α = 180°, so its order is 2."),
    P("Seven equal arms give α = 360° ÷ 7 = {51 3/7}°. A shape with no match before 360° has order 1."),
    H("Reflection and rotation together"),
    P("Check the two kinds of symmetry separately. Include colours and marks in your check."),
    RAW(symTable()),
    P("A parallelogram with unequal sides (and no right angles) has a half-turn symmetry but no line of symmetry. An isosceles triangle has a line of symmetry but no turn symmetry."),
  ],
  ex: { t: "Find the order of rotational symmetry of a square", steps: ["The smallest matching turn is 90°.", "Order = 360 ÷ 90."], ans: "The order is 4." },
  key: ["Fold a shape along a line to test for a line of symmetry.", "Order of rotation = 360° ÷ the smallest matching turn.", "A full turn always matches."],
  care: "Equal halves do not always mean a line of symmetry. Test the fold.",
  chk: { q: "How many lines of symmetry does a rectangle that is not a square have?", a: "2." },
};

CH[10] = {
  title: "The Other Side of Zero",
  learn: "use negative numbers, add and subtract integers, and use them in real situations.",
  body: [
    H("Integers and opposites"),
    P("**Integers** are the numbers …, −3, −2, −1, 0, 1, 2, 3, … Zero is neither positive nor negative."),
    P("**Opposites** like 4 and −4 are the same distance from zero, on opposite sides."),
    P("On a number line, numbers grow to the right. So −8 is smaller than −3, because it is further left."),
    P("In a building, the ground floor is 0. Floors above are positive. Floors below ground are negative."),
    P("A position of −4 says where you are. A move of −4 says you go down 4 steps."),
    H("Adding and subtracting"),
    P("To add, start at the first number and move by the second. For −5 + 9, start at −5 and move 9 to the right. You reach 4."),
    V(hopLine(), "−5 + 9 = 4: start at −5 and hop 9 to the right."),
    P("To subtract, add the opposite. So *a* − *b* = *a* + (−*b*), and *a* − (−*b*) = *a* + *b*."),
    P("For example, −4 − (−7) = −4 + 7 = 3."),
    P("The change from a start to a target is target − start. From 2 to −5 the change is −5 − 2 = −7. The distance is 7."),
    H("Tokens"),
    P("A positive token is worth +1. A negative token is worth −1. One of each makes a **zero pair**, worth 0. You can add or remove zero pairs freely."),
    RAW(tokenVis()),
    H("Rules for adding and subtracting"),
    P("Long ago, the Indian mathematician Brahmagupta wrote rules for adding and subtracting fortunes (positive) and debts (negative)."),
    RAW(rulesTable()),
    H("Integers in real life"),
    P("First decide what zero means and which direction is positive."),
    P("A temperature can be below zero. From −4 °C to 3 °C, the temperature rises 7 °C."),
    P("A debt is negative money."),
    P("Years have no year 0. The next year after 1 BCE is 1 CE. From the start of 2 BCE to the start of 3 CE is 4 years."),
  ],
  ex: { t: "Work out −4 − (−7)", steps: ["Subtracting −7 is the same as adding 7.", "So work out −4 + 7: start at −4 and move 7 to the right.", "You reach 3."], ans: "−4 − (−7) = 3." },
  key: ["Subtracting a number is the same as adding its opposite.", "On a number line, the number further left is smaller.", "Say what zero means and which way is positive before you calculate."],
  care: "−8 is smaller than −3, even though 8 is bigger than 3.",
  chk: { q: "What is −11 + 6?", a: "−5. The signs are different, so subtract 6 from 11 and keep the sign of the larger size, which is negative." },
};

/* ---------- page template ---------- */
const CSS = `
:root{--bg:#fbfbfa;--surface:#fff;--surface-subtle:#f4f4f2;--ink:#191b1a;--ink-muted:#4f5754;--border:#e8e8e5;--border-strong:#cfd2ce;--accent:#1f6f5c;--accent-soft:#e6f2ee;--accent-ink:#185545;--accent-mid:#6fa898;--on-accent:#fff;--careful:#fdf4e3;--careful-ink:#6f4f0c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#111413;--surface:#181c1b;--surface-subtle:#202624;--ink:#eef1f0;--ink-muted:#a9b3b0;--border:#2c3331;--border-strong:#47504d;--accent:#3ea88e;--accent-soft:#172e28;--accent-ink:#8cd8c5;--accent-mid:#2b6f5e;--on-accent:#0b1210;--careful:#2b2414;--careful-ink:#e7c987}}
html[data-theme="dark"]{--bg:#111413;--surface:#181c1b;--surface-subtle:#202624;--ink:#eef1f0;--ink-muted:#a9b3b0;--border:#2c3331;--border-strong:#47504d;--accent:#3ea88e;--accent-soft:#172e28;--accent-ink:#8cd8c5;--accent-mid:#2b6f5e;--on-accent:#0b1210;--careful:#2b2414;--careful-ink:#e7c987}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;padding:24px 16px 56px;background:var(--bg);color:var(--ink);font:16px/1.65 'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:680px;margin:0 auto}
h1,h2,.label,.ex-label,.ex-title,summary{font-family:'Plus Jakarta Sans','Inter',system-ui,sans-serif}
.label{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent-ink);background:var(--accent-soft);padding:4px 10px;border-radius:999px;margin-bottom:12px}
h1{font-size:clamp(28px,6vw,36px);line-height:1.2;margin:0 0 10px;letter-spacing:-.02em}
.learn{margin:0 0 28px;color:var(--ink-muted);font-size:16px}
h2{font-size:21px;line-height:1.3;margin:32px 0 10px;letter-spacing:-.01em}
p{margin:0 0 14px}
strong{font-weight:700}
math{math-style:normal;font-size:1.22em;font-family:'STIX Two Math','Cambria Math','Latin Modern Math',serif;padding:0 .12em}
mfrac{padding:0 .08em}
math mfrac>*{font-size:1em}
.vis{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:14px 12px 10px;margin:6px 0 18px}
.vis svg{display:block;width:100%;max-width:480px;height:auto;margin:0 auto;overflow:visible}
.vis figcaption,.cap{font-size:14px;color:var(--ink-muted);margin:10px 4px 0;text-align:center}
figure{margin:0}
ol,ul{margin:0 0 14px;padding-left:22px}li{margin-bottom:6px}
table{width:100%;border-collapse:collapse;font-size:15px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--border);vertical-align:middle}th{font-size:13px;color:var(--ink-muted);font-weight:600}td.num,th.num{text-align:right;white-space:nowrap}td:first-child{width:50%}
.rawbox{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:10px 14px;margin:6px 0 18px;overflow-x:auto}
.seq{margin:0 0 14px;display:grid;gap:8px}.seq>div{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:10px 14px}
.seq dt{font-weight:600;font-size:15px}.seq dd{margin:2px 0 0;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}.terms{font-size:16px;font-variant-numeric:tabular-nums}.rule{font-size:14px;color:var(--ink-muted)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:6px 0 18px}.tile{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:8px 6px 12px;text-align:center}.tile svg{width:100%;max-width:130px;height:auto;margin:0 auto;display:block}.tile b{display:block;font-size:15px}.tile span{display:block;font-size:14px;color:var(--ink-muted)}
.chain{display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:4px;padding:6px 0}.chip{font-weight:700;font-size:16px;font-variant-numeric:tabular-nums;background:var(--surface-subtle);border:1px solid var(--border-strong);border-radius:10px;padding:7px 8px}.chip.hit{background:var(--accent-soft);border-color:var(--accent);color:var(--accent-ink)}.arr{color:var(--ink-muted);font-size:16px}
.ngrid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;max-width:400px;margin:0 auto}.ngrid span{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);font-size:16px;font-weight:500;font-variant-numeric:tabular-nums}.ngrid .p{background:var(--accent);border-color:var(--accent);color:var(--on-accent);font-weight:700}
.tally{width:100%;max-width:168px;height:auto}
.tsteps{list-style:none;padding:0;margin:0;display:grid;gap:10px}.tstep{background:var(--surface-subtle);border-radius:12px;padding:12px 14px;margin:0}.tokens{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}.tk{display:inline-flex;width:32px;height:32px;border-radius:50%;align-items:center;justify-content:center;font-weight:700;font-size:18px;border:2px solid var(--accent);color:var(--accent-ink);background:var(--surface)}.tk.neg{border-color:var(--ink-muted);color:var(--ink)}.zp{display:inline-flex;gap:4px;padding:4px;border:2px dashed var(--border-strong);border-radius:24px}.tnote{margin:8px 0 0;font-weight:600;color:var(--accent-ink)}
.card{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:18px 20px;margin:28px 0 16px}
.card h2{margin:0 0 10px;font-size:19px}
.example{border-left:4px solid var(--accent)}
.ex-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent-ink);margin:0 0 6px}
.ex-title{font-size:18px;font-weight:700;margin:0 0 12px;line-height:1.35}
.answer{background:var(--accent-soft);color:var(--accent-ink);border-radius:10px;padding:10px 14px;font-weight:600;margin:14px 0 0}
.careful{background:var(--careful);color:var(--careful-ink);border-radius:10px;padding:10px 14px;margin:14px 0 0;font-size:15px}
details{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:16px 20px}
summary{font-weight:600;font-size:16px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:12px;align-items:center}summary::-webkit-details-marker{display:none}
.tog{font-size:14px;color:var(--accent);font-weight:600;white-space:nowrap;border:1px solid var(--accent);border-radius:999px;padding:4px 12px}
details[open] .tog{display:none}.ans{margin:12px 0 0;padding-top:12px;border-top:1px solid var(--border);font-weight:600;color:var(--accent-ink)}
summary:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:8px}
@media (min-width:600px){body{padding:40px 24px 72px}.vis{padding:18px 20px 14px}}
@media (prefers-reduced-motion:no-preference){details[open] .ans{animation:fade .2s ease-out}@keyframes fade{from{opacity:0}to{opacity:1}}}
`;
const SYNC = `<script>
/* Follow the app theme: the app (same origin) sets data-theme on its <html>. */
(function(){try{var r=document.documentElement,p=window.parent&&window.parent!==window?window.parent.document.documentElement:null;
function s(){var t=p&&p.getAttribute("data-theme");if(t==="dark"||t==="light")r.setAttribute("data-theme",t);else r.removeAttribute("data-theme");}
s();if(p)new MutationObserver(s).observe(p,{attributes:true,attributeFilter:["data-theme"]});}catch(e){}})();
</script>`;

const render = (n, c) => {
  let html = "", inList = false;
  for (const b of c.body) {
    if (b.h) html += `<h2>${tx(b.h)}</h2>`;
    else if (b.p) html += `<p>${tx(b.p)}</p>`;
    else if (b.ol) html += `<ol>${b.ol.map((s) => `<li>${tx(s)}</li>`).join("")}</ol>`;
    else if (b.ul) html += `<ul>${b.ul.map((s) => `<li>${tx(s)}</li>`).join("")}</ul>`;
    else if (b.v) html += `<figure class="vis">${b.v}<figcaption>${tx(b.cap)}</figcaption></figure>`;
    else if (b.raw) html += `<div class="${b.raw.startsWith("<div class=\"tiles") || b.raw.startsWith("<dl") ? "" : "rawbox"}">${b.raw}</div>`;
  }
  const ex = c.ex;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.title} | VIDYA Class 6 Maths</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<main>
<header>
<span class="label">Class 6 · Chapter ${n}</span>
<h1>${c.title}</h1>
<p class="learn"><strong>In this lesson</strong> you will ${tx(c.learn)}</p>
</header>
${html}
<section class="card example" aria-labelledby="ex">
<p class="ex-label" id="ex">Worked example</p>
<p class="ex-title">${tx(ex.t)}</p>
<ol>${ex.steps.map((s) => `<li>${tx(s)}</li>`).join("")}</ol>
<p class="answer">${tx(ex.ans)}</p>
</section>
<section class="card" aria-labelledby="kp">
<h2 id="kp">Key points</h2>
<ul>${c.key.map((s) => `<li>${tx(s)}</li>`).join("")}</ul>
<p class="careful"><strong>Careful:</strong> ${tx(c.care)}</p>
</section>
<details>
<summary><span>Check yourself: ${tx(c.chk.q)}</span><span class="tog">Show answer</span></summary>
<p class="ans">${tx(c.chk.a)}</p>
</details>
</main>
${SYNC}
</body>
</html>
`;
};

for (const n of Object.keys(CH)) fs.writeFileSync(`${OUT}ch${n}.html`, render(n, CH[n]));
console.log("built", Object.keys(CH).length, "lessons ->", OUT);
