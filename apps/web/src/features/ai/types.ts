/** Provider-agnostic tutor contract (D28). The drawer and thread only know these shapes, so a real
 *  model can replace the local grounded engine by implementing `TutorProvider` and calling
 *  `setTutorProvider` (lib/services.ts). */

export type TutorSource = "note" | "lesson" | "question" | "topic";

/** What the student is looking at when they ask. `text` is the quoted selection or block. */
export interface TutorContext {
  source: TutorSource;
  title: string;
  text: string;
  docId?: string;
  skillId?: string;
  questionId?: string;
  /** Where the quoted text lives, so a citation can link back to it. */
  href?: string;
  /** Route the question was asked from; the drawer drops the context when the student leaves it. */
  pathname?: string;
}

export type PassageKind = "course-note" | "own-note" | "lesson" | "question" | "topic";

/** One retrievable piece of app content. Everything the local tutor says comes from these. */
export interface Passage {
  id: string;
  kind: PassageKind;
  title: string;
  text: string;
  latex?: string;
  /** Ordered sub-points (note children, worked-solution reasons). */
  steps?: string[];
  /** LaTeX for each step, same index as `steps`, when the source has one. */
  stepLatex?: (string | undefined)[];
  href: string;
  docId?: string;
  skillId?: string;
  questionId?: string;
  hints?: string[];
  /** Question passages hold the final answer in their steps; the engine reveals them only on request. */
  spoilsAnswer?: boolean;
  cloze?: { front: string; back: string };
}

export interface Citation {
  id: string;
  title: string;
  href: string;
  kind: PassageKind | "selection";
}

export type TutorAction =
  | { kind: "card"; front: string; back: string; saved?: boolean }
  | { kind: "reveal"; text: string; shown?: boolean }
  | { kind: "practice"; href: string; label: string }
  | { kind: "teacher"; question: string };

export type TutorEvent =
  | { type: "token"; value: string }
  | { type: "citation"; citation: Citation }
  | { type: "action"; action: TutorAction }
  /** `grounded: false` means nothing in the app matched; the UI says so instead of pretending. */
  | { type: "done"; grounded: boolean };

export interface TutorTurn { from: "student" | "coach"; text: string }

export interface TutorRequest {
  message: string;
  context?: TutorContext | null;
  history?: TutorTurn[];
  /** How many times the student pressed "I'm still stuck" in this chat. */
  stuckCount?: number;
  pathname?: string;
}

export interface TutorProvider {
  id: string;
  /** Shown in the UI so students know where answers come from. */
  label: string;
  /** True when answers are limited to app content (the local engine). A model backend sets its own. */
  grounded: boolean;
  answer(request: TutorRequest, signal?: AbortSignal): AsyncIterable<TutorEvent>;
}
