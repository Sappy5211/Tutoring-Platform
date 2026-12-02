import { describe, expect, it } from "vitest";
import { CLASS6, CLASS6_TOPICS, class6Cards, class6Questions } from "@vidya/fixtures/class6";
import type { ContentQuestion } from "@vidya/contracts";

/** Reduce a step to comparable plain text: LaTeX fractions become a/b, markup and spaces go. */
const norm = (s: string) =>
  s.toLowerCase()
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2").replace(/\\times|\\cdot|×/g, "*").replace(/\\div|÷/g, "/")
    .replace(/\\%|\\,|\;|\\!|\\text\{([^}]*)\}|\^\{\\circ\}|\\circ|°|\$|[{}\s]/g, (m, t) => (t ? t : "")).replace(/,(?=\d{3})/g, "");

const lastStep = (q: ContentQuestion) => { const s = q.workedSolution[q.workedSolution.length - 1]!; return norm(`${s.reason} ${s.latex ?? ""}`); };
const expected = (q: ContentQuestion): string =>
  q.type === "multiple_choice" ? norm(q.options[q.correctIndex]!) : q.type === "number_line_point" ? String(q.answer) : norm(q.answer);

describe("Class 6 content", () => {
  const questions = CLASS6_TOPICS.flatMap((t) => t.questions);

  it("has ten chapters in order with unique ids", () => {
    expect(CLASS6.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const ids of [CLASS6.map((c) => c.id), CLASS6_TOPICS.map((t) => t.id), questions.map((q) => q.id), class6Cards().map((c) => c.flashcardId)])
      expect(new Set(ids).size).toBe(ids.length);
  });

  it("meets the per-topic size contract", () => {
    for (const c of CLASS6) expect(c.topics.length).toBeGreaterThanOrEqual(2);
    for (const t of CLASS6_TOPICS) {
      expect(t.sections.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.questions.length, t.id).toBeGreaterThanOrEqual(6);
      expect(t.cards.length, t.id).toBeGreaterThanOrEqual(4);
      for (const q of t.questions) expect(q.topicId).toBe(t.id);
    }
  });

  it("every answer agrees with the last step of its worked solution", () => {
    for (const q of questions) {
      expect(q.hints, q.id).toHaveLength(2);
      expect(q.workedSolution.length, q.id).toBeGreaterThan(0);
      const text = lastStep(q), want = expected(q);
      // A non-terminating decimal answer may be shown rounded in the solution.
      const close = (q.type === "numeric" || q.type === "number_line_point") && /^-?\d+\.\d{4,}$/.test(want) && (text.match(/-?\d+(\.\d+)?/g) ?? []).some((n) => Math.abs(Number(n) - Number(want)) < 0.01);
      if (!close) expect(text, `${q.id} last step should contain the answer`).toContain(want);
    }
  });

  it("multiple choice and number line items are well formed", () => {
    for (const q of questions) {
      if (q.type === "multiple_choice") {
        expect(q.options.length, q.id).toBeGreaterThanOrEqual(3);
        expect(new Set(q.options).size, q.id).toBe(q.options.length);
        expect(q.options[q.correctIndex], q.id).toBeDefined();
      }
      if (q.type === "number_line_point") {
        expect(q.answer, q.id).toBeGreaterThanOrEqual(q.line.min);
        expect(q.answer, q.id).toBeLessThanOrEqual(q.line.max);
      }
    }
  });

  it("adapts to the legacy Question shape", () => {
    const adapted = class6Questions();
    expect(adapted).toHaveLength(questions.length);
    expect(adapted.every((q) => q.content && q.skillId.startsWith("c6-"))).toBe(true);
  });
});
