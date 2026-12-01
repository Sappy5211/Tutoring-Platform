import type { Passage, TutorContext } from "./types";

const STOP = new Set((
  "a an and are as at be but by can do does for from had has have how i if in into is it its me my of on or our so " +
  "than that the their them then there these they this to us was we were what when where which who why will with you your " +
  "about again also any because been being both could did each get give got just like make more most much need not now " +
  "please say should show some tell too use very want would explain help understand step steps me simply simple"
).split(" "));

export function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && /(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  return w;
}

export function tokenize(input: string): string[] {
  return (input.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

export interface Hit { passage: Passage; score: number; matched: string[] }

const K1 = 1.2;
const B = 0.75;
/** Below this a passage is "not found" — the tutor says so rather than stretching a weak match. */
export const MIN_SCORE = 1.1;

interface Options {
  context?: Pick<TutorContext, "text" | "docId" | "skillId" | "questionId" | "title"> | null;
  limit?: number;
}

/** BM25 over title (counted twice) + text + steps, with the quoted context as a half-weight query
 *  and a boost for passages from the same doc/skill/question the student is looking at. */
export function rankPassages(message: string, passages: Passage[], { context, limit = 5 }: Options = {}): Hit[] {
  if (!passages.length) return [];
  const docs = passages.map((p) => {
    const terms = tokenize(`${p.title} ${p.title} ${p.text} ${(p.steps ?? []).join(" ")}`);
    const tf = new Map<string, number>();
    terms.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1));
    return { p, tf, len: terms.length || 1 };
  });
  const avg = docs.reduce((s, d) => s + d.len, 0) / docs.length;
  const df = new Map<string, number>();
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) ?? 0) + 1)));

  const messageTerms = [...new Set(tokenize(message))];
  const query = new Map<string, number>();
  messageTerms.forEach((t) => query.set(t, 1));
  if (context) tokenize(`${context.title} ${context.text}`).forEach((t) => { if (!query.has(t)) query.set(t, 0.5); });
  if (!query.size) return [];
  const needed = messageTerms.length >= 2 ? Math.ceil(messageTerms.length * 0.6) : messageTerms.length;

  const hits: Hit[] = [];
  for (const d of docs) {
    let score = 0;
    const matched: string[] = [];
    for (const [term, weight] of query) {
      const f = d.tf.get(term);
      if (!f) continue;
      const n = df.get(term) ?? 0;
      const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
      score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / avg)));
      matched.push(term);
    }
    if (!matched.length) continue;
    // A question about specific words must actually match them, not just share the quoted context.
    if (messageTerms.length && messageTerms.filter((t) => matched.includes(t)).length < needed && !(context && sameSource(d.p, context))) continue;
    if (context && sameSource(d.p, context)) score *= 1.6;
    hits.push({ passage: d.p, score, matched });
  }
  return hits.sort((a, b) => b.score - a.score || a.passage.id.localeCompare(b.passage.id)).slice(0, limit);
}

function sameSource(p: Passage, ctx: Options["context"]): boolean {
  if (!ctx) return false;
  return Boolean((ctx.questionId && p.questionId === ctx.questionId) || (ctx.docId && p.docId === ctx.docId) || (ctx.skillId && p.skillId === ctx.skillId));
}
