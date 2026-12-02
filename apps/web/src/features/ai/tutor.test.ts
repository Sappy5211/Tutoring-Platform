import { describe, expect, it } from "vitest";
import { chunkText, createGroundedTutor, detectIntent, planAnswer } from "./groundedTutor";
import { passagesFromHtml, passagesFromOutline, passagesFromQuestions } from "./corpus";
import { rankPassages, stem, tokenize } from "./retrieve";
import type { Passage, TutorEvent } from "./types";
import { seedNodes } from "../notebook/data";
import { ensureClass6 } from "../content/class6";

await ensureClass6();

const course = passagesFromOutline("d-fractions", "Fractions", seedNodes(), "course-note", "/app/notebook/d-fractions");
const questions = passagesFromQuestions([
  { questionId: "q1", type: "numeric_entry", skillId: "s-frac", skillCode: "x", skillTitle: "Add fractions", prompt: "Add the fractions.", promptLatex: "\\frac14+\\frac24", answerExpression: "3/4", acceptanceRule: { method: "numeric_tolerance" }, hints: ["Denominators are the same.", "Add the numerators."], maxAttempts: 3, workedSolution: [{ stepId: "a", reason: "Add the numerators.", afterLatex: "\\frac34" }] },
  { questionId: "q2", type: "numeric_entry", skillId: "s-frac", skillCode: "x", skillTitle: "Add fractions", prompt: "Add one half and one third.", answerExpression: "5/6", acceptanceRule: { method: "numeric_tolerance" }, hints: ["Common denominator.", "Use six."], maxAttempts: 3, workedSolution: [{ stepId: "a", reason: "Use six.", afterLatex: "\\frac56" }] },
] as never);
const all: Passage[] = [...course, ...questions];
const text = (events: TutorEvent[]) => events.filter((e) => e.type === "token").map((e) => (e as { value: string }).value).join("");

describe("retrieval", () => {
  it("stems and drops stop words", () => {
    expect(stem("fractions")).toBe("fraction");
    expect(tokenize("What is the denominators?")).toEqual(["denominator"]);
  });
  it("ranks the matching note first", () => {
    const hits = rankPassages("how do I make an equivalent fraction", all);
    expect(hits[0]?.passage.title).toBe("Mixed forms and equivalent fractions");
  });
  it("returns nothing for words absent from the app", () => {
    expect(rankPassages("explain photosynthesis in plants", all)).toEqual([]);
  });
  it("requires most query words to match", () => {
    expect(rankPassages("volcano fraction", all)).toEqual([]);
  });
  it("boosts the passage from the doc being read", () => {
    const hits = rankPassages("add", all, { context: { title: "Adding fractions", text: "rewrite over a common denominator", docId: "d-fractions" } });
    expect(hits[0]?.passage.docId).toBe("d-fractions");
  });
  it("is deterministic on ties", () => {
    expect(rankPassages("fraction", all).map((h) => h.passage.id)).toEqual(rankPassages("fraction", all).map((h) => h.passage.id));
  });
});

describe("html lessons", () => {
  it("drops icon words and chunks text", () => {
    const ps = passagesFromHtml("<style>a{}</style><div>menu_book</div><p>" + "Place value tells us what each digit is worth. ".repeat(8) + "</p>", "Lesson", "material-x");
    expect(ps.length).toBeGreaterThan(0);
    expect(ps[0]!.text).not.toContain("menu_book");
    expect(ps[0]!.href).toContain("/app/");
  });
});

describe("answers", () => {
  it("detects intents", () => {
    expect(detectIntent("Make a card from this").intent).toBe("card");
    expect(detectIntent("Explain step 2").step).toBe(2);
    expect(detectIntent("Give me a similar question").intent).toBe("similar");
  });
  it("says plainly when nothing matches and never fabricates", () => {
    const plan = planAnswer({ message: "explain photosynthesis" }, all);
    expect(plan.grounded).toBe(false);
    expect(plan.text).toContain("I couldn’t find this in your notes yet.");
    expect(plan.citations).toEqual([]);
  });
  it("cites the note it used", () => {
    const plan = planAnswer({ message: "what is an equivalent fraction" }, all);
    expect(plan.grounded).toBe(true);
    expect(plan.citations[0]?.href).toBe("/app/notebook/d-fractions");
  });
  it("answers from a quoted selection with that source cited", () => {
    const plan = planAnswer({ message: "Explain this", context: { source: "lesson", title: "Place value", text: "Each digit has a value.", href: "/app/materials/x", docId: "zz" } }, all);
    expect(plan.text).toContain("Each digit has a value.");
    expect(plan.citations[0]?.href).toBe("/app/materials/x");
  });
  it("ladders hints and holds back worked steps", () => {
    const ctx = { source: "question" as const, title: "Add fractions", text: "Add", questionId: "q1" };
    const first = planAnswer({ message: "Show the worked steps", context: ctx }, all);
    expect(first.text).toContain("Hint 1 of 2");
    expect(first.text).not.toContain("frac34");
    const hist = [{ from: "coach" as const, text: "Denominators are the same." }, { from: "coach" as const, text: "Add the numerators." }];
    expect(planAnswer({ message: "Show the worked steps", context: ctx, history: hist }, all).text).toContain("\\frac34");
  });
  it("refuses during an assessment", () => {
    expect(planAnswer({ message: "hint", pathname: "/app/assessment" }, all).text).toContain("I can’t help while a check is running");
  });
  it("offers a similar question from the same skill without its answer", () => {
    const plan = planAnswer({ message: "Give me a similar question", context: { source: "question", title: "t", text: "t", questionId: "q1", skillId: "s-frac" } }, all);
    expect(plan.text).toContain("one half");
    expect(plan.text).not.toContain("5}{6");
  });
  it("makes a card action", () => {
    const plan = planAnswer({ message: "Make a card from this", context: { source: "note", title: "Equivalent fractions", text: "Same value, different digits.", docId: "d-fractions" } }, all);
    expect(plan.actions[0]).toMatchObject({ kind: "card" });
  });
  it("streams tokens, citation, then done; chunks keep math whole", () => {
    expect(chunkText("so $\\frac12$ is half")).toContain("$\\frac12$");
    const tutor = createGroundedTutor({ loadPassages: async () => all, chunkDelayMs: 0 });
    return (async () => {
      const events: TutorEvent[] = [];
      for await (const e of tutor.answer({ message: "equivalent fractions" })) events.push(e);
      expect(text(events)).toContain("equivalent fractions");
      expect(events.at(-1)).toEqual({ type: "done", grounded: true });
    })();
  });
});
