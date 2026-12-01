import type { NotebookDoc } from "@vidya/contracts";

/** Mock notebook. Shapes are the contract types, so swapping in the repository
 *  at P1.2 is a data change rather than a component rewrite. */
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
