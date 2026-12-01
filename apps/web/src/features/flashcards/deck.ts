import { create } from "zustand";
import type { CardState, Flashcard, OutlineNode } from "@vidya/contracts";
import {
  COURSE_DOC_ID, COURSE_DOC_TITLE, courseNodesFor, useNotebookStore,
  type OwnNote,
} from "../notebook/notebookStore";
import { isBuried, isDue, newCardState } from "./scheduler";

/** One persisted deck for the whole app (D21). Cards are DERIVED from the notebook
 *  (own notes + the course note), so a card made in a note is in review the moment
 *  it exists and deleting the note removes its cards. Only the scheduling state is
 *  stored, under `vidya:cards:v1` (D17: on this device, never "synced"). */
const KEY = "vidya:cards:v1";
const STUDENT = "student-demo";

export type DeckCard = Flashcard & {
  /** The note this card came from; absent for sample cards. */
  docId?: string;
  docTitle?: string;
  sample?: boolean;
};

export interface DeckFilter { skillId?: string; docId?: string; deckId?: string }

export interface DeckSummary {
  id: string;
  label: string;
  kind: "topic" | "note" | "sample";
  skillId?: string;
  docId?: string;
  cardCount: number;
  dueCount: number;
  /** Up to three question texts, for folder previews. */
  preview: string[];
}

/* ------------------------------------------------------------------ state */

interface DeckState {
  states: Record<string, CardState>;
  /** Replace one card's state (or remove it with `undefined`, used by undo). */
  put: (id: string, state: CardState | undefined) => void;
  putMany: (patch: Record<string, CardState | undefined>) => void;
  saveError: boolean;
}

function load(): Record<string, CardState> {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { states?: unknown };
      if (parsed.states && typeof parsed.states === "object") return parsed.states as Record<string, CardState>;
    }
  } catch { /* corrupt or blocked storage: start empty */ }
  return {};
}

export const useDeck = create<DeckState>((set, get) => {
  const commit = (next: Record<string, CardState>) => {
    let saveError = false;
    try { localStorage.setItem(KEY, JSON.stringify({ states: next })); } catch { saveError = true; }
    set({ states: next, saveError });
  };
  return {
    states: load(),
    saveError: false,
    put: (id, state) => get().putMany({ [id]: state }),
    putMany: (patch) => {
      const next = { ...get().states };
      for (const [id, st] of Object.entries(patch)) {
        if (st) next[id] = st; else delete next[id];
      }
      commit(next);
    },
  };
});

/* ------------------------------------------------- notes -> cards (pure) */

const sorted = (nodes: OutlineNode[], parentId: string | null) =>
  nodes.filter((n) => n.parentId === parentId).sort((a, b) => a.order - b.order);

/** Maps outline nodes with a card trigger to review cards. Rows with no question
 *  or no answer yet are skipped (not ready), and `block` answers (graphs/diagrams)
 *  cannot be shown on a card face, so they are skipped too. */
export function nodesToCards(nodes: OutlineNode[], docId: string, docTitle: string): DeckCard[] {
  const out: DeckCard[] = [];
  const make = (node: OutlineNode, suffix: "f" | "r", front: string, back: string, backLatex?: string): DeckCard => ({
    flashcardId: `${node.nodeId}:${suffix}`,
    type: node.cardTrigger === "both" ? "concept" : "basic",
    deck: "mastery",
    direction: suffix === "f" ? "forward" : "reverse",
    enabled: true,
    front, back, backLatex,
    // Forward and reverse cards of one row are near-duplicates: bury together.
    sourceBlockId: node.nodeId,
    skillIds: [],
    status: "published",
    docId, docTitle,
  });
  for (const node of nodes) {
    if (!node.cardTrigger) continue;
    const front = node.text.trim();
    let back = "";
    let latex = node.answerLatex?.trim() || undefined;
    if (node.answerLayout === "inline") back = (node.answer ?? "").trim();
    else if (node.answerLayout === "children") {
      back = sorted(nodes, node.nodeId).map((c) => c.text.trim()).filter(Boolean).join("\n");
      latex = undefined;
    }
    if (!front || (!back && !latex)) continue;
    out.push(make(node, "f", front, back, latex));
    // "both" is a two-way card: the reverse asks for the question given the answer.
    if (node.cardTrigger === "both" && back && node.answerLayout === "inline") out.push(make(node, "r", back, front));
  }
  return out;
}

/** Shown only when the student has no cards of their own anywhere. Labelled. */
export const SAMPLE_CARDS: DeckCard[] = [
  { flashcardId: "travellers-1", front: "What is the new place value that comes just after Thousands?", back: "Ten-Thousands (TTh)", sourceBlockId: "travellers-place-value" },
  { flashcardId: "travellers-2", front: "How do you read the number 82,045 in words?", back: "Eighty-two thousand, forty-five. (Don't say ‘zero hundred’!)", sourceBlockId: "travellers-reading" },
  { flashcardId: "travellers-3", front: "Which number is larger: 12,500 or 9,999? Why?", back: "12,500. A number with 5 digits is always larger than a number with 4 digits.", sourceBlockId: "travellers-comparing" },
  { flashcardId: "travellers-4", front: "What does the digit 7 stand for in 47,320?", back: "7 thousands, or 7,000.", sourceBlockId: "travellers-digit-value" },
  { flashcardId: "travellers-5", front: "Round 4,862 to the nearest hundred.", back: "4,900. The tens digit is 6, so round up.", sourceBlockId: "travellers-rounding" },
  { flashcardId: "travellers-6", front: "Write forty thousand and six in digits.", back: "40,006. Use 0 to hold the empty places.", sourceBlockId: "travellers-writing" },
].map((c) => ({
  ...c, type: "basic" as const, deck: "mastery" as const, direction: "forward" as const, enabled: true,
  skillIds: ["s-large-numbers"], status: "published" as const, sample: true,
  docTitle: "Sample cards",
}));

interface NotebookSnap { notes: OwnNote[]; courseNodes: Record<string, OutlineNode[]> }

/** Every card the student has, in note order (own notes first, newest first). */
export function deriveCards(nb: NotebookSnap): DeckCard[] {
  const own = nb.notes.flatMap((n) => nodesToCards(n.nodes, n.docId, n.title));
  const course = nodesToCards(courseNodesFor(COURSE_DOC_ID, nb.courseNodes) ?? [], COURSE_DOC_ID, COURSE_DOC_TITLE);
  const all = [...own, ...course];
  return all.length ? all : SAMPLE_CARDS;
}

/* -------------------------------------------------------------- filtering */

export function matchesFilter(card: DeckCard, filter?: DeckFilter): boolean {
  if (!filter) return true;
  if (filter.skillId && !card.skillIds.includes(filter.skillId)) return false;
  if (filter.docId && card.docId !== filter.docId) return false;
  if (filter.deckId) {
    if (filter.deckId === "sample") return Boolean(card.sample);
    if (filter.deckId.startsWith("note:")) return card.docId === filter.deckId.slice(5);
    if (filter.deckId.startsWith("topic:")) return card.skillIds.includes(filter.deckId.slice(6));
    return false;
  }
  return true;
}

/** Cards that can be asked right now. `learnAheadMin` lets a card you just got
 *  wrong (due in minutes) come back within the same session, as Anki does. */
export function isAvailable(state: CardState, now: Date, learnAheadMin = 0): boolean {
  if (state.suspended || state.isLeech || isBuried(state, now)) return false;
  if (state.phase === "new") return true;
  if (isDue(state, now)) return true;
  const learning = state.phase === "learning" || state.phase === "relearning";
  return learning && new Date(state.due).getTime() <= now.getTime() + learnAheadMin * 60000;
}

export const stateOf = (states: Record<string, CardState>, id: string): CardState =>
  states[id] ?? newCardState(STUDENT, id);

/** Review order: learning/due cards (oldest due first), then new cards. */
export function buildQueue(
  cards: DeckCard[], states: Record<string, CardState>, now: Date, learnAheadMin = 0,
): DeckCard[] {
  return cards
    .map((card, i) => ({ card, i, st: stateOf(states, card.flashcardId) }))
    .filter(({ st }) => isAvailable(st, now, learnAheadMin))
    .sort((a, b) => {
      const an = a.st.phase === "new" ? 1 : 0, bn = b.st.phase === "new" ? 1 : 0;
      if (an !== bn) return an - bn;
      if (!an) return new Date(a.st.due).getTime() - new Date(b.st.due).getTime() || a.i - b.i;
      return a.i - b.i;
    })
    .map(({ card }) => card);
}

/* ---------------------------------------------------------- public API */

function snapshot() {
  const nb = useNotebookStore.getState();
  return { cards: deriveCards(nb), states: useDeck.getState().states };
}

function summarise(
  id: string, label: string, kind: DeckSummary["kind"], cards: DeckCard[],
  states: Record<string, CardState>, extra: Pick<DeckSummary, "skillId" | "docId">,
): DeckSummary {
  const now = new Date();
  return {
    id, label, kind, ...extra,
    cardCount: cards.length,
    dueCount: buildQueue(cards, states, now).length,
    preview: cards.slice(0, 3).map((c) => c.front),
  };
}

/** One deck per note that has cards (kind "note"), or a single "Sample cards" deck
 *  when the student has none. Topic decks appear once notes carry a skill. */
export function listDecks(): DeckSummary[] {
  const { cards, states } = snapshot();
  const groups = new Map<string, DeckCard[]>();
  for (const c of cards) {
    const key = c.sample ? "sample" : `note:${c.docId}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  return [...groups].map(([id, list]) => id === "sample"
    ? summarise(id, "Sample cards", "sample", list, states, {})
    : summarise(id, list[0]!.docTitle ?? "Note", "note", list, states, { docId: list[0]!.docId }));
}

export function dueCount(filter?: DeckFilter): number {
  const { cards, states } = snapshot();
  return buildQueue(cards.filter((c) => matchesFilter(c, filter)), states, new Date()).length;
}

export function cardCount(filter?: DeckFilter): number {
  return snapshot().cards.filter((c) => matchesFilter(c, filter)).length;
}

export function reviewHref(filter?: DeckFilter): string {
  const q = new URLSearchParams();
  if (filter?.skillId) q.set("skill", filter.skillId);
  if (filter?.docId) q.set("doc", filter.docId);
  if (filter?.deckId) q.set("deck", filter.deckId);
  const s = q.toString();
  return `/app/flashcards${s ? `?${s}` : ""}`;
}

/** Reactive versions for components: re-render when a note or a rating changes. */
export function useDecks(): DeckSummary[] {
  useNotebookStore((s) => s.notes); useNotebookStore((s) => s.courseNodes); useDeck((s) => s.states);
  return listDecks();
}
export function useDueCount(filter?: DeckFilter): number {
  useNotebookStore((s) => s.notes); useNotebookStore((s) => s.courseNodes); useDeck((s) => s.states);
  return dueCount(filter);
}
/** The soonest a not-yet-due card in scope comes back, or null. */
export function nextDue(cards: DeckCard[], states: Record<string, CardState>, now = new Date()): Date | null {
  let best: number | null = null;
  for (const c of cards) {
    const st = stateOf(states, c.flashcardId);
    if (st.suspended || st.isLeech) continue;
    const t = Math.max(new Date(st.due).getTime(), st.buriedUntil ? new Date(st.buriedUntil).getTime() : 0);
    if (t > now.getTime() && (best === null || t < best)) best = t;
  }
  return best === null ? null : new Date(best);
}
