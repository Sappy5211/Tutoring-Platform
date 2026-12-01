import { useEffect, useRef, useState } from "react";

export function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setR(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
}

/** Count-up (study-dashboard timings: 1 - (1 - t)^4). Jumps straight to the value under reduced motion. */
export function useCountUp(to: number, { duration = 1100, delay = 250 }: { duration?: number; delay?: number } = {}) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce || typeof requestAnimationFrame === "undefined") { cur.current = to; setV(to); return; }
    const from = cur.current;
    const wait = first.current ? delay : 0;
    first.current = false;
    let raf = 0;
    let t0 = 0;
    const timer = window.setTimeout(() => {
      const step = (now: number) => {
        t0 ||= now;
        const t = Math.min(1, (now - t0) / duration);
        cur.current = from + (to - from) * (1 - Math.pow(1 - t, 4));
        setV(cur.current);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, wait);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [to, reduce, duration, delay]);
  return Math.round(v);
}
