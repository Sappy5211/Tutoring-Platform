// Stitch MCP helper. Reads STITCH_API_KEY from apps/web/.env.local (git-ignored) at runtime —
// never print, log or commit the key.
// Usage: node design/polish/tools/stitch.mjs <tool> '<json args>'   |   node design/polish/tools/stitch.mjs --list
import { readFileSync } from "node:fs";
const env = Object.fromEntries(readFileSync(new URL("../../../apps/web/.env.local", import.meta.url), "utf8")
  .split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const [tool, args = "{}"] = process.argv.slice(2);
const body = tool === "--list" ? { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }
  : { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: JSON.parse(args) } };
const res = await fetch("https://stitch.googleapis.com/mcp", { method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "X-Goog-Api-Key": env.STITCH_API_KEY },
  body: JSON.stringify(body), signal: AbortSignal.timeout(600_000) });
const text = await res.text();
let out; try { out = JSON.parse(text); } catch { out = text; }
if (tool === "--list") console.log(out.result.tools.map((t) => `${t.name}: ${t.description.split("\n")[0]}`).join("\n"));
else console.log(JSON.stringify(out, null, 2));
