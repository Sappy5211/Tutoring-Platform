import { contextHref } from "./context";
import { chunkText, detectIntent } from "./groundedTutor";
import { MIN_SCORE, rankPassages } from "./retrieve";
import type { Citation, Passage, TutorEvent, TutorProvider } from "./types";

interface Reply { text: string; cited: string[]; grounded: boolean }
const LOCKED_PATH = /^\/app\/(assessment|diagnostic)/;
const TIMEOUT_MS = 15_000;

export interface RemoteTutorOptions {
  endpoint?: string;
  local: TutorProvider;
  loadPassages: () => Promise<Passage[]>;
  chunkDelayMs?: number | (() => number);
  fetchImpl?: typeof fetch;
}

/** Asks `/api/tutor` (a server function that holds the keys) with the passages the local retriever
 *  found. Anything it cannot or should not answer, or any failure, goes to the local engine, so the
 *  student always gets an answer from their own notes. No names or ids of the student are sent. */
export function createRemoteTutor({ endpoint = "/api/tutor", local, loadPassages, chunkDelayMs = 16, fetchImpl }: RemoteTutorOptions): TutorProvider {
  return {
    id: "remote-grounded",
    label: "VIDYA tutor",
    grounded: true,
    async *answer(req, signal): AsyncGenerator<TutorEvent> {
      const fallback = () => local.answer(req, signal);
      const intent = detectIntent(req.message).intent;
      const ctx = req.context ?? null;
      // Cards, practice picks, tests, hint ladders and locked checks keep their exact local behaviour.
      if ((req.pathname && LOCKED_PATH.test(req.pathname)) || ctx?.source === "question" || ["card", "similar", "test", "hint", "step", "solution"].includes(intent)) {
        yield* fallback(); return;
      }
      let reply: Reply | null = null;
      let passages: Passage[] = [];
      try {
        passages = await loadPassages();
        const hits = rankPassages(req.message, passages, { context: ctx }).filter((h) => h.score >= MIN_SCORE && h.passage.kind !== "question");
        if (!hits.length) { yield* fallback(); return; }
        const used = hits.slice(0, 4).map((h) => h.passage);
        const doFetch = fetchImpl ?? fetch;
        const res = await doFetch(endpoint, {
          method: "POST", headers: { "content-type": "application/json" }, signal: signal ?? AbortSignal.timeout(TIMEOUT_MS),
          body: JSON.stringify({
            message: req.message,
            context: ctx?.text ? ctx.text.slice(0, 600) : undefined,
            history: (req.history ?? []).slice(-4).map((t) => ({ from: t.from, text: t.text.slice(0, 300) })),
            passages: used.map((p) => ({ id: p.id, title: p.title, text: p.text.slice(0, 700), latex: p.latex, steps: p.steps?.slice(0, 6).map((s) => s.slice(0, 200)) })),
          }),
        });
        if (!res.ok) throw new Error(String(res.status));
        reply = (await res.json()) as Reply;
        if (!reply.grounded || !reply.text) reply = null;
      } catch {
        if (signal?.aborted) return;
        reply = null;
      }
      if (!reply) { yield* fallback(); return; }
      const delay = typeof chunkDelayMs === "function" ? chunkDelayMs() : chunkDelayMs;
      for (const value of chunkText(reply.text)) {
        if (signal?.aborted) return;
        yield { type: "token", value };
        if (delay) await new Promise((r) => setTimeout(r, delay));
      }
      const byId = new Map(passages.map((p) => [p.id, p]));
      for (const id of reply.cited) {
        const p = byId.get(id);
        if (p) yield { type: "citation", citation: { id: p.id, title: p.title, href: p.href, kind: p.kind } satisfies Citation };
      }
      if (!reply.cited.length && ctx && contextHref(ctx)) yield { type: "citation", citation: { id: `selection:${ctx.title}`, title: ctx.title, href: contextHref(ctx)!, kind: "selection" } };
      yield { type: "done", grounded: true };
    },
  };
}
