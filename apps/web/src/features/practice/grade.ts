import type { GradeResult } from "@vidya/contracts";
import { services } from "../../lib/services";
import type { PracticeQuestion } from "./content";

function parseNumber(raw: string): { value: number; fraction: { n: number; d: number } | null } | null {
  const s = raw.replace(/\s/g, "").replace(/[−–]/g, "-");
  let m = /^(-?\d+(?:\.\d+)?)$/.exec(s);
  if (m) return { value: Number(m[1]), fraction: null };
  m = /^(-?\d+)\/(\d+)$/.exec(s);
  if (m && Number(m[2]) !== 0) return { value: Number(m[1]) / Number(m[2]), fraction: { n: Number(m[1]), d: Number(m[2]) } };
  return null;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const result = (isCorrect: boolean, feedback: string, method: GradeResult["gradingMethod"]): GradeResult => ({ isCorrect, gradingMethod: method, feedback, status: "graded" });

/** Numbers equal in value are accepted ("0.75" for "3/4"); when the key is a fraction the answer must be in simplest form. */
export function gradeNumeric(expected: string, answer: string): GradeResult | null {
  const want = parseNumber(expected), got = parseNumber(answer);
  if (!want || !got) return null;
  if (Math.abs(want.value - got.value) > 1e-9) return result(false, "Not yet. Check your working.", "numeric_tolerance");
  if (want.fraction && got.fraction && gcd(got.fraction.n, got.fraction.d) !== 1) return result(false, "Same value, but write it in simplest form.", "numeric_tolerance");
  return result(true, "Your answer has the right value.", "numeric_tolerance");
}

/** Local grading for the answer kinds that are not typed maths; everything else goes to the grading service. */
export async function gradeQuestion(q: PracticeQuestion, answer: string): Promise<GradeResult> {
  if (q.type === "mcq") return result(answer === q.answerExpression, answer === q.answerExpression ? "That is the right choice." : "Not that one.", "exact");
  if (q.type === "graph_interaction") {
    const got = Number(answer), want = Number(q.answerExpression), tol = q.acceptanceRule.tolerance ?? 0;
    const ok = Number.isFinite(got) && Math.abs(got - want) <= tol + 1e-9;
    return result(ok, ok ? "That point is in the right place." : "That point is not in the right place.", "numeric_tolerance");
  }
  if (q.type === "numeric_entry") { const local = gradeNumeric(q.answerExpression, answer); if (local) return local; }
  return services.grading.grade(q, answer);
}
