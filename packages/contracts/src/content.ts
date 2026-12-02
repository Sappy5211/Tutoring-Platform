/** Shared content contract for the Class 6 knowledge-base content (D31–D33). */
export type Visual =
  | { kind: "number_line"; min: number; max: number; step: number; marks?: { at: number; label?: string }[]; highlight?: [number, number] }
  | { kind: "bar_chart"; title: string; categories: string[]; values: number[]; yLabel?: string; scaleNote?: string }
  | { kind: "fraction_bar"; parts: number; shaded: number; label?: string }
  | { kind: "area_grid"; cols: number; rows: number; cells: [number, number][]; unit?: string }
  | { kind: "angle"; degrees: number; label?: string }
  | { kind: "symmetry_grid"; cols: number; rows: number; cells: [number, number][]; axis: "vertical" | "horizontal" | "diagonal" }
  | { kind: "table"; headers: string[]; rows: string[][] };

export interface LessonSection {
  heading: string;
  body: string; /* markdown, $inline latex$ */
  visual?: Visual;
  example?: { problem: string; steps: string[]; answer: string };
  keyPoints?: string[];
}

export interface ContentTopic {
  id: string; /* "c6-ch3-t1" */
  title: string;
  sections: LessonSection[];
  questions: ContentQuestion[];
  cards: { front: string; back: string }[];
}

export interface ContentChapter {
  id: string; /* "c6-ch3" */
  number: number;
  title: string;
  topics: ContentTopic[];
}

export type ContentQuestion = {
  id: string;
  topicId: string;
  prompt: string;
  promptLatex?: string;
  visual?: Visual;
  hints: [string, string];
  workedSolution: { reason: string; latex?: string }[];
  difficulty: 1 | 2 | 3;
} & (
  | { type: "numeric"; answer: string /* exact value or simplest fraction "3/4" */ }
  | { type: "expression"; answer: string }
  | { type: "multiple_choice"; options: string[]; correctIndex: number }
  | { type: "number_line_point"; line: Extract<Visual, { kind: "number_line" }>; answer: number; tolerance: number }
);
