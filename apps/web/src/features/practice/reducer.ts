import type { GradeResult, Question } from "@vidya/contracts";

export type PracticeMode = "practice" | "assessment" | "diagnostic";
export type PracticeStatus = "answering" | "submitting" | "grading_delayed" | "grading_failed" | "incorrect_retry" | "resolved" | "pending_review";
export interface PracticeState {
  mode: PracticeMode;
  index: number;
  answer: string;
  attemptNumber: number;
  hintsShown: 0 | 1 | 2;
  hintBeforeFirstAttempt: boolean;
  status: PracticeStatus;
  outcome?: "correct" | "incorrect";
  feedback?: string;
  revealedSteps: number;
  startedAt: number;
}
export type PracticeAction =
  | { type: "ANSWER"; value: string }
  | { type: "SUBMIT" }
  | { type: "DELAYED" }
  | { type: "GRADE"; result: GradeResult; maxAttempts: number }
  | { type: "FAIL" }
  | { type: "CONTINUE_PENDING" }
  | { type: "SHOW_HINT" }
  | { type: "SHOW_STEP"; total: number }
  | { type: "NEXT" }
  | { type: "RESTART"; mode: PracticeMode };

export const initialPracticeState = (index = 0, mode: PracticeMode = "practice"): PracticeState => ({ mode, index, answer: "", attemptNumber: 1, hintsShown: 0, hintBeforeFirstAttempt: false, status: "answering", revealedSteps: 0, startedAt: Date.now() });

export function practiceReducer(state: PracticeState, action: PracticeAction): PracticeState {
  switch (action.type) {
    case "ANSWER": return state.status === "answering" || state.status === "incorrect_retry" ? { ...state, answer: action.value, status: "answering" } : state;
    case "SUBMIT": return state.answer.trim() ? { ...state, status: "submitting" } : state;
    case "DELAYED": return state.status === "submitting" ? { ...state, status: "grading_delayed" } : state;
    case "GRADE": {
      if (action.result.status !== "graded") return { ...state, status: "grading_failed" };
      if (action.result.isCorrect) return { ...state, status: "resolved", outcome: "correct", feedback: action.result.feedback, revealedSteps: Number.MAX_SAFE_INTEGER };
      if (state.attemptNumber < action.maxAttempts) return { ...state, status: "incorrect_retry", feedback: action.result.feedback, attemptNumber: state.attemptNumber + 1 };
      return { ...state, status: "resolved", outcome: "incorrect", feedback: action.result.feedback, revealedSteps: 0 };
    }
    case "FAIL": return { ...state, status: "grading_failed" };
    case "CONTINUE_PENDING": return { ...state, status: "pending_review" };
    case "SHOW_HINT": {
      // ADR-006 s5: assessment and diagnostic never offer hints.
      if (state.mode !== "practice") return state;
      const next = Math.min(2, state.hintsShown + 1) as 0 | 1 | 2;
      return { ...state, hintsShown: next, hintBeforeFirstAttempt: state.attemptNumber === 1 || state.hintBeforeFirstAttempt };
    }
    case "SHOW_STEP": return { ...state, revealedSteps: Math.min(action.total, state.revealedSteps + 1) };
    case "RESTART": return initialPracticeState(0, action.mode);
    case "NEXT": return initialPracticeState(state.index + 1, state.mode);
  }
}

export function maxAttemptsFor(question: Question, mode: PracticeMode = "practice") {
  if (mode !== "practice") return 1; // ADR-006 s5: one attempt in assessment and diagnostic
  return question.maxAttempts ?? (["numeric_entry", "algebraic_expression", "multi_step_working"].includes(question.type) ? 3 : 2);
}

/** One-line reason shown with a wrong answer: comes from the question itself (first worked-step reason, else first hint). */
export function reasonFor(question: Question): string {
  return question.workedSolution[0]?.reason ?? question.hints[0] ?? "Compare each step of your working with the worked solution.";
}

export function parseMode(value: string | null): PracticeMode {
  return value === "assessment" || value === "diagnostic" ? value : "practice";
}

/** Mixed practice is a short, fixed set (a saved session resumes by index): one question per chapter, up to `max`.
 *  Question ids look like "c6-ch7-t2" so a chapter is the id without its "-tN" suffix. */
export function mixedSet(questions: Question[], max = 10): Question[] {
  if (questions.length <= max) return questions;
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of questions) {
    const chapter = q.skillId.replace(/-t\d+$/, "");
    if (seen.has(chapter)) continue;
    seen.add(chapter);
    out.push(q);
    if (out.length === max) break;
  }
  return out;
}

/** Restrict a question set to one skill. `filtered` is false when nothing matched and a short mixed set is returned. */
export function filterBySkill(questions: Question[], skillId: string | null): { questions: Question[]; filtered: boolean; missing: boolean } {
  if (!skillId) return { questions: mixedSet(questions), filtered: false, missing: false };
  const matched = questions.filter((q) => q.skillId === skillId);
  return matched.length ? { questions: matched, filtered: true, missing: false } : { questions: mixedSet(questions), filtered: false, missing: true };
}

export interface QuestionResult {
  questionId: string;
  skillId: string;
  skillTitle: string;
  correct: boolean;
  firstTryCorrect: boolean;
  attempts: number;
  hintsUsed: number;
  timeMs: number;
}

/** Replace any earlier result for the same question (a reload can re-answer it) so counts never double up. */
export function recordResult(results: QuestionResult[], result: QuestionResult): QuestionResult[] {
  return [...results.filter((r) => r.questionId !== result.questionId), result];
}

export function summarise(results: QuestionResult[]) {
  return {
    total: results.length,
    correct: results.filter((r) => r.correct).length,
    firstTry: results.filter((r) => r.firstTryCorrect).length,
    hints: results.reduce((n, r) => n + r.hintsUsed, 0),
    timeMs: results.reduce((n, r) => n + r.timeMs, 0),
    missed: results.filter((r) => !r.correct),
  };
}

/** The skill to practise next: the first one the student did not get right (first-attempt rule), else none. */
export function weakestSkill(results: QuestionResult[]): { skillId: string; skillTitle: string } | undefined {
  const miss = results.find((r) => !r.correct) ?? results.find((r) => !r.firstTryCorrect);
  return miss ? { skillId: miss.skillId, skillTitle: miss.skillTitle } : undefined;
}

export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.round(s / 60)}m`;
}
