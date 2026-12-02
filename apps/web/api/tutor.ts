/** VIDYA tutor function (D29, D30). One handler, two homes: Vercel serves `POST` below, and the Vite dev
 *  server calls `handleTutor` with env read from `.env.local`. The browser never sees a key.
 *  Cohere is primary, OpenRouter the fallback. Neither key is ever logged or echoed. */

declare const process: { env: Record<string, string | undefined> };

export interface TutorEnv {
  COHERE_API_KEY?: string; COHERE_MODEL?: string; OPENROUTER_API_KEY?: string; OPENROUTER_MODEL?: string;
}
interface PassageIn { id: string; title: string; text: string; latex?: string; steps?: string[] }
interface Body { message: string; context?: string; history?: Array<{ from: "student" | "coach"; text: string }>; passages: PassageIn[] }
export interface TutorReply { text: string; cited: string[]; provider: "cohere" | "openrouter" }
type Fetch = typeof fetch;

const MAX_BODY_BYTES = 8 * 1024;
const TIMEOUT_MS = 12_000;
const RATE_LIMIT = 20; // requests per minute per IP
const hits = new Map<string, number[]>();

const SYSTEM = [
  "You are VIDYA, a calm, kind maths tutor for a student in CBSE Class 6 to 8 (age 11 to 14).",
  "Answer ONLY from the numbered passages the student's app gives you. If they do not contain the answer, reply exactly: NOT_IN_NOTES",
  "Use short sentences and plain words. Keep it under 120 words. Explain one idea at a time.",
  "Cite each passage you used with its tag, like [P1], right after the sentence it supports.",
  "Write maths in LaTeX between $ signs. Do not give the final answer to a practice question; give a hint or the next step.",
  "Never ask for or use personal details. Do not discuss anything except the maths in the passages. Be encouraging, never gamified.",
].join("\n");

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function limited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k);
  return recent.length > RATE_LIMIT;
}

function parse(raw: string): Body | null {
  try {
    const b = JSON.parse(raw) as Partial<Body>;
    if (typeof b.message !== "string" || !b.message.trim() || !Array.isArray(b.passages) || !b.passages.length) return null;
    const passages = b.passages.slice(0, 6).filter((p) => p && typeof p.id === "string" && typeof p.text === "string")
      .map((p) => ({ id: p.id, title: String(p.title ?? ""), text: p.text, latex: p.latex, steps: Array.isArray(p.steps) ? p.steps.slice(0, 8).map(String) : undefined }));
    if (!passages.length) return null;
    return { message: b.message.slice(0, 500), context: typeof b.context === "string" ? b.context.slice(0, 600) : undefined, history: Array.isArray(b.history) ? b.history.slice(-4) : [], passages };
  } catch { return null; }
}

function prompt(b: Body): string {
  const ps = b.passages.map((p, i) => `[P${i + 1}] ${p.title}\n${p.text}${p.latex ? `\n$${p.latex}$` : ""}${p.steps?.length ? `\n${p.steps.map((s, j) => `${j + 1}. ${s}`).join("\n")}` : ""}`).join("\n\n");
  const hist = (b.history ?? []).map((t) => `${t.from === "student" ? "Student" : "VIDYA"}: ${t.text.slice(0, 300)}`).join("\n");
  return `Passages:\n${ps}\n\n${b.context ? `The student selected: "${b.context}"\n\n` : ""}${hist ? `Chat so far:\n${hist}\n\n` : ""}Student's question: ${b.message}`;
}

async function call(fetchImpl: Fetch, url: string, key: string, payload: unknown, pick: (j: any) => string | undefined): Promise<string> {
  const res = await fetchImpl(url, {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify(payload), signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
  const text = pick(await res.json());
  if (!text?.trim()) throw new Error("empty");
  return text.trim();
}

/** Turns "[P1]" tags back into passage ids and strips them from the text. */
function finish(raw: string, b: Body, provider: TutorReply["provider"]): TutorReply | "none" {
  if (/NOT_IN_NOTES/.test(raw)) return "none";
  const cited: string[] = [];
  const text = raw.replace(/\s*\[P(\d+)\]/g, (_, n: string) => { const id = b.passages[Number(n) - 1]?.id; if (id && !cited.includes(id)) cited.push(id); return ""; }).trim();
  return { text, cited: cited.length ? cited : [b.passages[0]!.id], provider };
}

export async function handleTutor(request: Request, env: TutorEnv, fetchImpl: Fetch = fetch): Promise<Response> {
  if (request.method !== "POST") return json(405, { error: "method" });
  const ip = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0]!.trim();
  if (limited(ip)) return json(429, { error: "rate" });
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json(413, { error: "too_large" });
  const body = parse(raw);
  if (!body) return json(400, { error: "bad_request" });
  const user = prompt(body);
  const attempts: Array<() => Promise<TutorReply | "none">> = [];
  if (env.COHERE_API_KEY) attempts.push(async () => finish(await call(fetchImpl, "https://api.cohere.com/v2/chat", env.COHERE_API_KEY!, {
    model: env.COHERE_MODEL || "command-r-plus-08-2024", temperature: 0.2, max_tokens: 400,
    messages: [{ role: "system", content: SYSTEM }, { role: "user", content: user }],
  }, (j) => j?.message?.content?.find?.((c: { type: string }) => c.type === "text")?.text), body, "cohere"));
  if (env.OPENROUTER_API_KEY) attempts.push(async () => finish(await call(fetchImpl, "https://openrouter.ai/api/v1/chat/completions", env.OPENROUTER_API_KEY!, {
    model: env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct", temperature: 0.2, max_tokens: 400,
    messages: [{ role: "system", content: SYSTEM }, { role: "user", content: user }],
  }, (j) => j?.choices?.[0]?.message?.content), body, "openrouter"));
  if (!attempts.length) return json(503, { error: "not_configured" });
  const failures: string[] = [];
  for (const attempt of attempts) {
    try {
      const out = await attempt();
      return out === "none" ? json(200, { text: "", cited: [], provider: "none", grounded: false }) : json(200, { ...out, grounded: true });
    } catch (e) { failures.push(e instanceof Error ? e.message : "error"); }
  }
  // Status codes only; request bodies, headers and keys are never logged.
  console.warn(`tutor: all providers failed (${failures.join(", ")})`);
  return json(502, { error: "unavailable" });
}

export async function POST(request: Request): Promise<Response> {
  return handleTutor(request, process.env);
}
