import { describe, expect, it, vi } from "vitest";
vi.mock("../../lib/services", () => ({ services: { grading: { grade: vi.fn() } } }));
import { gradeNumeric, gradeQuestion } from "./grade";
import { fromContent, answerText } from "./content";

describe("grading", () => {
  it("accepts equal numeric values, requires simplest fraction", () => {
    expect(gradeNumeric("3/4", "0.75")?.isCorrect).toBe(true);
    expect(gradeNumeric("3/4", "3 / 4")?.isCorrect).toBe(true);
    expect(gradeNumeric("3/4", "6/8")?.isCorrect).toBe(true);
    expect(gradeNumeric("35/8", "4.375")?.isCorrect).toBe(true);
    expect(gradeNumeric("5/2", "2.5")?.isCorrect).toBe(true);
    expect(gradeNumeric("20", "20.0")?.isCorrect).toBe(true);
    expect(gradeNumeric("20", "21")?.isCorrect).toBe(false);
    expect(gradeNumeric("x", "3")).toBeNull();
  });
  it("grades multiple choice and number-line points from content questions", async () => {
    const base = { id: "q", topicId: "t", prompt: "p", hints: ["a", "b"] as [string, string], workedSolution: [{ reason: "r", latex: "x" }], difficulty: 1 as const };
    const mc = fromContent({ ...base, type: "multiple_choice", options: ["a", "b", "c"], correctIndex: 1 }, { title: "T" });
    expect((await gradeQuestion(mc, "o1")).isCorrect).toBe(true);
    expect((await gradeQuestion(mc, "o0")).isCorrect).toBe(false);
    expect(answerText(mc)).toBe("b");
    const nl = fromContent({ ...base, type: "number_line_point", line: { kind: "number_line", min: 0, max: 10, step: 1 }, answer: 7, tolerance: 0.5 }, { title: "T" });
    expect((await gradeQuestion(nl, "7")).isCorrect).toBe(true);
    expect((await gradeQuestion(nl, "6")).isCorrect).toBe(false);
    expect(nl.workedSolution[0]!.afterLatex).toBe("x");
  });
});
