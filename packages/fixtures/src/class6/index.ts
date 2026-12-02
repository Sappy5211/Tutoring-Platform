import type { ContentChapter, ContentQuestion, ContentTopic, Flashcard, NoteBlock, Question, TopicSummary } from "@vidya/contracts";
import { ch1 } from "./ch1";
import { ch2 } from "./ch2";
import { ch3 } from "./ch3";
import { ch4 } from "./ch4";
import { ch5 } from "./ch5";
import { ch6 } from "./ch6";
import { ch7 } from "./ch7";
import { ch8 } from "./ch8";
import { ch9 } from "./ch9";
import { ch10 } from "./ch10";

/** NCERT Ganita Prakash Class 6, ten chapters (source: content/class6/KNOWLEDGE_BASE.md). */
export const CLASS6: ContentChapter[] = [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10];

export const CLASS6_TOPICS: ContentTopic[] = CLASS6.flatMap((c) => c.topics);
export const findClass6Topic = (id: string): ContentTopic | undefined => CLASS6_TOPICS.find((t) => t.id === id);

/** Curriculum entry for Class 6: one TopicSummary per topic, skill id = topic id. No fake progress (D0). */
export function class6Chapters(): Array<{ id: string; title: string; topics: TopicSummary[] }> {
  return CLASS6.map((c) => ({
    id: c.id, title: c.title,
    topics: c.topics.map((t, i) => ({
      skill: { id: t.id, slug: t.id, title: t.title, subject: "maths" as const, description: `Chapter ${c.number}: ${c.title}.`, seedDifficulty: 900 + c.number * 10 + i },
      mastery: 0, band: "starting" as const, dueCards: 0
    }))
  }));
}

const plain = (s: string) => s.replace(/\*\*/g, "").replace(/(^|[^*])\*([^*]+)\*/g, "$1$2");

/** A topic's lesson as published note blocks. Every block is tagged with the topic id so TopicPage can filter by skill. */
export function topicNoteBlocks(t: ContentTopic): NoteBlock[] {
  const tags = [t.id];
  let n = 0;
  const id = () => `${t.id}-b${++n}`;
  const blocks: NoteBlock[] = [];
  for (const s of t.sections) {
    blocks.push({ type: "heading", attrs: { blockId: id(), skillTags: tags, level: 2 }, text: s.heading });
    for (const para of s.body.split("\n\n")) blocks.push({ type: "paragraph", attrs: { blockId: id(), skillTags: tags }, text: plain(para) });
    if (s.example) blocks.push({ type: "worked_example", attrs: { blockId: id(), skillTags: tags }, text: `${s.example.problem} ${s.example.steps.join(" ")} Answer: ${s.example.answer}` });
    if (s.keyPoints?.length) blocks.push({ type: "callout", attrs: { blockId: id(), skillTags: tags }, text: s.keyPoints.join(" ") });
  }
  return blocks;
}

const modeOf = (q: ContentQuestion): Pick<Question, "type" | "acceptanceRule" | "answerExpression" | "options"> => {
  switch (q.type) {
    case "numeric": return { type: "numeric_entry", acceptanceRule: { method: "numeric_tolerance" }, answerExpression: q.answer };
    case "expression": return { type: "algebraic_expression", acceptanceRule: { method: "cas_equivalence" }, answerExpression: q.answer };
    case "multiple_choice": return { type: "mcq", acceptanceRule: { method: "exact" }, answerExpression: `o${q.correctIndex}`, options: q.options.map((label, i) => ({ optionId: `o${i}`, label })) };
    case "number_line_point": return { type: "graph_interaction", acceptanceRule: { method: "numeric_tolerance", tolerance: q.tolerance }, answerExpression: String(q.answer) };
  }
};

/** Adapts a ContentQuestion to the legacy Question shape; `content` keeps the rich original (visual, typed answer). */
export function contentToQuestion(q: ContentQuestion, topic: ContentTopic, chapter: ContentChapter): Question {
  return {
    questionId: q.id, skillId: topic.id, skillCode: `6.${chapter.number}`, skillTitle: topic.title,
    prompt: q.prompt, ...(q.promptLatex ? { promptLatex: q.promptLatex } : {}), ...modeOf(q),
    hints: q.hints, maxAttempts: 3, content: q,
    workedSolution: q.workedSolution.map((s, i) => ({ stepId: `s${i + 1}`, reason: s.reason, ...(s.latex ? { afterLatex: s.latex } : {}) }))
  };
}

export const class6Questions = (): Question[] => CLASS6.flatMap((c) => c.topics.flatMap((t) => t.questions.map((q) => contentToQuestion(q, t, c))));

export function class6Cards(): Flashcard[] {
  return CLASS6_TOPICS.flatMap((t) => t.cards.map((c, i): Flashcard => ({
    flashcardId: `${t.id}-card${i + 1}`, type: "basic", deck: "mastery", direction: "forward", enabled: true,
    front: c.front, back: c.back, sourceBlockId: `${t.id}-b1`, skillIds: [t.id], status: "published"
  })));
}
