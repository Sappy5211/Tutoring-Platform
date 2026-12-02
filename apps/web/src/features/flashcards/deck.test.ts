import { beforeEach, describe, expect, it } from "vitest";
import type { OutlineNode } from "@vidya/contracts";
import { applyRating, newCardState } from "./scheduler";
import {
  sampleCards, buildQueue, deriveCards, matchesFilter, nodesToCards, reviewHref, useDeck,
} from "./deck";
import { ensureClass6 } from "../content/class6";
import { COURSE_DOC_ID } from "../notebook/notebookStore";

beforeEach(async () => { await ensureClass6(); });

const node = (id: string, extra: Partial<OutlineNode> = {}): OutlineNode => ({
  nodeId: id, docId: "d1", parentId: null, order: 0, text: "", cardTrigger: null,
  answerLayout: "inline", collapsed: false, aiDrafted: false, ...extra,
});
const note = (nodes: OutlineNode[], docId = "d1") => ({
  docId, title: "My note", createdAt: "", updatedAt: "", nodes: nodes.map((n) => ({ ...n, docId })),
});

describe("nodesToCards", () => {
  it("maps inline cards, skips plain rows, empty answers and block answers", () => {
    const cards = nodesToCards([
      node("a", { text: "2+2", answer: "4", cardTrigger: "forward" }),
      node("b", { text: "just a bullet" }),
      node("c", { text: "no answer yet", cardTrigger: "forward", answer: "" }),
      node("d", { text: "a graph", cardTrigger: "forward", answerLayout: "block" }),
    ], "d1", "My note");
    expect(cards.map((c) => [c.flashcardId, c.front, c.back])).toEqual([["a:f", "2+2", "4"]]);
    expect(cards[0]).toMatchObject({ docId: "d1", docTitle: "My note", sourceBlockId: "a" });
  });
  it("two-way cards make a reverse sibling sharing the source block", () => {
    const cards = nodesToCards([node("a", { text: "Q", answer: "A", cardTrigger: "both" })], "d1", "t");
    expect(cards.map((c) => [c.flashcardId, c.front, c.back])).toEqual([["a:f", "Q", "A"], ["a:r", "A", "Q"]]);
    expect(new Set(cards.map((c) => c.sourceBlockId)).size).toBe(1);
  });
  it("children layout joins the child rows as the answer", () => {
    const cards = nodesToCards([
      node("a", { text: "Steps", cardTrigger: "forward", answerLayout: "children" }),
      node("a1", { parentId: "a", order: 1, text: "second" }),
      node("a0", { parentId: "a", order: 0, text: "first" }),
    ], "d1", "t");
    expect(cards[0]!.back).toBe("first\nsecond");
  });
  it("keeps LaTeX answers", () => {
    const [c] = nodesToCards([node("a", { text: "Q", answer: "A", answerLatex: "\\frac12", cardTrigger: "forward" })], "d", "t");
    expect(c!.backLatex).toBe("\\frac12");
  });
});

describe("deriveCards", () => {
  it("includes own-note cards and the course note, newest first", () => {
    const cards = deriveCards({ notes: [note([node("x", { text: "Q", answer: "A", cardTrigger: "forward" })])], courseNodes: {} });
    expect(cards[0]!.flashcardId).toBe("x:f");
    expect(cards.some((c) => c.docId === COURSE_DOC_ID)).toBe(true);
    expect(cards.some((c) => c.sample)).toBe(false);
  });
  it("falls back to labelled sample cards only when there are no cards at all", () => {
    const empty = deriveCards({ notes: [], courseNodes: { [COURSE_DOC_ID]: [] } });
    expect(empty).toBe(sampleCards());
    expect(empty.every((c) => c.sample && c.docTitle === "Sample cards")).toBe(true);
  });
});

describe("filters and href", () => {
  const cards = deriveCards({ notes: [note([node("x", { text: "Q", answer: "A", cardTrigger: "forward" })])], courseNodes: {} });
  it("scopes by doc and by deck id", () => {
    expect(cards.filter((c) => matchesFilter(c, { docId: "d1" })).map((c) => c.flashcardId)).toEqual(["x:f"]);
    expect(cards.filter((c) => matchesFilter(c, { deckId: "note:d1" }))).toHaveLength(1);
    expect(cards.filter((c) => matchesFilter(c, { skillId: "g7-s1" }))).toHaveLength(0);
    expect(sampleCards().filter((c) => matchesFilter(c, { skillId: "c6-ch1-t1" }))).toHaveLength(6);
  });
  it("builds review links", () => {
    expect(reviewHref()).toBe("/app/flashcards");
    expect(reviewHref({ skillId: "g7-s4", docId: "d1" })).toBe("/app/flashcards?skill=g7-s4&doc=d1");
    expect(reviewHref({ deckId: "note:d1" })).toBe("/app/flashcards?deck=note%3Ad1");
  });
});

describe("queue and persistence", () => {
  beforeEach(() => { localStorage.clear(); useDeck.setState({ states: {} }); });
  const cards = nodesToCards([
    node("a", { text: "Q1", answer: "A1", cardTrigger: "forward" }),
    node("b", { text: "Q2", answer: "A2", cardTrigger: "forward" }),
  ], "d1", "t");

  it("new cards are due; rating moves them out; undo (restoring the old state) brings them back", () => {
    const now = new Date();
    expect(buildQueue(cards, {}, now).map((c) => c.flashcardId)).toEqual(["a:f", "b:f"]);
    const rated = applyRating(newCardState("s", "a:f"), 4, now);
    useDeck.getState().put("a:f", rated);
    expect(buildQueue(cards, useDeck.getState().states, now).map((c) => c.flashcardId)).toEqual(["b:f"]);
    useDeck.getState().put("a:f", undefined);
    expect(buildQueue(cards, useDeck.getState().states, now)).toHaveLength(2);
  });
  it("persists to vidya:cards:v1", () => {
    useDeck.getState().put("a:f", applyRating(newCardState("s", "a:f"), 3, new Date()));
    const saved = JSON.parse(localStorage.getItem("vidya:cards:v1")!) as { states: Record<string, { reps: number }> };
    expect(saved.states["a:f"]!.reps).toBe(1);
  });
  it("buried, suspended and leech cards are not offered; just-failed cards come back via learn-ahead", () => {
    const now = new Date();
    const buried = { ...newCardState("s", "a:f"), buriedUntil: new Date(now.getTime() + 3600e3).toISOString() };
    const failed = applyRating(newCardState("s", "b:f"), 1, now);
    expect(buildQueue(cards, { "a:f": buried }, now)).toHaveLength(1);
    expect(buildQueue(cards, { "a:f": buried, "b:f": failed }, now, 0)).toHaveLength(0);
    expect(buildQueue(cards, { "a:f": buried, "b:f": failed }, now, 20).map((c) => c.flashcardId)).toEqual(["b:f"]);
  });
});
