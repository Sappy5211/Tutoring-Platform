import type { ContentQuestion, Visual } from "@vidya/contracts";

/** [reason, latex?] pairs keep question data compact. */
export type Step = [reason: string, latex?: string];
interface Opts { latex?: string; visual?: Visual; hints?: never }
type Common = { topicId: string; n: number; d: 1 | 2 | 3; prompt: string; hints: [string, string]; steps: Step[] } & { latex?: string; visual?: Visual };

const base = (c: Common) => ({
  id: `${c.topicId}-q${c.n}`, topicId: c.topicId, prompt: c.prompt, promptLatex: c.latex, visual: c.visual, hints: c.hints,
  workedSolution: c.steps.map(([reason, latex]) => (latex ? { reason, latex } : { reason })), difficulty: c.d
});
const strip = <T extends object>(o: T): T => JSON.parse(JSON.stringify(o)) as T;

/** Numeric question. `answer` is an exact value or simplest fraction ("3/4"). */
export const numeric = (topicId: string, n: number, d: 1 | 2 | 3, prompt: string, answer: string, hints: [string, string], steps: Step[], o: Opts = {}): ContentQuestion =>
  strip({ ...base({ topicId, n, d, prompt, hints, steps, ...o }), type: "numeric" as const, answer });

export const expression = (topicId: string, n: number, d: 1 | 2 | 3, prompt: string, answer: string, hints: [string, string], steps: Step[], o: Opts = {}): ContentQuestion =>
  strip({ ...base({ topicId, n, d, prompt, hints, steps, ...o }), type: "expression" as const, answer });

export const choice = (topicId: string, n: number, d: 1 | 2 | 3, prompt: string, options: string[], correctIndex: number, hints: [string, string], steps: Step[], o: Opts = {}): ContentQuestion =>
  strip({ ...base({ topicId, n, d, prompt, hints, steps, ...o }), type: "multiple_choice" as const, options, correctIndex });

export const onLine = (topicId: string, n: number, d: 1 | 2 | 3, prompt: string, line: Extract<Visual, { kind: "number_line" }>, answer: number, tolerance: number, hints: [string, string], steps: Step[], o: Opts = {}): ContentQuestion =>
  strip({ ...base({ topicId, n, d, prompt, hints, steps, ...o }), type: "number_line_point" as const, line, answer, tolerance });

/** All cells of a cols x rows grid, as [col, row] (0-indexed from the top-left). */
export const fullGrid = (cols: number, rows: number): [number, number][] => {
  const cells: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
  return cells;
};
