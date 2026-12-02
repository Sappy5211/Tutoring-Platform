// Measures the REAL first-load JS: every script and modulepreload in dist/index.html, plus any chunk those
// import statically (transitively). Dynamic import() chunks are on-demand and not counted.
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const html = await readFile(join(dist, "index.html"), "utf8");
const refs = new Set();
for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+\.js)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/<link\b[^>]*\brel="modulepreload"[^>]*\bhref="([^"]+\.js)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/<link\b[^>]*\bhref="([^"]+\.js)"[^>]*\brel="modulepreload"/g)) refs.add(m[1]);

const seen = new Map();
async function visit(href, via) {
  const rel = href.replace(/^\//, "");
  if (seen.has(rel)) return;
  const buf = await readFile(join(dist, rel));
  seen.set(rel, { gzip: gzipSync(buf, { level: 9 }).byteLength, via });
  const src = buf.toString("utf8");
  // Static imports only: `from"./x.js"` and `import"./x.js"` (not `import("./x.js")`).
  for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*)["'](\.\/[^"']+\.js)["']/g)) {
    await visit("/assets/" + m[1].slice(2), rel);
  }
}
for (const href of refs) await visit(href, "index.html");

const rows = [...seen].map(([file, v]) => ({ file, gzipKB: +(v.gzip / 1024).toFixed(1), via: v.via })).sort((a, b) => b.gzipKB - a.gzipKB);
const total = [...seen.values()].reduce((n, v) => n + v.gzip, 0);
const max = 200 * 1024;
console.table(rows);
if (!rows.length || total > max) {
  console.error(`Initial JS budget failed: ${(total / 1024).toFixed(1)}KB gz > 200KB (${rows.length} files)`);
  process.exit(1);
}
console.log(`Initial JS budget passed: ${(total / 1024).toFixed(1)}KB gz / 200KB across ${rows.length} files`);
