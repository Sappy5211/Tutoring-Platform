import { useSyncExternalStore } from "react";
import { logStudy } from "../../lib/studyLog";

/**
 * Focus timer store, shared by the header button and anything else that wants it.
 * Persisted to localStorage (`vidya:focus-timer:v2`) so a running session survives reload.
 * We keep the start timestamp (not a counter), so elapsed time stays right when the tab was
 * closed or throttled. Minutes are logged to the study log exactly once: when the countdown
 * ends, or when the student stops early (`loggedMs` tracks what has already been logged).
 */
const KEY = "vidya:focus-timer:v2";
export const PRESETS_MIN = [15, 25, 45] as const;
export const EXTEND_MIN = 5;
const MIN = 60_000;

export type FocusStatus = "idle" | "running" | "paused" | "done";
type Saved = { status: FocusStatus; startedAt: number | null; accumulatedMs: number; targetMs: number; loggedMs: number };
const idle = (targetMs = 25 * MIN): Saved => ({ status: "idle", startedAt: null, accumulatedMs: 0, targetMs, loggedMs: 0 });

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    if (v && ["idle", "running", "paused", "done"].includes(v.status as string) && isNum(v.accumulatedMs) && isNum(v.targetMs) && v.targetMs > 0 && isNum(v.loggedMs)
      && (v.startedAt === null || isNum(v.startedAt))) return v as Saved;
  } catch { /* ignore */ }
  return idle();
}
const persist = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* memory only */ } };

const elapsedAt = (s: Saved, at: number) => s.accumulatedMs + (s.startedAt !== null ? Math.max(0, at - s.startedAt) : 0);

let state: Saved = load();
let notice = ""; // last outcome, shown in the popover; not persisted
let snap = build();
const listeners = new Set<() => void>();
let timer = 0;


function build() {
  const now = Date.now();
  const elapsed = Math.min(elapsedAt(state, now), state.status === "done" ? state.targetMs : Infinity);
  return { status: state.status, targetMs: state.targetMs, elapsedMs: elapsed, remainingMs: Math.max(0, state.targetMs - elapsed), notice };
}
function emit() {
  snap = build();
  listeners.forEach((l) => l());
}
function commit(s: Saved, msg?: string) {
  state = s;
  if (msg !== undefined) notice = msg;
  persist(s);
  syncTimer();
  emit();
}

/** Log whatever has not been logged yet; returns the minutes just logged. */
function flushLog(s: Saved, elapsedMs: number): { next: Saved; minutes: number } {
  const delta = Math.max(0, elapsedMs - s.loggedMs);
  const minutes = delta / MIN;
  if (minutes >= 0.5) { logStudy(minutes, "focus"); return { next: { ...s, loggedMs: s.loggedMs + delta }, minutes }; }
  return { next: s, minutes: 0 };
}
const fmt = (m: number) => (m < 1 ? "<1" : String(Math.round(m)));

function tick() {
  if (state.status === "running" && elapsedAt(state, Date.now()) >= state.targetMs) {
    const { next, minutes } = flushLog({ ...state, status: "done", startedAt: null, accumulatedMs: state.targetMs }, state.targetMs);
    commit(next, `Time is up. ${fmt(minutes || state.targetMs / MIN)} min added to today.`);
    return;
  }
  emit();
}
function syncTimer() {
  const need = state.status === "running";
  if (need && !timer) timer = window.setInterval(tick, 500);
  if (!need && timer) { window.clearInterval(timer); timer = 0; }
}
if (typeof window !== "undefined") {
  syncTimer();
  if (state.status === "running") tick(); // a session that ended while the tab was closed
}

export const focusTimer = {
  start(targetMin: number) {
    const now = Date.now();
    commit({ status: "running", startedAt: now, accumulatedMs: 0, targetMs: targetMin * MIN, loggedMs: 0 }, "");
  },
  pause() {
    if (state.status !== "running") return;
    commit({ ...state, status: "paused", startedAt: null, accumulatedMs: elapsedAt(state, Date.now()) });
  },
  resume() {
    if (state.status !== "paused") return;
    commit({ ...state, status: "running", startedAt: Date.now() });
  },
  /** +5 minutes; also picks a finished session back up. */
  extend() {
    const targetMs = state.targetMs + EXTEND_MIN * MIN;
    if (state.status === "done") commit({ ...state, status: "running", startedAt: Date.now(), targetMs }, "");
    else if (state.status === "running" || state.status === "paused") commit({ ...state, targetMs });
  },
  /** Ends the session, logs what has not been logged, and goes back to idle. */
  stop() {
    if (state.status === "idle") return;
    const elapsed = Math.min(elapsedAt(state, Date.now()), state.targetMs);
    const { minutes } = flushLog(state, elapsed);
    const msg = state.status === "done" ? "" : minutes > 0 ? `${fmt(minutes)} min added to today.` : "Under 30 seconds, so nothing was added.";
    commit(idle(state.targetMs), msg);
  },
  clearNotice() { if (notice) { notice = ""; emit(); } },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = load(); syncTimer(); emit(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
};

export function useFocusTimer() {
  return useSyncExternalStore(subscribe, () => snap, () => snap);
}

export const fmtClock = (ms: number) => {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return `${h > 0 ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
