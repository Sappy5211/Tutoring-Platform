import type { ContentQuestion, Question, Visual } from "@vidya/contracts";
import type { NumberLineVisual } from "../visuals";

/** The practice player's question: the app's `Question` plus what the Class 6 content adds (D32/D33). */
export type PracticeQuestion = Question & {
  /** A teaching visual shown inside the question card. */
  visual?: Visual;
  /** For graph_interaction: the line the student places a point on. */
  line?: NumberLineVisual;
};

/** Map one content-contract question to a player question. Answers stay strings so the reducer, saved sessions
 *  and attempt events keep working unchanged: option id for multiple choice, the value for a number-line point. */
export function fromContent(q: ContentQuestion, topic: { title: string; code?: string }): PracticeQuestion {
  const base = {
    questionId: q.id, skillId: q.topicId, skillCode: topic.code ?? "", skillTitle: topic.title,
    prompt: q.prompt, promptLatex: q.promptLatex, visual: q.visual, hints: q.hints,
    workedSolution: q.workedSolution.map((s, i) => ({ stepId: `${q.id}-s${i + 1}`, reason: s.reason, afterLatex: s.latex })),
  };
  switch (q.type) {
    case "numeric": return { ...base, type: "numeric_entry", answerExpression: q.answer, acceptanceRule: { method: "numeric_tolerance" } };
    case "expression": return { ...base, type: "algebraic_expression", answerExpression: q.answer, acceptanceRule: { method: "cas_equivalence" } };
    case "multiple_choice": return {
      ...base, type: "mcq", options: q.options.map((label, i) => ({ optionId: `o${i}`, label })),
      answerExpression: `o${q.correctIndex}`, acceptanceRule: { method: "exact" },
    };
    case "number_line_point": return {
      ...base, type: "graph_interaction", line: q.line, answerExpression: String(q.answer),
      acceptanceRule: { method: "numeric_tolerance", tolerance: q.tolerance },
    };
  }
}

/** Human text for "The answer is ..." (option label for multiple choice). */
export function answerText(q: PracticeQuestion): string {
  if (q.type === "mcq") return q.options?.find((o) => o.optionId === q.answerExpression)?.label ?? q.answerExpression;
  return q.answerExpression;
}

/** Loader for the player: every question that carries its Class 6 source goes through `fromContent`, so the
 *  visual, multiple-choice options and number-line point reach the card. Others pass through unchanged. */
export function toPracticeQuestions(questions: Question[]): PracticeQuestion[] {
  return questions.map((q) => (q.content ? { ...fromContent(q.content, { title: q.skillTitle, code: q.skillCode }), maxAttempts: q.maxAttempts } : q));
}
