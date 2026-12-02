import { describe, expect, it } from "vitest";
import { services, HOME_TOPICS } from "@vidya/fixtures";
import { toPracticeQuestions } from "../features/practice/content";
import { seedNodes } from "../features/notebook/data";
import { ensureClass6 } from "../features/content/class6";

describe("wave-7 integration", () => {
  it("practice loader keeps visuals, options and number-line points for Class 6 questions", async () => {
    const qs = toPracticeQuestions(await services.repository.getPracticeQuestions());
    expect(qs.length).toBeGreaterThan(50);
    expect(qs.some((q) => q.visual)).toBe(true);
    expect(qs.filter((q) => q.type === "mcq").every((q) => (q.options?.length ?? 0) >= 2)).toBe(true);
    const pts = qs.filter((q) => q.type === "graph_interaction");
    expect(pts.length).toBeGreaterThan(0);
    expect(pts.every((q) => q.line?.kind === "number_line")).toBe(true);
    expect(qs.some((q) => q.questionId === "q-linear-1")).toBe(false);
  });
  it("a topic's note is its own lesson, and the sample note is not padded with Class 6", async () => {
    const t = await services.repository.getNote("c6-ch7-t1");
    expect(t.content.every((b) => b.attrs.skillTags?.includes("c6-ch7-t1"))).toBe(true);
    const sample = await services.repository.getNote("note-lines");
    expect(sample.content.length).toBeLessThan(10);
  });
  it("inline Home topics equal the first Class 6 topics", async () => {
    const curriculum = await services.repository.getCurriculum();
    const first = curriculum.find((g) => g.grade === 6)!.chapters.flatMap((c) => c.topics).slice(0, 3);
    expect(HOME_TOPICS).toEqual(first);
  });
  it("demo student is Class 6", async () => {
    const d = await services.repository.getDashboard();
    expect(d.gradeLevel).toBe(6);
    expect(d.continueTopic.skill.id.startsWith("c6-")).toBe(true);
  });
  it("seed notebook note is Class 6 Fractions with full question -> full answer cards", async () => {
    await ensureClass6();
    const cards = seedNodes().filter((n) => n.cardTrigger);
    expect(cards.length).toBeGreaterThanOrEqual(8);
    for (const c of cards) {
      expect(c.text.trim().endsWith("?")).toBe(true);
      expect(c.answer && c.answer.trim().length > 10).toBe(true);
      expect(c.text).not.toMatch(/[$\\]/);
    }
  });
});
