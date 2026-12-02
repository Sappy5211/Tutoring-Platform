import type { Folder, NotebookDoc, OutlineNode } from "@vidya/contracts";
import { getClass6 } from "../content/class6";

/** Mock notebook. Shapes are the contract types, so swapping in the repository
 *  at P1.2 is a data change rather than a component rewrite. */
export const FOLDERS: Folder[] = [
  { folderId: "f-class-5-maths", kind: "book", parentId: null, title: "Class 5 Mathematics", owner: "platform", order: 0, colour: "primary" },
  { folderId: "f-large-numbers-place-value", kind: "chapter", parentId: "f-class-5-maths", title: "Large Numbers and Place Value", owner: "platform", order: 0 },
];

/** Dates are relative to today so the date-grouped index never goes stale. */
const daysAgo = (n: number) => {
  const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10);
};

export const DOCS: NotebookDoc[] = [
  { docId: "material-moving-beyond-thousands", folderId: "f-large-numbers-place-value", title: "Moving Beyond Thousands", owner: "platform", updatedAt: daysAgo(0), kind: "document", path: ["Class 5 Mathematics", "Large Numbers and Place Value"], tags: ["Class 5", "Large numbers"], cardCount: 1 },
  { docId: "material-which-city-has-more-explorers", folderId: "f-large-numbers-place-value", title: "Which City Has More Explorers?", owner: "platform", updatedAt: daysAgo(0), kind: "document", path: ["Class 5 Mathematics", "Large Numbers and Place Value"], tags: ["Class 5", "Comparing numbers"], cardCount: 1 },
  { docId: "material-building-the-ultimate-destination", folderId: "f-large-numbers-place-value", title: "Building the Ultimate Destination", owner: "platform", updatedAt: daysAgo(0), kind: "document", path: ["Class 5 Mathematics", "Large Numbers and Place Value"], tags: ["Class 5", "Place value"], cardCount: 2 },
  { docId: "material-the-journey-ahead", folderId: "f-large-numbers-place-value", title: "The Journey Ahead", owner: "platform", updatedAt: daysAgo(0), kind: "document", path: ["Class 5 Mathematics", "Large Numbers and Place Value"], tags: ["Class 5", "Rounding", "Division"], cardCount: 2 },
  { docId: "material-practice-and-revision", folderId: "f-large-numbers-place-value", title: "Practice & Revision", owner: "platform", updatedAt: daysAgo(0), kind: "document", path: ["Class 5 Mathematics", "Large Numbers and Place Value"], tags: ["Class 5", "Revision"], cardCount: 6 },
];

/** Class 6 Fractions chapter as an outline: one heading per topic, one card per full question and full answer. */
const plainMath = (t: string) =>
  t.replace(/(\d)\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1 $2/$3").replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1/$2").replace(/\$/g, "").replace(/\*\*/g, "");

function buildSeed(): OutlineNode[] {
  const ch7 = getClass6()?.CLASS6.find((c) => c.id === "c6-ch7");
  if (!ch7) return [];
  const node = (nodeId: string, parentId: string | null, order: number, text: string, extra: Partial<OutlineNode> = {}): OutlineNode => ({
    nodeId, docId: "d-fractions", parentId, order, text, cardTrigger: null, answerLayout: "inline", collapsed: false, aiDrafted: false, ...extra,
  });
  const out: OutlineNode[] = [];
  let top = 0;
  for (const t of ch7.topics) {
    const cards = t.cards
      .map((c) => ({ q: plainMath(c.front).trim(), a: plainMath(c.back).trim() }))
      .filter((c) => c.q.endsWith("?") && c.a && !c.q.includes("\\") && !c.a.includes("\\"));
    if (!cards.length) continue;
    const headId = `${t.id}-h`;
    out.push(node(headId, null, top++, t.title));
    cards.forEach((c, i) => out.push(node(`${t.id}-c${i + 1}`, headId, i, c.q, { cardTrigger: "forward", answer: c.a })));
  }
  return out;
}

let seed: OutlineNode[] | null = null;
/** The course outline. Empty until the Class 6 chunk has loaded (see content/class6); stable once built. */
export function seedNodes(): OutlineNode[] {
  if (seed) return seed;
  const built = buildSeed();
  if (built.length) seed = built;
  return built;
}

/** The student's own notes are a SEPARATE document, not a slice of the course
 *  one. Rendering a filtered subset and writing it back as the whole array was
 *  destroying the document - see the guard comment in Outliner. */
export const MY_NOTES_SEED: OutlineNode[] = [
  { nodeId: "m1", docId: "d-my-fractions", parentId: null, order: 0, text: "My revision — fractions", cardTrigger: null, answerLayout: "inline", collapsed: false, aiDrafted: false },
  { nodeId: "m2", docId: "d-my-fractions", parentId: "m1", order: 0, text: "Common denominator means", cardTrigger: "forward", answerLayout: "inline", answer: "the same bottom number on both fractions.", collapsed: false, aiDrafted: false },
  { nodeId: "m3", docId: "d-my-fractions", parentId: "m1", order: 1, text: "Mistake I keep making: adding the denominators too.", cardTrigger: null, answerLayout: "inline", collapsed: false, aiDrafted: false },
];

/** Stand-in for the DeepSeek call at P4. Deterministic so the UI is testable;
 *  the point here is the accept/reject interaction, not the model. */
export function suggestAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("common denominator") || q.includes("add fraction"))
    return "rewrite both fractions over a common denominator, then add the numerators.";
  if (q.includes("equivalent")) return "the same value written with a different numerator and denominator.";
  if (q.includes("simplify")) return "divide the numerator and denominator by their highest common factor.";
  if (q.includes("percent")) return "a fraction out of one hundred.";
  return "…a short answer drafted from this note. Edit it before accepting.";
}
