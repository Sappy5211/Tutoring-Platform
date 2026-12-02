import { create } from "zustand";
import type { OutlineNode } from "@vidya/contracts";
import { seedNodes } from "./data";
import { onClass6 } from "../content/class6";

/** User-created notebook data. Until there is a backend it lives in
 *  localStorage under `vidya:notebook:v1` and survives reload (D17). The shape
 *  is the contract's OutlineNode so swapping in an API later is a data change. */
const KEY = "vidya:notebook:v1";

export const COURSE_DOC_ID = "d-fractions";
export const COURSE_DOC_TITLE = "Fractions";

/** Cards made from selected lesson text live in this one note of the student's own. */
export const LESSONS_DOC_ID = "own-from-lessons";

export interface OwnNote {
  docId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  nodes: OutlineNode[];
}

interface Persisted {
  notes: OwnNote[];
  /** Edits the student made to the course outline, keyed by doc id. */
  courseNodes: Record<string, OutlineNode[]>;
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Persisted>;
      return {
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        courseNodes: parsed.courseNodes && typeof parsed.courseNodes === "object" ? parsed.courseNodes : {},
      };
    }
  } catch { /* corrupt or blocked storage: start empty */ }
  return { notes: [], courseNodes: {} };
}

export const blankNode = (docId: string, parentId: string | null, order: number): OutlineNode => ({
  nodeId: `n-${Math.random().toString(36).slice(2, 9)}`, docId, parentId, order, text: "",
  cardTrigger: null, answerLayout: "inline", collapsed: false, aiDrafted: false,
});

interface NotebookState extends Persisted {
  savedAt: number | null;
  saveError: boolean;
  /** The last deleted note, kept briefly so the index can offer Undo. */
  trash: OwnNote | null;
  createNote: (title?: string) => string;
  saveNodes: (docId: string, nodes: OutlineNode[]) => void;
  renameNote: (docId: string, title: string) => void;
  deleteNote: (docId: string) => void;
  restoreTrash: () => void;
  clearTrash: () => void;
  /** Saves a card made from lesson text into the "From lessons" note, creating it on first use. */
  addLessonCard: (front: string, back: string) => string;
  adoptLegacy: (legacy: { noteId: string; title: string; createdAt: string; cards: { front: string; back: string }[] }[]) => void;
}

export const useNotebookStore = create<NotebookState>((set, get) => {
  const persist = (patch: Partial<Persisted>) => {
    const next = { notes: get().notes, courseNodes: get().courseNodes, ...patch };
    let saveError = false;
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { saveError = true; }
    set({ ...patch, savedAt: saveError ? get().savedAt : Date.now(), saveError });
  };
  return {
    ...load(),
    savedAt: null,
    saveError: false,
    trash: null,
    createNote: (title = "Untitled note") => {
      const docId = `own-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      persist({ notes: [{ docId, title, createdAt: now, updatedAt: now, nodes: [blankNode(docId, null, 0)] }, ...get().notes] });
      return docId;
    },
    saveNodes: (docId, nodes) => {
      if (get().notes.some((n) => n.docId === docId)) {
        persist({ notes: get().notes.map((n) => (n.docId === docId ? { ...n, nodes, updatedAt: new Date().toISOString() } : n)) });
      } else {
        persist({ courseNodes: { ...get().courseNodes, [docId]: nodes } });
      }
    },
    renameNote: (docId, title) =>
      persist({ notes: get().notes.map((n) => (n.docId === docId ? { ...n, title, updatedAt: new Date().toISOString() } : n)) }),
    deleteNote: (docId) => {
      const gone = get().notes.find((n) => n.docId === docId) ?? null;
      persist({ notes: get().notes.filter((n) => n.docId !== docId) });
      set({ trash: gone });
    },
    restoreTrash: () => {
      const back = get().trash;
      if (!back) return;
      persist({ notes: [back, ...get().notes.filter((n) => n.docId !== back.docId)] });
      set({ trash: null });
    },
    clearTrash: () => set({ trash: null }),
    addLessonCard: (front, back) => {
      const now = new Date().toISOString();
      const existing = get().notes.find((n) => n.docId === LESSONS_DOC_ID);
      const base = existing?.nodes ?? [];
      const card: OutlineNode = {
        ...blankNode(LESSONS_DOC_ID, null, base.filter((n) => n.parentId === null).length),
        text: front.trim(), answer: back.trim(), cardTrigger: "forward",
      };
      // The note starts as one blank row; the first card replaces it.
      const kept = base.filter((n) => n.text !== "" || n.cardTrigger !== null);
      const nodes = [...kept, { ...card, order: kept.filter((n) => n.parentId === null).length }];
      const note: OwnNote = existing
        ? { ...existing, nodes, updatedAt: now }
        : { docId: LESSONS_DOC_ID, title: "From lessons", createdAt: now, updatedAt: now, nodes };
      persist({ notes: existing ? get().notes.map((n) => (n.docId === LESSONS_DOC_ID ? note : n)) : [note, ...get().notes] });
      return card.nodeId;
    },
    adoptLegacy: (legacy) => {
      const known = new Set(get().notes.map((n) => n.docId));
      const fresh = legacy.filter((l) => !known.has(l.noteId));
      if (!fresh.length) return;
      const adopted: OwnNote[] = fresh.map((l) => {
        const nodes: OutlineNode[] = l.cards.length
          ? l.cards.map((c, i) => ({
            ...blankNode(l.noteId, null, i), text: c.front, answer: c.back, cardTrigger: "forward" as const,
          }))
          : [blankNode(l.noteId, null, 0)];
        return { docId: l.noteId, title: l.title, createdAt: l.createdAt, updatedAt: l.createdAt, nodes };
      });
      persist({ notes: [...adopted, ...get().notes] });
    },
  };
});

// When the Class 6 chunk arrives the course outline appears; a fresh `courseNodes` identity re-renders every reader.
onClass6(() => useNotebookStore.setState((s) => ({ courseNodes: { ...s.courseNodes } })));

export const courseNodesFor = (docId: string, courseNodes: Record<string, OutlineNode[]>) =>
  courseNodes[docId] ?? (docId === COURSE_DOC_ID ? seedNodes() : null);

export const countCards = (nodes: OutlineNode[]) => nodes.filter((n) => n.cardTrigger !== null).length;

/** Handwritten pages autosave themselves under `vidya:handwritten:<id>` (see
 *  HandwrittenPage). This lists them so the index and file tree can show them. */
export interface HandwrittenEntry { id: string; title: string; updatedAt: string; url: string; strokes: number }

export function listHandwritten(): HandwrittenEntry[] {
  const out: HandwrittenEntry[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith("vidya:handwritten:")) continue;
      const id = key.slice("vidya:handwritten:".length);
      const data = JSON.parse(localStorage.getItem(key) ?? "null") as { title?: unknown; strokes?: unknown } | null;
      if (!data || typeof data !== "object") continue;
      // Page ids start with the creation time in base 36 (HandwrittenPage.newPageId).
      const made = parseInt(id.slice(0, 8), 36);
      const when = Number.isFinite(made) && made > 1e12 ? new Date(made) : new Date();
      out.push({
        id,
        title: typeof data.title === "string" && data.title.trim() ? data.title : "Untitled page",
        updatedAt: when.toISOString(),
        url: `/app/notebook/new/handwritten?p=${encodeURIComponent(id)}`,
        strokes: Array.isArray(data.strokes) ? data.strokes.length : 0,
      });
    }
  } catch { /* storage blocked: nothing to list */ }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
