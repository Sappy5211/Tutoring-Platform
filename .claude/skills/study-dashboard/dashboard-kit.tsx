/*
 * Dashboard kit — the reusable core of the operator-supplied "Fernly" dashboard, kept verbatim
 * where it is reusable (tokens, easings, variants, count-up, stat card, bars card, rolling digits,
 * gauge, segmented control, switch). Requires `motion` (motion/react) and `lucide-react`.
 * See SKILL.md for the layout grid, the motion language, and a CSS-only port for apps that cannot
 * afford motion/react in their initial bundle.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowUpRight, ChevronUp } from "lucide-react";

/* ------------------------------------------------------------------ easings */
export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
export const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

/* ------------------------------------------------------------------ tokens */
/* Every shade is mixed from one accent (--fy-a). Light + dark. Grid areas are the dashboard layout. */
export const STYLE = `
.fy-root{
  --fy-950:color-mix(in srgb,var(--fy-a) 46%,#000);--fy-800:color-mix(in srgb,var(--fy-a) 76%,#000);
  --fy-700:var(--fy-a);--fy-600:color-mix(in oklab,var(--fy-a) 86%,#fff);
  --fy-400:color-mix(in oklab,var(--fy-a) 60%,#fff);--fy-100:color-mix(in oklab,var(--fy-a) 13%,#fff);
  --background:#e9ebe9;--muted:#f5f6f5;--card:#fdfdfc;--card-foreground:#131a15;--foreground:#131a15;
  --muted-foreground:#646d67;--border:#e3e7e4;--ring:var(--fy-600);
  --fy-faint:#6c756f;--fy-hatch:#8d9a92;--fy-text:var(--fy-800);--fy-mark:var(--fy-700);--fy-strong:var(--fy-950);
  --fy-line:var(--fy-950);--fy-soft:var(--fy-100);--fy-mark-bg:#cdeedb;
  --fy-amber:#b06d0a;--fy-amber-bg:#fdf3e2;--fy-rose:#c23b3b;--fy-rose-bg:#fdeceb;
  --fy-shadow:0 1px 2px rgb(19 26 21/.04),0 8px 24px -12px rgb(19 26 21/.10);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(19 26 21/.35);
  --fy-deep:color-mix(in srgb,var(--fy-950) 55%,#000);--fy-swirl:color-mix(in srgb,var(--fy-400) 22%,transparent);
  font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.fy-root.fy-dark{
  --background:#0a0e0b;--muted:#111712;--card:#172019;--card-foreground:#e7eee9;--foreground:#e7eee9;
  --muted-foreground:#9ba69f;--border:#243029;--fy-faint:#8d9891;--fy-hatch:#5f6d65;
  --fy-text:var(--fy-400);--fy-mark:var(--fy-400);--fy-strong:color-mix(in oklab,var(--fy-400) 38%,#eef4f0);
  --fy-line:color-mix(in oklab,var(--fy-400) 60%,transparent);--fy-soft:color-mix(in oklab,var(--fy-a) 24%,#172019);
  --fy-mark-bg:color-mix(in oklab,var(--fy-a) 45%,transparent);
  --fy-amber:#f0b45a;--fy-amber-bg:rgb(240 180 90/.12);--fy-rose:#f39191;--fy-rose-bg:rgb(243 145 145/.12);
  --fy-shadow:0 1px 2px rgb(0 0 0/.3),0 14px 30px -16px rgb(0 0 0/.7);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(0 0 0/.8);color-scheme:dark;
}
.fy-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--fy-600)}
.fy-focus-in:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--fy-600)}
.fy-primary{color:#f2f8f4;background:linear-gradient(180deg,var(--fy-700),var(--fy-950))}
.fy-primary:hover{background:linear-gradient(180deg,var(--fy-600),var(--fy-800))}
.fy-ghost{color:var(--foreground);background:var(--card);box-shadow:inset 0 0 0 1.5px var(--fy-line)}
.fy-ghost:hover{background:var(--fy-soft)}
.fy-hero{color:#f1f8f3;background:linear-gradient(135deg,var(--fy-800) 0%,var(--fy-950) 100%);box-shadow:0 14px 30px -16px color-mix(in srgb,var(--fy-950) 70%,transparent)}
.fy-hero::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(90% 80% at 100% 100%,color-mix(in srgb,var(--fy-400) 28%,transparent),transparent 60%)}
.fy-swirl{position:relative;isolation:isolate;overflow:hidden;color:#eef6f1;background:var(--fy-deep)}
.fy-swirl::before{content:"";position:absolute;inset:-40%;z-index:-1;background:
  repeating-radial-gradient(circle at 78% 70%,transparent 0 14px,var(--fy-swirl) 15px 16px),
  radial-gradient(70% 60% at 85% 85%,var(--fy-700),transparent 70%),
  radial-gradient(60% 50% at 10% 0%,var(--fy-950),transparent 70%)}
.fy-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2.4px,transparent 2.4px 8px);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fy-hatch) 35%,transparent)}
.fy-sw-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2px,transparent 2px 5px);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-hatch) 40%,transparent)}
.fy-stem::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:10px;transform:translateX(-50%);background:var(--fy-hatch)}
.fy-grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"s1 s2" "s3 s4" "an an" "re re" "pr pr" "tm tm" "pg pg" "tr tr"}
.fy-side{display:contents}
@media (min-width:768px){.fy-grid{gap:16px;grid-template-areas:"s1 s2" "s3 s4" "an an" "re pr" "tm tm" "pg tr"}}
@media (min-width:1280px){
  .fy-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:
    "s1 s1 s1 s2 s2 s2 s3 s3 s3 s4 s4 s4" "an an an an an an re re re sd sd sd" "tm tm tm tm tm pg pg pg pg sd sd sd"}
  .fy-grid{flex:1}
  .fy-side{display:flex;flex-direction:column;gap:16px;grid-area:sd;min-width:0}
  .fy-side>.fy-grow{flex:1}
}
@media (prefers-reduced-motion:reduce){.fy-root *,.fy-root *::before,.fy-root *::after{transition-duration:.01ms!important;animation:none!important}}
`;

/* ---------------------------------------------------------------- variants */
export const viewV: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
  exit: { opacity: 0, y: 14, transition: { duration: 0.22, ease: E_IN } },
};
export const cardV: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: E_OUT } },
};
export const rowV: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { duration: 0.55, ease: E_OUT, delay: 0.55 + i * 0.045 } }),
};

/* ---------------------------------------------------------------- helpers */
export const hms = (s: number) => [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
export const ms = (s: number) => [s / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");

/* ---------------------------------------------------------------- count-up */
export function useCountUp(to: number, { duration = 1.4, delay = 0.4 }: { duration?: number; delay?: number } = {}) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    first.current = false;
    return () => c.stop();
  }, [to, reduce, duration, delay]);
  return v;
}

export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const v = useCountUp(value);
  return (
    <>
      {Math.round(v)}
      {suffix}
    </>
  );
}

/* ---------------------------------------------------------------- card */
export function Card({ children, className = "", area, label, lift, as = "section" }: { children: ReactNode; className?: string; area?: string; label?: string; lift?: boolean; as?: "section" | "article" }) {
  const Comp = as === "article" ? motion.article : motion.section;
  return (
    <Comp
      variants={cardV}
      aria-label={label}
      whileHover={lift ? { y: -4, transition: { duration: 0.45, ease: E_OUT } } : undefined}
      style={area ? { gridArea: area } : undefined}
      className={`relative min-w-0 rounded-[20px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5 ${className}`}
    >
      {children}
    </Comp>
  );
}

/* ---------------------------------------------------------------- stat card */
export function StatCard({ title, value, note, trend, hero, area, onOpen }: { title: string; value: number; note: string; trend?: number; hero?: boolean; area: string; onOpen: () => void }) {
  return (
    <Card as="article" area={area} lift className={`flex min-h-[150px] flex-col xl:min-h-[164px] ${hero ? "fy-hero" : ""}`}>
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="text-[14.5px] font-medium tracking-[-0.015em] sm:text-[16.5px]">{title}</h2>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${title}`}
          className={`fy-focus grid h-[30px] w-[30px] flex-none place-items-center rounded-full transition-[transform,background-color,color] duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)] hover:rotate-45 sm:h-[38px] sm:w-[38px] ${
            hero ? "bg-[#f1f8f3] text-[var(--fy-950)] hover:bg-[var(--fy-400)]" : "shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-foreground hover:text-card"
          }`}
        >
          <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
      <p className="mb-2 mt-auto pt-3 text-[40px] font-semibold leading-none tracking-[-0.04em] sm:text-[48px]">
        <CountUp value={value} />
      </p>
      <p className={`flex items-center gap-2 text-[11.5px] sm:text-[13px] ${hero ? "text-[#b9e6cb]" : trend === undefined ? "text-[var(--fy-text)]" : "text-muted-foreground"}`}>
        {trend !== undefined ? (
          <span className="inline-flex items-center gap-px rounded-[5px] px-1 text-[10.5px] leading-4 shadow-[inset_0_0_0_1px_currentColor]">
            {trend}
            <ChevronUp className="h-2.5 w-2.5" strokeWidth={2.6} />
          </span>
        ) : null}
        {note}
      </p>
    </Card>
  );
}

/* ---------------------------------------------------------------- weekly bars + sliding tooltip */
export type Bar = { d: string; full: string; v: number; kind: "plan" | "mid" | "light" | "dark" };

export function BarsCard({ title, bars, initial = 2 }: { title: string; bars: Bar[]; initial?: number }) {
  const cardRef = useRef<HTMLElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [sel, setSel] = useState(initial);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current;
      const b = barRefs.current[sel];
      const t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      setPos({ x: br.left + br.width / 2 - cr.left - t.offsetWidth / 2, y: br.top - cr.top - t.offsetHeight - 12 });
    };
    place();
    const c = cardRef.current;
    if (!c) return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready]);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 950);
    return () => window.clearTimeout(t);
  }, []);

  const b = bars[sel];
  return (
    <motion.section
      ref={(el: HTMLElement | null) => {
        cardRef.current = el;
      }}
      variants={cardV}
      style={{ gridArea: "an" }}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[20px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5"
    >
      <h2 id={`${id}-h`} className="text-[18px] font-medium tracking-[-0.02em]">{title}</h2>
      <ol className="mt-5 grid min-h-[170px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[150px]">
        {bars.map((bar, i) => (
          <li key={bar.full} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
            <button
              ref={(el) => {
                barRefs.current[i] = el;
              }}
              type="button"
              aria-label={`${bar.full}, ${bar.kind === "plan" ? "planned" : "complete"} ${bar.v}%`}
              aria-pressed={sel === i}
              onPointerEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onClick={() => setSel(i)}
              style={{ height: `${bar.v}%` }}
              className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full [-webkit-tap-highlight-color:transparent]"
            >
              <motion.span
                initial={{ y: "101%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: E_P4, delay: 0.55 + i * 0.07 }}
                className={`absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110 ${
                  bar.kind === "plan" ? "fy-hatch" : bar.kind === "mid" ? "bg-[var(--fy-700)]" : bar.kind === "light" ? "bg-[var(--fy-400)]" : "bg-[var(--fy-strong)]"
                }`}
              />
            </button>
            <span aria-hidden="true" className={`text-center text-sm ${sel === i ? "font-semibold text-foreground" : "text-[var(--fy-faint)]"}`}>
              {bar.d}
            </span>
          </li>
        ))}
      </ol>
      <motion.div
        ref={tipRef}
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ x: pos.x, y: pos.y, opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
        transition={{ x: { duration: 0.45, ease: E_OUT }, y: { duration: 0.45, ease: E_OUT }, opacity: { duration: 0.3 }, scale: { type: "spring", bounce: 0, duration: 0.45 } }}
        className="fy-stem pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-[7px] bg-card px-2 py-[3px] text-[11px] font-semibold shadow-[0_0_0_1px_var(--border),0_6px_16px_-8px_rgb(19_26_21/0.35)]"
      >
        {b.kind === "plan" ? "Plan " : ""}
        {b.v}%
      </motion.div>
    </motion.section>
  );
}

/* ---------------------------------------------------------------- rolling digit (timer) */
export function Digit({ d }: { d: number }) {
  return (
    <span className="inline-block h-[1.15em] overflow-hidden leading-[1.15]">
      <motion.span className="grid" initial={{ y: "0%" }} animate={{ y: `${-d * 10}%` }} transition={{ duration: 0.55, ease: E_OUT }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.15em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/* ---------------------------------------------------------------- semicircle gauge */
export type GaugeStats = { total: number; ended: number; running: number; pending: number };

export function Gauge({ stats, caption }: { stats: GaugeStats; caption: string }) {
  const raw = useId();
  const pid = `fy-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const share = (k: "ended" | "running" | "pending") => (stats.total ? (stats[k] / stats.total) * 100 : 0);
  const pct = useCountUp(Math.round(share("ended")), { duration: 1.3, delay: 0.5 });
  let at = 0;
  const segs = (["ended", "running", "pending"] as const).map((k) => {
    const len = share(k);
    const s = { k, len, off: -at };
    at += len;
    return s;
  });
  const stroke = { ended: "var(--fy-700)", running: "var(--fy-strong)", pending: `url(#${pid})` };
  const D = "M32 120a98 98 0 0 1 196 0";
  return (
    <div className="relative mx-auto mt-3 grid w-full max-w-[290px] flex-1 place-items-end">
      <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" style={{ fill: "var(--card)" }} />
            <path d="M-2 2l4-4M0 8l8-8M6 10l4-4" style={{ stroke: "var(--fy-hatch)", strokeWidth: 2 }} />
          </pattern>
        </defs>
        <path d={D} pathLength={100} fill="none" strokeWidth={44} strokeLinecap="round" style={{ stroke: "var(--muted)" }} />
        {[...segs].reverse().map((s, i) => (
          <motion.path
            key={s.k}
            d={D}
            pathLength={100}
            fill="none"
            strokeWidth={44}
            strokeLinecap="round"
            style={{ stroke: stroke[s.k] }}
            initial={{ strokeDasharray: "0 100", strokeDashoffset: 0, opacity: 0 }}
            animate={{ strokeDasharray: `${s.len} 100`, strokeDashoffset: s.off, opacity: s.len < 0.5 ? 0 : 1 }}
            transition={{ duration: 1.3, ease: E_INOUT, delay: 0.45 + (2 - i) * 0.08 }}
          />
        ))}
      </svg>
      <p className="absolute inset-x-0 bottom-0 grid justify-items-center">
        <span className="text-[44px] font-semibold leading-none tracking-[-0.05em] xl:text-[48px]">{Math.round(pct)}%</span>
        <span className="mt-1 text-[13px] text-muted-foreground">{caption}</span>
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- segmented control */
export function Seg<T extends string>({ options, value, onChange, label, id }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; id: string }) {
  return (
    <div role="group" aria-label={label} className="relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-card p-[5px] shadow-[var(--fy-shadow)]">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`fy-focus-in relative h-10 flex-none whitespace-nowrap rounded-full px-[18px] text-sm font-medium transition-colors duration-200 ${on ? "text-[#f2f8f4]" : "text-muted-foreground hover:text-foreground"}`}
          >
            {on ? <motion.span layoutId={`${id}-pill`} className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- switch */
export function Switch({ on, label, desc, onToggle }: { on: boolean; label: string; desc: string; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0">
        <p id={`${id}-t`} className="text-[15px] font-semibold">{label}</p>
        <p id={`${id}-d`} className="mt-0.5 text-[13.5px] text-muted-foreground">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        onClick={onToggle}
        className={`fy-focus relative h-8 w-[52px] flex-none rounded-full transition-[background-color,box-shadow] duration-300 ${on ? "bg-[var(--fy-700)]" : "bg-[var(--border)] shadow-[inset_0_0_0_1.5px_var(--fy-hatch)]"}`}
      >
        <motion.span
          aria-hidden="true"
          className="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)]"
          initial={false}
          animate={{ x: on ? 20 : 0 }}
          transition={{ duration: 0.35, ease: E_OUT }}
        />
      </button>
    </li>
  );
}
