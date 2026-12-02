import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { Visual } from "@vidya/contracts";
import { describeVisual, fmtOnLine, lineTicks, snapToLine } from "./describe";

export type NumberLineVisual = Extract<Visual, { kind: "number_line" }>;
const W = 600, PAD = 28, Y = 56;

/** Static number line, or (when `onChange` is given) one the student places a single point on:
 *  tap/drag anywhere on the line, or focus it and use arrow keys (one step), PageUp/Down (five), Home/End. */
export function NumberLine({ visual, value, onChange, disabled, state }: {
  visual: NumberLineVisual; value?: number | null; onChange?: (value: number) => void; disabled?: boolean; state?: "correct" | "wrong" | null;
}) {
  const { min, max, step } = visual;
  const range = max - min || 1;
  const x = (v: number) => PAD + ((v - min) / range) * (W - PAD * 2);
  const ticks = lineTicks(min, max, step);
  const labelEvery = Math.max(1, Math.ceil(34 / ((W - PAD * 2) / Math.max(1, ticks.length - 1))));
  const interactive = Boolean(onChange);
  const ref = useRef<HTMLDivElement>(null);
  const hasValue = typeof value === "number" && Number.isFinite(value);

  const fromPointer = (e: PointerEvent) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || !onChange || disabled) return;
    const px = ((e.clientX - box.left) / box.width) * W;
    onChange(snapToLine(min + ((px - PAD) / (W - PAD * 2)) * range, min, max, step));
  };
  const onKey = (e: KeyboardEvent) => {
    if (!onChange || disabled) return;
    const cur = hasValue ? (value as number) : null;
    const move = (to: number) => { e.preventDefault(); onChange(snapToLine(to, min, max, step)); };
    if (e.key === "ArrowRight" || e.key === "ArrowUp") move(cur === null ? min : cur + step);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") move(cur === null ? max : cur - step);
    else if (e.key === "PageUp") move((cur ?? min) + step * 5);
    else if (e.key === "PageDown") move((cur ?? max) - step * 5);
    else if (e.key === "Home") move(min);
    else if (e.key === "End") move(max);
  };

  const svg = (
    <svg viewBox={`0 0 ${W} 100`} className="vz-svg" aria-hidden={interactive ? true : undefined} role={interactive ? undefined : "img"} aria-label={interactive ? undefined : describeVisual(visual)} focusable="false">
      {visual.highlight && <rect x={x(visual.highlight[0])} y={Y - 5} width={Math.max(0, x(visual.highlight[1]) - x(visual.highlight[0]))} height={10} rx={5} className="vz-fill-soft" />}
      <line x1={PAD - 12} x2={W - PAD + 12} y1={Y} y2={Y} className="vz-stroke vz-axis" />
      {ticks.map((t, i) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={Y - 8} y2={Y + 8} className="vz-stroke" />
          {i % labelEvery === 0 && <text x={x(t)} y={Y + 28} textAnchor="middle" className="vz-text">{fmtOnLine(t, step)}</text>}
        </g>
      ))}
      {visual.marks?.map((m) => (
        <g key={`${m.at}-${m.label ?? ""}`}>
          <circle cx={x(m.at)} cy={Y} r={7} className="vz-dot" />
          {m.label && <text x={x(m.at)} y={Y - 16} textAnchor="middle" className="vz-text vz-text--strong">{m.label}</text>}
        </g>
      ))}
      {hasValue && (
        <g>
          <circle cx={x(value as number)} cy={Y} r={11} className={`vz-thumb${state ? ` vz-thumb--${state}` : ""}`} />
          <text x={x(value as number)} y={Y - 20} textAnchor="middle" className="vz-text vz-text--strong">{fmtOnLine(value as number, step)}</text>
        </g>
      )}
    </svg>
  );

  if (!interactive) return <div className="vz vz-line">{svg}</div>;
  return (
    <div className="vz vz-line vz-line--active">
      <div
        ref={ref}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Number line from ${fmtOnLine(min, step)} to ${fmtOnLine(max, step)}. Use arrow keys to place your point.`}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={hasValue ? (value as number) : undefined}
        aria-valuetext={hasValue ? `Point at ${fmtOnLine(value as number, step)}` : "No point placed yet"}
        aria-disabled={disabled || undefined}
        className="vz-line__hit"
        data-testid="number-line-input"
        onPointerDown={(e) => { if (disabled) return; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => { if (e.buttons === 1) fromPointer(e); }}
        onKeyDown={onKey}
      >
        {svg}
      </div>
      <p className="vz-caption" aria-live="polite">{hasValue ? <>Your point: <strong>{fmtOnLine(value as number, step)}</strong></> : "Tap the line to place your point."}</p>
    </div>
  );
}
