import { useCallback, useEffect, useState } from "react";

/**
 * Focus timer state, persisted to localStorage so it survives reload while running.
 * We store the start timestamp (not a counter), so elapsed time stays correct
 * even when the tab was closed or throttled.
 */
const KEY = "vidya:focus-timer:v1";
type Saved = { startedAt: number | null; accumulatedMs: number };
const idle: Saved = { startedAt: null, accumulatedMs: 0 };

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    if (v && typeof v.accumulatedMs === "number" && v.accumulatedMs >= 0 && (v.startedAt === null || typeof v.startedAt === "number")) return v;
  } catch { /* ignore */ }
  return idle;
}
const save = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* memory only */ } };

export function useFocusTimer() {
  const [saved, setSaved] = useState<Saved>(load);
  const [now, setNow] = useState(() => Date.now());
  const running = saved.startedAt !== null;

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [running]);

  const elapsedMs = saved.accumulatedMs + (saved.startedAt !== null ? Math.max(0, now - saved.startedAt) : 0);

  const commit = (s: Saved) => { save(s); setSaved(s); };
  const start = useCallback(() => { setNow(Date.now()); commit({ startedAt: Date.now(), accumulatedMs: saved.accumulatedMs }); }, [saved.accumulatedMs]);
  const pause = useCallback(() => commit({ startedAt: null, accumulatedMs: saved.accumulatedMs + (saved.startedAt ? Date.now() - saved.startedAt : 0) }), [saved]);
  /** Resets the timer and returns the minutes that were on the clock. */
  const stop = useCallback(() => {
    const ms = saved.accumulatedMs + (saved.startedAt ? Date.now() - saved.startedAt : 0);
    commit(idle);
    return ms / 60000;
  }, [saved]);

  return { running, elapsedMs, start, pause, stop };
}
