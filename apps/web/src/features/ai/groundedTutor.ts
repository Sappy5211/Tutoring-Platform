import { contextHref } from "./context";
import { MIN_SCORE, rankPassages, type Hit } from "./retrieve";
import type { Citation, Passage, TutorAction, TutorContext, TutorEvent, TutorProvider, TutorRequest } from "./types";

export const NOT_FOUND = "I couldn’t find this in your notes yet.";
const LOCKED_PATH = /^\/app\/(assessment|diagnostic)/;

const clip = (text: string, max: number) => {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return `${end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "")}…`;
};
const display = (latex?: string) => (latex ? `\n$$${latex}$$` : "");
const cite = (p: Passage): Citation => ({ id: p.id, title: p.title, href: p.href, kind: p.kind });

type Intent = "card" | "similar" | "test" | "hint" | "step" | "solution" | "explain";
export function detectIntent(message: string): { intent: Intent; step?: number } {
  const m = message.toLowerCase();
  if (/\b(flash)?cards?\b/.test(m) && /\b(make|create|save|turn|add)\b/.test(m)) return { intent: "card" };
  if (/\b(similar|another|one more|more like)\b|practi[cs]e question/.test(m)) return { intent: "similar" };
  if (/\b(test me|quiz me|check my (understanding|thinking))\b/.test(m)) return { intent: "test" };
  const step = /\bstep\s*(\d+)\b/.exec(m);
  if (step) return { intent: "step", step: Number(step[1]) };
  if (/\bfirst step\b/.test(m)) return { intent: "step", step: 1 };
  if (/\b(worked|full) (solution|steps?|example)\b|show (me )?the (working|steps|solution)/.test(m)) return { intent: "solution" };
  if (/\bhint\b|where (do|should) i (start|begin)|\bstuck\b|don'?t know how/.test(m)) return { intent: "hint" };
  return { intent: "explain" };
}

interface Plan { text: string; citations: Citation[]; actions: TutorAction[]; grounded: boolean }

const teacherAction = (req: TutorRequest): TutorAction => ({
  kind: "teacher",
  question: [req.context ? `About: ${req.context.title}` : "", req.context?.text ? `“${clip(req.context.text, 200)}”` : "", `My question: ${req.message}`].filter(Boolean).join("\n"),
});

/** Pure planning step: decides what to say from retrieved passages only. Exported for tests. */
export function planAnswer(req: TutorRequest, passages: Passage[]): Plan {
  const ctx = req.context ?? null;
  const history = req.history ?? [];
  const { intent, step } = detectIntent(req.message);

  if (req.pathname && LOCKED_PATH.test(req.pathname)) {
    return { text: "I can’t help while a check is running. Finish it first, then I’ll go through your answers with you in the review.", citations: [], actions: [], grounded: true };
  }

  const hits = rankPassages(req.message, passages, { context: ctx }).filter((h) => h.score >= MIN_SCORE);
  const questionPassage = (ctx?.questionId ? passages.find((p) => p.questionId === ctx.questionId) : undefined)
    ?? (ctx?.source === "question" ? hits.find((h) => h.passage.kind === "question")?.passage : undefined);
  const primary: Passage | undefined = questionPassage ?? hits[0]?.passage;
  const selection: Citation | undefined = ctx && contextHref(ctx) ? { id: `selection:${ctx.title}`, title: ctx.title, href: contextHref(ctx)!, kind: "selection" } : undefined;
  const stuckTail = (req.stuckCount ?? 0) >= 2 ? [teacherAction(req)] : [];

  if (intent === "card") {
    const src = primary?.cloze ? primary : undefined;
    const back = src?.cloze?.back ?? clip(ctx?.text || primary?.text || "", 240);
    if (!back) return notFound(req, "To make a card, select some text in a note or lesson first, then choose Ask.");
    const front = src?.cloze ? `${src.cloze.front} …` : `What do your notes say about ${ctx?.title ?? primary?.title}?`;
    return { text: "Here’s a card from that. Check the wording, then save it to your cards.", citations: [primary ? cite(primary) : selection].filter(Boolean) as Citation[], actions: [{ kind: "card", front, back }], grounded: true };
  }

  if (intent === "similar") {
    const pool = hits.filter((h) => h.passage.kind === "question" && h.passage.questionId !== ctx?.questionId).map((h) => h.passage);
    const sameSkill = passages.filter((p) => p.kind === "question" && p.questionId !== ctx?.questionId && ctx?.skillId && p.skillId === ctx.skillId);
    const pick = sameSkill[0] ?? pool[0];
    if (!pick) {
      return { text: "I don’t have another question on this yet. Practice picks questions at your level, so that’s the best place to get more.", citations: [], actions: [{ kind: "practice", href: "/app/practice", label: "Open practice" }], grounded: true };
    }
    return { text: `Here’s one on **${pick.title}** from the practice set:\n${pick.text}${display(pick.latex)}\nTry it on paper first, then check it in practice.`, citations: [cite(pick)], actions: [{ kind: "practice", href: "/app/practice", label: "Try it in practice" }], grounded: true };
  }

  if (intent === "test") {
    const withCloze = [primary, ...hits.map((h) => h.passage)].find((p) => p?.cloze);
    if (!withCloze?.cloze) return notFound(req, "I need a note to test you on. Select some text, or name the topic.");
    return { text: `Finish this sentence from your notes:\n**${withCloze.cloze.front} …**\nSay it in your own words first, then check.`, citations: [cite(withCloze)], actions: [{ kind: "reveal", text: withCloze.cloze.back }], grounded: true };
  }

  const isQuestion = primary?.kind === "question" || ctx?.source === "question";
  if (isQuestion && primary?.kind === "question") {
    const shown = (primary.hints ?? []).filter((h) => history.some((t) => t.from === "coach" && t.text.includes(h))).length;
    const wantsSteps = intent === "step" || intent === "solution";
    if (wantsSteps && shown >= (primary.hints?.length ?? 0)) {
      const steps = primary.steps ?? [];
      if (intent === "step" && step) {
        const i = Math.min(step, steps.length) - 1;
        return { text: `**Step ${i + 1}.** ${steps[i]}${display(primary.stepLatex?.[i])}`, citations: [cite(primary)], actions: stuckTail, grounded: true };
      }
      return { text: `Here are the worked steps:\n${steps.map((s, i) => `${i + 1}. ${s}${primary.stepLatex?.[i] ? ` $${primary.stepLatex[i]}$` : ""}`).join("\n")}`, citations: [cite(primary)], actions: stuckTail, grounded: true };
    }
    const next = (primary.hints ?? []).find((h) => !history.some((t) => t.from === "coach" && t.text.includes(h)));
    if (next) {
      const n = (primary.hints ?? []).indexOf(next) + 1;
      const lead = wantsSteps ? "Let’s try the hints first. " : "";
      return { text: `${lead}**Hint ${n} of ${primary.hints?.length}.** ${next}\nWhat do you get when you try that?`, citations: [cite(primary)], actions: stuckTail, grounded: true };
    }
    return { text: "That’s both hints. Have another go, or ask for the first step and I’ll show how it starts.", citations: [cite(primary)], actions: stuckTail, grounded: true };
  }

  if (intent === "step" && step && primary?.steps?.length) {
    const i = Math.min(step, primary.steps.length) - 1;
    return { text: `**Step ${i + 1} of ${primary.steps.length}.** ${primary.steps[i]}${display(primary.stepLatex?.[i])}`, citations: [cite(primary)], actions: stuckTail, grounded: true };
  }

  return explain(req, hits, primary, ctx, selection, stuckTail);
}

function explain(req: TutorRequest, hits: Hit[], primary: Passage | undefined, ctx: TutorContext | null, selection: Citation | undefined, tail: TutorAction[]): Plan {
  if (!primary && !(ctx && ctx.text.trim())) return notFound(req);
  const lines: string[] = [];
  const title = primary?.title ?? ctx!.title;
  lines.push(`Here’s what your notes say about **${title}**:`);
  const body = ctx?.text.trim() && ctx.source !== "topic" ? clip(ctx.text, 420) : clip(primary?.text ?? ctx?.text ?? "", 420);
  if (body && !(steps0(primary).length && body === title)) lines.push(body);
  if (primary?.latex) lines.push(`$$${primary.latex}$$`);
  const steps = primary?.steps?.filter(Boolean) ?? [];
  if (steps.length) lines.push(steps.slice(0, 6).map((s, i) => `${i + 1}. ${s}${primary?.stepLatex?.[i] ? ` $${primary.stepLatex[i]}$` : ""}`).join("\n"));
  const citations: Citation[] = [];
  if (primary) citations.push(cite(primary));
  else if (selection) citations.push(selection);
  const second = hits.find((h) => h.passage.id !== primary?.id && h.passage.title !== primary?.title);
  if (second && second.score >= MIN_SCORE * 1.5 && citations.length < 2) {
    citations.push(cite(second.passage));
    lines.push(`Also related: **${second.passage.title}**.`);
  }
  lines.push("Want to check it? Ask me to test you, or for a similar question.");
  return { text: lines.join("\n"), citations, actions: tail, grounded: true };
}

const steps0 = (p?: Passage) => p?.steps?.filter(Boolean) ?? [];

function notFound(req: TutorRequest, why?: string): Plan {
  return {
    text: `${NOT_FOUND} ${why ?? "I only answer from the notes, lessons and practice questions in this app, so I won’t guess. Try different words, or open the topic’s notes."}`,
    citations: [], actions: [teacherAction(req)], grounded: false,
  };
}

/** Splits text into word-ish chunks, keeping `$math$` whole so partial LaTeX never renders. */
export function chunkText(text: string): string[] {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\n)/).filter(Boolean);
  const out: string[] = [];
  for (const part of parts) {
    if (part.startsWith("$") || part === "\n") { out.push(part); continue; }
    const words = part.match(/\S+\s*|\s+/g) ?? [];
    for (let i = 0; i < words.length; i += 2) out.push(words.slice(i, i + 2).join(""));
  }
  return out;
}

const wait = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve) => {
  if (!ms) return resolve();
  const id = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(id); resolve(); }, { once: true });
});

export interface GroundedTutorOptions {
  loadPassages: () => Promise<Passage[]>;
  /** Pause between streamed chunks; 0 renders instantly (tests, reduced motion). */
  chunkDelayMs?: number | (() => number);
}

/** The local engine: no model, no network. Every sentence comes from a retrieved passage. */
export function createGroundedTutor({ loadPassages, chunkDelayMs = 16 }: GroundedTutorOptions): TutorProvider {
  return {
    id: "local-grounded",
    label: "Your notes",
    grounded: true,
    async *answer(req, signal): AsyncGenerator<TutorEvent> {
      const plan = planAnswer(req, await loadPassages());
      const delay = typeof chunkDelayMs === "function" ? chunkDelayMs() : chunkDelayMs;
      for (const value of chunkText(plan.text)) {
        if (signal?.aborted) return;
        yield { type: "token", value };
        await wait(delay, signal);
      }
      for (const citation of plan.citations) yield { type: "citation", citation };
      for (const action of plan.actions) yield { type: "action", action };
      yield { type: "done", grounded: plan.grounded };
    },
  };
}
