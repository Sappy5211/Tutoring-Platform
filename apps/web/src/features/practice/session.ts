import type { PracticeMode, QuestionResult } from "./reducer";

/* Practice progress lives on this device (D17): an in-flight session so a reload resumes at the
   same question, and the last finished result per mode so the results pages show real numbers. */

const ACTIVE = "vidya:practice-session";
const LAST = (mode: PracticeMode) => `vidya:practice-last:${mode}`;

export interface ActiveSession { key: string; index: number; results: QuestionResult[] }
export interface FinishedSession { mode: PracticeMode; skillId: string | null; finishedAt: string; results: QuestionResult[] }

function read<T>(key: string): T | null {
  try { const raw = window.localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : null; } catch { return null; }
}
function write(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: session still works this visit */ }
}

export const sessionKey = (mode: PracticeMode, skillId: string | null) => `${mode}|${skillId ?? "all"}`;

export function loadActive(key: string, total: number): ActiveSession | null {
  const s = read<ActiveSession>(ACTIVE);
  if (!s || s.key !== key || !Array.isArray(s.results) || typeof s.index !== "number") return null;
  return s.index >= 0 && s.index < total ? s : null;
}
export const saveActive = (s: ActiveSession) => write(ACTIVE, s);
export function clearActive() { try { window.localStorage.removeItem(ACTIVE); } catch { /* ignore */ } }

export const saveFinished = (s: FinishedSession) => write(LAST(s.mode), s);
export const loadFinished = (mode: PracticeMode) => read<FinishedSession>(LAST(mode));
