import { useSyncExternalStore } from "react";

/**
 * Study log: real minutes studied per local day, persisted to localStorage
 * (`vidya:study-log:v1`). Written by practice completion, flashcard review
 * and the Home focus timer; read by the Home dashboard's weekly bars.
 *
 * Contract:
 *   logStudy(minutes, kind, opts?)  - add minutes (fractions allowed) to today.
 *   useStudyLog()                   - last 7 local days, oldest -> today.
 */
export type StudyKind = "practice" | "cards" | "focus";

type DayEntry = { practice: number; cards: number; focus: number; questions: number };
type Persisted = { days: Record<string, DayEntry> };

export const STUDY_LOG_KEY = "vidya:study-log:v1";
const KEEP_DAYS = 90;

/** Local calendar day as YYYY-MM-DD (not UTC, so a 11pm session lands on the right bar). */
export const isoDay = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const empty = (): DayEntry => ({ practice: 0, cards: 0, focus: 0, questions: 0 });
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);

function load(): Persisted {
  try {
    const raw = JSON.parse(localStorage.getItem(STUDY_LOG_KEY) ?? "null") as Persisted | null;
    if (!raw || typeof raw.days !== "object" || raw.days === null) return { days: {} };
    const days: Record<string, DayEntry> = {};
    for (const [k, v] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v) days[k] = { practice: num(v.practice), cards: num(v.cards), focus: num(v.focus), questions: num(v.questions) };
    }
    return { days };
  } catch {
    return { days: {} };
  }
}

let state: Persisted = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Add studied minutes to today's total. `questions` (optional) counts answered questions. */
export function logStudy(minutes: number, kind: StudyKind, opts?: { questions?: number }) {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    if (!opts?.questions) return;
    minutes = 0;
  }
  const key = isoDay();
  const cur = state.days[key] ?? empty();
  const next: DayEntry = { ...cur, [kind]: Math.round((cur[kind] + minutes) * 100) / 100, questions: cur.questions + (opts?.questions ?? 0) };
  const days = { ...state.days, [key]: next };
  const keys = Object.keys(days).sort();
  for (const old of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete days[old];
  state = { days };
  try { localStorage.setItem(STUDY_LOG_KEY, JSON.stringify(state)); } catch { /* quota/private mode: keep in memory */ }
  emit();
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STUDY_LOG_KEY) { state = load(); emit(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
};
const getSnapshot = () => state;

export interface StudyDay {
  /** ISO local day, e.g. 2026-12-01 */
  date: string;
  /** Total minutes across all kinds. */
  minutes: number;
  practice: number;
  cards: number;
  focus: number;
  questions: number;
  isToday: boolean;
}

/** Last 7 local days ending today (oldest first). */
export function weekFrom(snapshot: Persisted, now: Date = new Date()): StudyDay[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    const date = isoDay(d);
    const e = snapshot.days[date] ?? empty();
    return { date, ...e, minutes: Math.round((e.practice + e.cards + e.focus) * 100) / 100, isToday: i === 6 };
  });
}

/** Minutes per ISO day for the last 7 days (re-renders when anything is logged). */
export function useStudyLog(): StudyDay[] {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return weekFrom(snap);
}

export interface StudyWeekDay extends StudyDay {
  /** After today: not yet happened (render hatched). */
  future: boolean;
}

/** Monday-to-Sunday week containing today; days after today are flagged `future`. */
export function useStudyWeek(): StudyWeekDay[] {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + i);
    const date = isoDay(d);
    const e = snap.days[date] ?? empty();
    return { date, ...e, minutes: Math.round((e.practice + e.cards + e.focus) * 100) / 100, isToday: i === mondayOffset, future: i > mondayOffset };
  });
}
