import { Check, Pause, Play, Plus, Square, Timer } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { EXTEND_MIN, PRESETS_MIN, fmtClock, focusTimer, useFocusTimer } from "./focusTimer";
import "./focus.css";

/** Progress ring. `value` 0..1. */
function Ring({ value, size, stroke, done }: { value: number; size: number; stroke: number; done?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="ft-ring">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="ft-ring__track" />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
        className="ft-ring__bar" data-done={done || undefined} data-still={value <= 0 || undefined}
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

const minWord = (ms: number) => { const m = Math.max(1, Math.ceil(ms / 60000)); return `${m} minute${m === 1 ? "" : "s"}`; };

/** Header button: idle = icon, active = ring + mm:ss pill. Opens a small popover with the controls. */
export function FocusTimerButton() {
  const t = useFocusTimer();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<number>(() => Math.round(t.targetMs / 60000));
  const [said, setSaid] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const active = t.status !== "idle";
  const frac = t.targetMs ? t.elapsedMs / t.targetMs : 0;

  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };

  // Move focus into the panel when it opens; Escape and outside click close it.
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const down = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); };
  }, [open]);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open && t.status !== "done") focusTimer.clearNotice();
    wasOpen.current = open;
  }, [open, t.status]);

  // Spoken updates for start, pause, finish (the visual clock is not announced every second).
  const prev = useRef(t.status);
  useEffect(() => {
    if (prev.current === t.status) return;
    const msg: Record<string, string> = {
      running: prev.current === "paused" ? "Focus timer resumed." : `Focus timer started, ${minWord(t.remainingMs)}.`,
      paused: "Focus timer paused.",
      done: "Focus time is up. Well done.",
      idle: "Focus timer stopped.",
    };
    setSaid(msg[t.status] ?? "");
    prev.current = t.status;
  }, [t.status, t.remainingMs]);

  const label = t.status === "idle" ? "Focus timer"
    : t.status === "done" ? "Focus timer, time is up"
    : `Focus timer, ${minWord(t.remainingMs)} left${t.status === "paused" ? ", paused" : ""}`;
  const clock = fmtClock(t.status === "idle" ? preset * 60000 : t.remainingMs);

  return (
    <div ref={wrap} className="ft-wrap">
      <button
        ref={btn} type="button" onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={label}
        className={`ft-trigger ${active ? "ft-trigger--active" : ""}`} data-status={t.status}
      >
        {active ? (
          <>
            <span className="ft-trigger__ring">
              <Ring value={t.status === "done" ? 1 : frac} size={24} stroke={3} done={t.status === "done"} />
              {t.status === "paused" && <Pause size={9} aria-hidden fill="currentColor" className="ft-trigger__glyph" />}
              {t.status === "done" && <Check size={11} strokeWidth={3} aria-hidden className="ft-trigger__glyph" />}
            </span>
            <span className="ft-time" aria-hidden>{t.status === "done" ? "Done" : fmtClock(t.remainingMs)}</span>
          </>
        ) : <Timer size={19} aria-hidden />}
      </button>

      {open && (
        <div ref={panel} id={id} role="dialog" aria-label="Focus timer" className="ft-panel">
          <div className="ft-hero">
            <div className="ft-hero__ring">
              <Ring value={t.status === "idle" ? 0 : t.status === "done" ? 1 : frac} size={132} stroke={8} done={t.status === "done"} />
              <div className="ft-hero__clock">
                <span role="timer" className="ft-big">{t.status === "done" ? "Done" : clock}</span>
                <span className="ft-sub">
                  {t.status === "idle" ? "Choose a length" : t.status === "running" ? "Focusing" : t.status === "paused" ? "Paused" : "Nice work"}
                </span>
              </div>
            </div>
          </div>

          {t.status === "idle" && (
            <>
              <div role="radiogroup" aria-label="Session length" className="ft-presets">
                {PRESETS_MIN.map((m, i) => (
                  <button
                    key={m} type="button" role="radio" aria-checked={preset === m} data-autofocus={preset === m || (i === 0 && !PRESETS_MIN.includes(preset as 15)) ? "" : undefined}
                    onClick={() => setPreset(m)} className="ft-chip"
                  >{m} min</button>
                ))}
              </div>
              <button type="button" className="ft-btn ft-btn--primary" onClick={() => focusTimer.start(preset)}>
                <Play size={16} aria-hidden fill="currentColor" />Start focus
              </button>
              <p role="status" className="ft-note">{t.notice || "Minutes you finish are added to this week's study time."}</p>
            </>
          )}

          {(t.status === "running" || t.status === "paused") && (
            <>
              <div className="ft-row">
                {t.status === "running"
                  ? <button type="button" data-autofocus className="ft-btn ft-btn--primary" onClick={focusTimer.pause}><Pause size={16} aria-hidden fill="currentColor" />Pause</button>
                  : <button type="button" data-autofocus className="ft-btn ft-btn--primary" onClick={focusTimer.resume}><Play size={16} aria-hidden fill="currentColor" />Resume</button>}
                <button type="button" className="ft-btn" onClick={focusTimer.extend}><Plus size={16} aria-hidden />{EXTEND_MIN} min</button>
              </div>
              <button type="button" className="ft-btn ft-btn--quiet" onClick={() => { focusTimer.stop(); }}><Square size={13} aria-hidden fill="currentColor" />Stop and add minutes</button>
            </>
          )}

          {t.status === "done" && (
            <>
              <p className="ft-note ft-note--lead">{t.notice}</p>
              <div className="ft-row">
                <button type="button" data-autofocus className="ft-btn ft-btn--primary" onClick={() => { focusTimer.stop(); close(); }}><Check size={16} aria-hidden />Finish</button>
                <button type="button" className="ft-btn" onClick={focusTimer.extend}><Plus size={16} aria-hidden />{EXTEND_MIN} more min</button>
              </div>
            </>
          )}
        </div>
      )}
      <p role="status" className="sr-only">{said}</p>
    </div>
  );
}
