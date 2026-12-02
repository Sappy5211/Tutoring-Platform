import { LoaderCircle, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type {
  ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, PropsWithChildren, ReactNode,
} from "react";

/* VIDYA primitive kit. Notion-influenced: quiet 1px borders, one accent colour,
   shadows only on floating layers, hover-revealed affordances.
   Every primitive here is keyboard-operable and honours reduced motion. */

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";
const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/* ── Button ─────────────────────────────────────────────────────────── */
type Variant = "primary" | "secondary" | "ghost" | "danger";
const BTN: Record<Variant, string> = {
  primary: "bg-[var(--primary)] text-[var(--on-primary)] border-transparent hover:bg-[var(--primary-strong)]",
  secondary: "bg-[var(--surface)] text-[var(--ink)] border-[var(--line-strong)] hover:bg-[var(--surface-soft)]",
  ghost: "bg-transparent text-[var(--muted)] border-transparent hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]",
  danger: "bg-transparent text-[var(--needswork-ink)] border-[var(--danger)] hover:bg-[var(--danger-soft)]",
};

export function Button({
  className, variant = "primary", loading, size = "md", children, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant; loading?: boolean; size?: "sm" | "md";
}) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-[10px] border font-semibold",
        "transition-[color,background-color,border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease)] active:scale-[.96] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer",
        FOCUS,
        "disabled:opacity-50 disabled:cursor-not-allowed",
        size === "sm" ? "h-8 px-3 text-[13px] pointer-coarse:min-h-11" : "h-10 px-4 text-sm pointer-coarse:min-h-11",
        BTN[variant], className,
      )}
    >
      {loading && <LoaderCircle size={15} aria-hidden className="animate-spin motion-reduce:animate-none" />}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, ...rest }:
ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      {...rest}
      aria-label={label}
      className={cx(
        "grid place-items-center size-9 pointer-coarse:size-11 rounded-[10px] border border-transparent text-[var(--muted)]",
        "hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none",
        FOCUS, "cursor-pointer",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ── Surfaces ───────────────────────────────────────────────────────── */
export function Card({ className, children, ...rest }: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <section {...rest} className={cx(
      "rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5", className,
    )}>{children}</section>
  );
}

/** A row that reveals its actions on hover or keyboard focus, never at rest. */
export function HoverRow({ className, children, ...rest }: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div {...rest} className={cx(
      "group flex items-center gap-3 rounded-[10px] px-3 py-2",
      "hover:bg-[var(--surface-soft)] focus-within:bg-[var(--surface-soft)]",
      "transition-colors motion-reduce:transition-none", className,
    )}>{children}</div>
  );
}
export const revealOnHover =
  "opacity-0 [@media(hover:none)]:opacity-60 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity duration-[var(--dur-fast)] motion-reduce:transition-none";

/* ── Mastery ────────────────────────────────────────────────────────── */
export type Band = "secure" | "developing" | "needswork" | "locked";
export const bandFor = (pct: number, unlocked = true): Band =>
  !unlocked ? "locked" : pct >= 70 ? "secure" : pct >= 45 ? "developing" : "needswork";
export const BAND_LABEL: Record<Band, string> = {
  secure: "Secure", developing: "Developing", needswork: "Needs work", locked: "Locked",
};
const BAND_BG: Record<Band, string> = {
  secure: "bg-[var(--secure)]", developing: "bg-[var(--developing)]",
  needswork: "bg-[var(--needswork)]", locked: "bg-[var(--locked)]",
};
const BAND_CHIP: Record<Band, string> = {
  secure: "bg-[var(--secure-soft)] text-[var(--secure-ink)]",
  developing: "bg-[var(--developing-soft)] text-[var(--developing-ink)]",
  needswork: "bg-[var(--needswork-soft)] text-[var(--needswork-ink)]",
  locked: "bg-[var(--surface-strong)] text-[var(--locked-ink)]",
};

/** Semantic tones are kept alongside the mastery bands on purpose: a booking
 *  status or a review-queue warning is not a mastery band, and collapsing the
 *  two would force call sites to misuse `band` to get a colour. */
const TONE_CHIP: Record<string, string> = {
  neutral: "bg-[var(--surface-strong)] text-[var(--muted)]",
  primary: "bg-[var(--primary-soft)] text-[var(--primary-strong)]",
  success: "bg-[var(--secure-soft)] text-[var(--secure-ink)]",
  warning: "bg-[var(--developing-soft)] text-[var(--developing-ink)]",
  danger: "bg-[var(--danger-soft)] text-[var(--needswork-ink)]",
};

export function Chip({ children, band, tone = "neutral" }: {
  children: ReactNode; band?: Band;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
}) {
  return (
    <span className={cx(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
      band ? BAND_CHIP[band] : TONE_CHIP[tone] ?? TONE_CHIP.neutral,
    )}>{children}</span>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
      aria-label={label ?? `${pct}% mastery`}
      className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-strong)]">
      <span className={cx("block h-full rounded-full transition-[width] duration-[var(--dur-slow)] motion-reduce:transition-none", BAND_BG[bandFor(pct)])}
        style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressRing({ value, size = 72, label }: { value: number; size?: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const r = 42; const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}
      role="img" aria-label={label ?? `${pct}% mastery`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className="stroke-[var(--surface-strong)]" />
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
          className={cx("transition-[stroke-dashoffset] duration-[var(--dur-slow)] motion-reduce:transition-none",
            bandFor(pct) === "secure" ? "stroke-[var(--secure)]"
              : bandFor(pct) === "developing" ? "stroke-[var(--developing)]" : "stroke-[var(--needswork)]")} />
      </svg>
      <strong className="absolute text-base font-bold tabular-nums">{pct}%</strong>
    </div>
  );
}

/* ── Forms ──────────────────────────────────────────────────────────── */
export function Field({ label, hint, error, children }: {
  label: string; hint?: string; error?: string; children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-[var(--ink)]">{label}</label>
      {children(id)}
      {error
        ? <p role="alert" className="text-xs font-medium text-[var(--needswork-ink)]">{error}</p>
        : hint && <p className="text-xs text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...rest} className={cx(
      "h-10 pointer-coarse:h-11 w-full rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3",
      "text-sm text-[var(--ink)] placeholder:text-[var(--faint)]",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]",
      className,
    )} />
  );
}

/* ── Feedback ───────────────────────────────────────────────────────── */
export function EmptyState({ icon, title, body, action }: {
  icon?: ReactNode; title: string; body: string; action?: ReactNode;
}) {
  return (
    <div className="grid justify-items-center gap-2 px-6 py-14 text-center">
      {icon && <span className="text-[var(--faint)]">{icon}</span>}
      <h3 className="font-display text-lg font-bold text-[var(--ink)]">{title}</h3>
      <p className="max-w-[36ch] text-sm text-[var(--muted)]">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cx(
    "m-skel block rounded-[8px]", className,
  )} />;
}

/** Toast: announces politely, auto-dismisses, and is dismissible by keyboard. */
export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onClose, 3200);
    return () => window.clearTimeout(t);
  }, [onClose, message]);
  return (
    <div role="status" aria-live="polite"
      className="fixed bottom-24 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-3 rounded-[12px] bg-[var(--ink)] px-4 py-2.5 text-[13px] font-medium text-[var(--bg)] shadow-[var(--shadow)] sm:bottom-8">
      {message}
      <button onClick={onClose} aria-label="Dismiss" className="opacity-60 hover:opacity-100 cursor-pointer">
        <X size={14} />
      </button>
    </div>
  );
}

/** Menu with outside-click and Escape close, and a focus ring on every item. */
export function Menu({ trigger, label, children, align = "start" }: {
  trigger: (open: boolean) => ReactNode; label: string; children: ReactNode; align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
        aria-label={label} className="cursor-pointer">{trigger(open)}</button>
      {open && (
        <div role="menu" onClick={() => setOpen(false)} className={cx(
          "absolute top-[calc(100%+6px)] z-50 grid min-w-[200px] gap-0.5 rounded-[14px]",
          "border border-[var(--line)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow)]",
          align === "end" ? "right-0" : "left-0",
        )}>{children}</div>
      )}
    </div>
  );
}

export function MenuItem({ children, danger, shortcut, ...rest }:
ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean; shortcut?: string }) {
  return (
    <button {...rest} role="menuitem" className={cx(
      "flex w-full items-center justify-between gap-3 rounded-[8px] px-2.5 py-2 pointer-coarse:min-h-11 text-left text-[13px]",
      "hover:bg-[var(--surface-soft)] focus-visible:bg-[var(--surface-soft)] focus-visible:outline-none cursor-pointer",
      danger ? "text-[var(--needswork-ink)]" : "text-[var(--ink)]",
    )}>
      <span className="flex items-center gap-2.5">{children}</span>
      {shortcut && <kbd className="rounded border border-[var(--line)] px-1 text-xs text-[var(--muted)]">{shortcut}</kbd>}
    </button>
  );
}

/* ── Sliding pill (motion #8) ───────────────────────────────────────────
   One pill moves between segments (200ms) instead of swapping styles. The last
   position is remembered per id, so a control that remounts on route change
   (Learn tabs) still slides from where it was. Put data-pill-item={key} on each item. */
const lastPill = new Map<string, { x: number; w: number }>();
export function useSlidingPill<E extends HTMLElement>(id: string, active: string) {
  const ref = useRef<E | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number; animate: boolean } | null>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let raf = 0;
    const measure = (animate: boolean) => {
      const el = Array.from(root.querySelectorAll<HTMLElement>("[data-pill-item]")).find((n) => n.dataset.pillItem === active);
      if (!el) return;
      const to = { x: el.offsetLeft, w: el.offsetWidth };
      const from = animate ? lastPill.get(id) : undefined;
      lastPill.set(id, to);
      if (from && (from.x !== to.x || from.w !== to.w)) {
        setPill({ ...from, animate: false });
        raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setPill({ ...to, animate: true })); });
      } else setPill({ ...to, animate: false });
    };
    measure(true);
    let first = true; // the observer fires once on observe(); only later size changes re-measure
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (first) { first = false; return; } measure(false); });
    ro?.observe(root);
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); };
  }, [id, active]);
  const pillEl = pill ? (
    <span aria-hidden className={cx("m-seg__pill", pill.animate && "is-animating")}
      style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />
  ) : null;
  return { ref, pillEl, ready: pill !== null };
}

/** Segmented control (buttons) with a sliding pill. */
export function Seg<T extends string>({ items, value, onChange, label, id }: {
  items: ReadonlyArray<{ key: T; label: ReactNode }>; value: T; onChange: (key: T) => void; label: string; id?: string;
}) {
  const auto = useId();
  const { ref, pillEl, ready } = useSlidingPill<HTMLDivElement>(id ?? auto, value);
  return (
    <div ref={ref} role="group" aria-label={label}
      className="m-seg inline-flex w-fit gap-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-1">
      {pillEl}
      {items.map((item) => {
        const on = item.key === value;
        return (
          <button key={item.key} type="button" data-pill-item={item.key} aria-pressed={on} onClick={() => onChange(item.key)}
            className={cx(
              "relative inline-flex min-h-11 cursor-pointer items-center whitespace-nowrap rounded-[9px] px-4 text-[14px] font-semibold transition-colors motion-reduce:transition-none",
              FOCUS, on ? "text-[var(--ink)]" : "text-[var(--muted)] hover:text-[var(--ink)]",
              on && !ready && "bg-[var(--surface)] shadow-[0_0_0_1px_var(--line)]",
            )}>{item.label}</button>
        );
      })}
    </div>
  );
}
