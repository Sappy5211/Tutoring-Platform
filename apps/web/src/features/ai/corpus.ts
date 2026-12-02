import type { AppRepository, OutlineNode, Question } from "@vidya/contracts";
import { COURSE_DOC_ID, COURSE_DOC_TITLE, courseNodesFor, useNotebookStore } from "../notebook/notebookStore";
import { STITCH_MATERIALS, materialRoute } from "../materials/data";
import type { Passage } from "./types";

/** Groups an outline into one passage per top-level node: its own text/answer plus children as steps. */
export function passagesFromOutline(docId: string, docTitle: string, nodes: OutlineNode[], kind: "course-note" | "own-note", href: string): Passage[] {
  const live = nodes.filter((n) => n.text.trim() || n.answer?.trim());
  const children = (id: string) => live.filter((n) => n.parentId === id).sort((a, b) => a.order - b.order);
  const flatten = (id: string): OutlineNode[] => children(id).flatMap((c) => [c, ...flatten(c.nodeId)]);
  const roots = live.filter((n) => n.parentId === null).sort((a, b) => a.order - b.order);
  const out: Passage[] = [];
  for (const root of roots) {
    const kids = flatten(root.nodeId);
    const own = [root.text.trim(), root.answer?.trim()].filter(Boolean).join(" ");
    const steps = kids.map((k) => [k.text.trim(), k.answer?.trim()].filter(Boolean).join(" "));
    const stepLatex = kids.map((k) => k.answerLatex);
    const latexes = [root.answerLatex, ...kids.map((k) => k.answerLatex)].filter(Boolean) as string[];
    const cardNode = [root, ...kids].find((n) => n.cardTrigger && n.answer?.trim());
    if (!own && !steps.length) continue;
    out.push({
      id: `${docId}:${root.nodeId}`,
      kind,
      title: root.text.trim() || docTitle,
      text: own,
      latex: latexes[0],
      steps: steps.length ? steps : undefined,
      stepLatex: steps.length ? stepLatex : undefined,
      href,
      docId,
      cloze: cardNode ? { front: cardNode.text.trim(), back: cardNode.answer!.trim() } : undefined,
    });
  }
  return out;
}

/** Published note blocks, grouped under their heading. */
export function passagesFromNote(note: { noteId: string; title: string; content: Array<{ type: string; attrs: { blockId: string; skillTags?: string[] }; text?: string; latex?: string }> }): Passage[] {
  const out: Passage[] = [];
  let cur: Passage | null = null;
  const flush = () => { if (cur && (cur.text || cur.steps?.length || cur.latex)) out.push(cur); cur = null; };
  for (const b of note.content) {
    if (b.type === "heading" || !cur) {
      flush();
      cur = { id: `${note.noteId}:${b.attrs.blockId}`, kind: "lesson", title: b.type === "heading" ? b.text ?? note.title : note.title, text: "", href: note.noteId === "note-lines" ? `/app/notes#${b.attrs.blockId}` : `/app/topic/${note.noteId}`, skillId: b.attrs.skillTags?.[0], docId: note.noteId };
      if (b.type === "heading") continue;
    }
    if (b.type === "math") cur.latex = cur.latex ?? b.latex;
    else if (b.text) cur.text = `${cur.text} ${b.text}`.trim();
  }
  flush();
  return out;
}

export function passagesFromQuestions(questions: Question[]): Passage[] {
  return questions.map((q) => ({
    id: `q:${q.questionId}`,
    kind: "question" as const,
    title: q.skillTitle,
    text: q.prompt,
    latex: q.promptLatex,
    steps: q.workedSolution.map((s) => s.reason),
    stepLatex: q.workedSolution.map((s) => s.afterLatex),
    hints: q.hints,
    href: "/app/practice",
    skillId: q.skillId,
    questionId: q.questionId,
    spoilsAnswer: true,
  }));
}

const ICONS = new Set("arrow_back account_circle explore visibility menu_book lightbulb warning edit chevron_left chevron_right menu check_circle star".split(" "));

/** Lesson pages are static HTML (public/materials). Strip chrome and chunk the readable text. */
export function passagesFromHtml(html: string, title: string, docId: string): Passage[] {
  const body = html.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|section|button|span)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"');
  const lines = body.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l && !ICONS.has(l) && l.length > 2);
  const out: Passage[] = [];
  let buf: string[] = [];
  let n = 0;
  const flush = () => {
    const text = buf.join(" ").trim();
    if (text.length > 60) out.push({ id: `${docId}:${n++}`, kind: "lesson", title, text, href: materialRoute(docId), docId });
    buf = [];
  };
  for (const line of lines) {
    buf.push(line);
    if (buf.join(" ").length > 280) flush();
  }
  flush();
  return out;
}

export interface CorpusDeps {
  repository: Pick<AppRepository, "getNote" | "getPracticeQuestions" | "getCurriculum">;
  fetchText?: (url: string) => Promise<string>;
}

const defaultFetch = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  return res.text();
};

/** Collects everything the local tutor may quote. Static content is loaded once; the student's own
 *  notes are read fresh every time so an edit is searchable immediately. */
export function createCorpus({ repository, fetchText = defaultFetch }: CorpusDeps) {
  let staticPassages: Promise<Passage[]> | null = null;
  const loadStatic = async (): Promise<Passage[]> => {
    const parts = await Promise.all([
      repository.getNote("note-lines").then(passagesFromNote).catch(() => []),
      // Each topic's own lesson note (Class 6 content), so the tutor can ground answers in it.
      repository.getCurriculum().then((c) => Promise.all(c.flatMap((g) => g.chapters.flatMap((ch) => ch.topics.map((t) => repository.getNote(t.skill.id).then(passagesFromNote).catch(() => [])))))).then((x) => x.flat()).catch(() => []),
      repository.getPracticeQuestions().then(passagesFromQuestions).catch(() => []),
      repository.getCurriculum().then((c) => c.flatMap((g) => g.chapters.flatMap((ch) => ch.topics.map((t): Passage => ({
        id: `topic:${t.skill.id}`, kind: "topic", title: t.skill.title, text: t.skill.description, href: `/app/topic/${t.skill.id}`, skillId: t.skill.id,
      }))))).catch(() => []),
      Promise.all(STITCH_MATERIALS.map((m) => fetchText(m.source).then((h) => passagesFromHtml(h, m.title, m.docId)).catch(() => []))).then((x) => x.flat()),
    ]);
    return parts.flat();
  };
  return {
    async load(): Promise<Passage[]> {
      staticPassages ??= loadStatic();
      const base = await staticPassages;
      const { notes, courseNodes } = useNotebookStore.getState();
      const course = courseNodesFor(COURSE_DOC_ID, courseNodes) ?? [];
      const own = notes.flatMap((n) => passagesFromOutline(n.docId, n.title, n.nodes, "own-note", `/app/notebook/${n.docId}`));
      return [...passagesFromOutline(COURSE_DOC_ID, COURSE_DOC_TITLE, course, "course-note", `/app/notebook/${COURSE_DOC_ID}`), ...own, ...base];
    },
  };
}
