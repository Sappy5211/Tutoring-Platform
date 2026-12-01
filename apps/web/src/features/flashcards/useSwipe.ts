import { useEffect, useRef } from "react";

/** Guarded swipe-to-rate (R5 §4). An accelerator only: the buttons and keys stay.
 *  - Touch/pen only, and only while `enabled` (after the answer is revealed), so a
 *    swipe can never reveal an answer.
 *  - Commit at >= 96px, or a fast flick (> .5px/ms). Right = Good, left = Again.
 *  - The card follows the finger via transform only; DOM writes, no re-render per move.
 *  - `touch-action: pan-y` (CSS) keeps vertical scrolling; touches that start within
 *    24px of the screen edge are ignored (browser back-swipe). */
export const SWIPE_DISTANCE = 96;
export const SWIPE_VELOCITY = 0.5;
const EDGE = 24;
const LOCK = 8;

export interface SwipeOptions {
  enabled: boolean;
  /** Changes whenever a new card element mounts, so listeners re-attach. */
  watch: string;
  reducedMotion: boolean;
  onCommit: (direction: "good" | "again", fromX: number, fromRotate: number) => void;
}

export function useSwipe<T extends HTMLElement>({ enabled, watch, reducedMotion, onCommit }: SwipeOptions) {
  const ref = useRef<T>(null);
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let id = -1, x0 = 0, y0 = 0, t0 = 0, dx = 0, locked = false;

    const paint = (x: number) => {
      const rot = reducedMotion ? 0 : x / 40;
      el.style.transform = `translateX(${x}px) rotate(${rot}deg)`;
      // The label only appears past 48px, topping out at 40% opacity.
      const p = Math.min(Math.max((Math.abs(x) - 48) / 48, 0), 1) * 0.4;
      el.style.setProperty("--p-good", x > 0 ? String(p) : "0");
      el.style.setProperty("--p-again", x < 0 ? String(p) : "0");
    };
    const reset = (animate: boolean) => {
      el.style.setProperty("--p-good", "0");
      el.style.setProperty("--p-again", "0");
      if (animate && !reducedMotion) {
        el.style.transition = "transform 200ms var(--ease)";
        el.style.transform = "";
        window.setTimeout(() => { el.style.transition = ""; }, 220);
      } else {
        el.style.transition = "";
        el.style.transform = "";
      }
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !e.isPrimary) return;
      if (e.clientX < EDGE || e.clientX > window.innerWidth - EDGE) return;
      if ((e.target as HTMLElement).closest("button, a, input, textarea")) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; dx = 0; locked = false;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!locked) {
        if (Math.abs(my) > LOCK && Math.abs(my) > Math.abs(mx)) { id = -1; return; } // vertical scroll wins
        if (Math.abs(mx) < LOCK) return;
        locked = true;
        try { el.setPointerCapture(e.pointerId); } catch { /* not capturable: keep going */ }
      }
      dx = mx;
      paint(dx);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (!locked) return;
      const velocity = Math.abs(dx) / Math.max(e.timeStamp - t0, 1);
      const far = Math.abs(dx) >= SWIPE_DISTANCE || (velocity > SWIPE_VELOCITY && Math.abs(dx) > 40);
      if (far) {
        const from = dx;
        el.style.transform = "";
        el.style.setProperty("--p-good", "0");
        el.style.setProperty("--p-again", "0");
        commitRef.current(dx > 0 ? "good" : "again", from, reducedMotion ? 0 : from / 40);
      } else reset(true);
    };
    const cancel = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; if (locked) reset(true); } };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
      el.style.transform = ""; el.style.transition = "";
    };
  }, [enabled, watch, reducedMotion]);

  return ref;
}
