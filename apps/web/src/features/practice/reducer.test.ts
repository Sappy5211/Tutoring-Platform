import { describe, expect, it, vi } from "vitest";
import type { Question } from "@vidya/contracts";
import { filterBySkill, initialPracticeState, maxAttemptsFor, parseMode, practiceReducer, reasonFor, recordResult, summarise, weakestSkill, type QuestionResult } from "./reducer";

const q = (id: string, skillId: string, extra: Partial<Question> = {}) => ({ questionId: id, skillId, type: "numeric_entry", hints: ["Notice the operation."], workedSolution: [{ stepId: "s1", reason: "Add 5 to both sides." }], ...extra }) as unknown as Question;
const res = (id: string, skillId: string, correct: boolean, firstTry = correct): QuestionResult => ({ questionId: id, skillId, skillTitle: skillId, correct, firstTryCorrect: firstTry, attempts: 1, hintsUsed: 0, timeMs: 1000 });

describe("practiceReducer", () => {
  it("supports retry, hint, and correct resolution", () => {
    vi.spyOn(Date, "now").mockReturnValue(1);
    let state = practiceReducer(initialPracticeState(), { type: "ANSWER", value: "9y" });
    state = practiceReducer(state, { type: "SUBMIT" });
    state = practiceReducer(state, { type: "GRADE", result: { isCorrect: false, gradingMethod: "cas_equivalence", feedback: "Try again", status: "graded" }, maxAttempts: 3 });
    expect(state.status).toBe("incorrect_retry");
    expect(state.attemptNumber).toBe(2);
    state = practiceReducer(state, { type: "SHOW_HINT" });
    expect(state.hintsShown).toBe(1);
    state = practiceReducer(state, { type: "ANSWER", value: "9y+5" });
    state = practiceReducer(state, { type: "SUBMIT" });
    state = practiceReducer(state, { type: "GRADE", result: { isCorrect: true, gradingMethod: "cas_equivalence", feedback: "Correct", status: "graded" }, maxAttempts: 3 });
    expect(state).toMatchObject({ status: "resolved", outcome: "correct" });
  });
  it("keeps delayed grades neutral", () => {
    let state = practiceReducer({ ...initialPracticeState(), answer: "3/4" }, { type: "SUBMIT" });
    state = practiceReducer(state, { type: "DELAYED" });
    state = practiceReducer(state, { type: "FAIL" });
    state = practiceReducer(state, { type: "CONTINUE_PENDING" });
    expect(state.status).toBe("pending_review");
    expect(state.outcome).toBeUndefined();
  });
  it("blocks hints and extra attempts outside practice mode", () => {
    const base = { ...initialPracticeState(0, "assessment"), answer: "1" };
    expect(practiceReducer(base, { type: "SHOW_HINT" }).hintsShown).toBe(0);
    expect(maxAttemptsFor(q("a", "s"), "assessment")).toBe(1);
    expect(maxAttemptsFor(q("a", "s"), "diagnostic")).toBe(1);
    expect(maxAttemptsFor(q("a", "s"))).toBe(3);
    expect(maxAttemptsFor(q("a", "s", { type: "mcq" }))).toBe(2);
    const submitted = practiceReducer(base, { type: "SUBMIT" });
    const graded = practiceReducer(submitted, { type: "GRADE", result: { isCorrect: false, gradingMethod: "cas_equivalence", feedback: "", status: "graded" }, maxAttempts: 1 });
    expect(graded).toMatchObject({ status: "resolved", outcome: "incorrect" });
  });
  it("keeps the mode and advances the index on NEXT", () => {
    const next = practiceReducer(initialPracticeState(1, "diagnostic"), { type: "NEXT" });
    expect(next).toMatchObject({ mode: "diagnostic", index: 2, attemptNumber: 1, status: "answering" });
    expect(initialPracticeState(3).index).toBe(3);
  });
  it("takes the wrong-answer reason from the question", () => {
    expect(reasonFor(q("a", "s"))).toBe("Add 5 to both sides.");
    expect(reasonFor(q("a", "s", { workedSolution: [] }))).toBe("Notice the operation.");
  });
  it("filters by skill and falls back to all when none match", () => {
    const all = [q("1", "a"), q("2", "b")];
    expect(filterBySkill(all, "b")).toMatchObject({ filtered: true, missing: false, questions: [all[1]] });
    expect(filterBySkill(all, "zzz")).toMatchObject({ filtered: false, missing: true, questions: all });
    expect(filterBySkill(all, null)).toMatchObject({ filtered: false, missing: false });
    expect(parseMode("assessment")).toBe("assessment");
    expect(parseMode("nope")).toBe("practice");
  });
  it("summarises real results and names the weakest skill", () => {
    let r: QuestionResult[] = [];
    r = recordResult(r, res("1", "a", true));
    r = recordResult(r, res("2", "b", false));
    r = recordResult(r, res("2", "b", true, false));
    expect(r).toHaveLength(2);
    expect(summarise(r)).toMatchObject({ total: 2, correct: 2, firstTry: 1 });
    expect(weakestSkill(r)?.skillId).toBe("b");
    expect(weakestSkill([res("1", "a", true)])).toBeUndefined();
  });
});

describe("mixedSet", () => {
  it("keeps short sets, and caps long ones at one question per chapter", async () => {
    const { mixedSet } = await import("./reducer");
    const few = [q("1", "c6-ch1-t1"), q("2", "c6-ch1-t2")];
    expect(mixedSet(few)).toBe(few);
    const many = Array.from({ length: 40 }, (_, i) => q(`q${i}`, `c6-ch${(i % 12) + 1}-t${(i % 3) + 1}`));
    const set = mixedSet(many, 10);
    expect(set).toHaveLength(10);
    expect(new Set(set.map((x) => x.skillId.replace(/-t\d+$/, ""))).size).toBe(10);
  });
});
