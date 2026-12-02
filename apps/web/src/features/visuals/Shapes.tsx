import type { Visual } from "@vidya/contracts";
import katex from "katex";
import { describeVisual, fmt, niceAxis } from "./describe";

type Of<K extends Visual["kind"]> = Extract<Visual, { kind: K }>;
const Frame = ({ visual, vb, children, className = "", maxWidth }: { visual: Visual; vb: string; children: React.ReactNode; className?: string; maxWidth?: number }) => (
  <div className={`vz ${className}`} style={maxWidth ? { maxWidth } : undefined}><svg viewBox={vb} className="vz-svg" role="img" aria-label={describeVisual(visual)} focusable="false">{children}</svg></div>
);

/** Split a long category label over two lines at the nearest space. */
function twoLines(label: string): string[] {
  if (label.length <= 9 || !label.includes(" ")) return [label];
  const mid = label.length / 2;
  const at = [...label].map((c, i) => (c === " " ? i : -1)).filter((i) => i >= 0).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]!;
  return [label.slice(0, at), label.slice(at + 1)];
}

/** Values are hidden by default so a "read the chart" question is not answered by the chart itself; lessons pass showValues. */
export function BarChart({ visual, showValues = false }: { visual: Of<"bar_chart">; showValues?: boolean }) {
  const n = Math.max(1, visual.categories.length);
  const { top, step } = niceAxis(Math.max(0, ...visual.values));
  const L = 52, R = 12, T = 22, B = 52, W = 600, H = 300;
  const iw = W - L - R, ih = H - T - B, slot = iw / n, bw = Math.min(56, slot * 0.6);
  const y = (v: number) => T + ih - (v / top) * ih;
  const gridlines = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  return (
    <Frame visual={visual} vb={`0 0 ${W} ${H}`} className="vz-chart">
      {gridlines.map((g) => (
        <g key={g}>
          <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} className={g === 0 ? "vz-stroke vz-axis" : "vz-grid"} />
          <text x={L - 8} y={y(g) + 4} textAnchor="end" className="vz-text">{fmt(g)}</text>
        </g>
      ))}
      {visual.categories.map((c, i) => {
        const v = visual.values[i] ?? 0, cx = L + slot * i + slot / 2;
        return (
          <g key={`${c}-${i}`}>
            <rect x={cx - bw / 2} y={y(v)} width={bw} height={Math.max(0, y(0) - y(v))} rx={3} className="vz-bar" />
            {showValues && <text x={cx} y={y(v) - 6} textAnchor="middle" className="vz-text vz-text--strong">{fmt(v)}</text>}
            {twoLines(c).map((line, li) => <text key={li} x={cx} y={H - B + 20 + li * 16} textAnchor="middle" className="vz-text">{line}</text>)}
          </g>
        );
      })}
      {visual.yLabel && <text x={L} y={12} className="vz-text vz-text--muted">{visual.yLabel}</text>}
      {visual.scaleNote && <text x={W - R} y={12} textAnchor="end" className="vz-text vz-text--muted">{visual.scaleNote}</text>}
    </Frame>
  );
}

export function FractionBar({ visual }: { visual: Of<"fraction_bar"> }) {
  const parts = Math.max(1, Math.min(48, Math.round(visual.parts))), W = 600, x0 = 4, w = (W - x0 * 2) / parts;
  return (
    <Frame visual={visual} vb={`0 0 ${W} ${visual.label ? 84 : 56}`} className="vz-fraction" maxWidth={520}>
      {Array.from({ length: parts }, (_, i) => <rect key={i} x={x0 + i * w} y={4} width={w} height={44} className={i < visual.shaded ? "vz-cell vz-cell--on" : "vz-cell"} />)}
      {visual.label && <text x={W / 2} y={74} textAnchor="middle" className="vz-text vz-text--strong">{visual.label}</text>}
    </Frame>
  );
}

function gridGeometry(cols: number, rows: number) {
  const size = Math.min(44, 520 / Math.max(1, cols), 300 / Math.max(1, rows));
  const w = cols * size, h = rows * size, vbW = Math.max(w + 16, 260), x0 = (vbW - w) / 2;
  return { size, w, h, x0, vbW };
}

export function AreaGrid({ visual }: { visual: Of<"area_grid"> }) {
  const { size, w, h, x0, vbW } = gridGeometry(visual.cols, visual.rows);
  const on = new Set(visual.cells.map(([c, r]) => `${c},${r}`));
  return (
    <Frame visual={visual} vb={`0 0 ${vbW} ${h + (visual.unit ? 40 : 16)}`} className="vz-grid-fig" maxWidth={vbW * 1.6}>
      {Array.from({ length: visual.rows }, (_, r) => Array.from({ length: visual.cols }, (_, c) => (
        <rect key={`${c}-${r}`} x={x0 + c * size} y={8 + r * size} width={size} height={size} className={on.has(`${c},${r}`) ? "vz-cell vz-cell--on" : "vz-cell"} />
      )))}
      {visual.unit && <text x={vbW / 2} y={h + 32} textAnchor="middle" className="vz-text vz-text--muted">Each square = 1 {visual.unit}</text>}
      <rect x={x0} y={8} width={w} height={h} className="vz-outline" />
    </Frame>
  );
}

export function SymmetryGrid({ visual }: { visual: Of<"symmetry_grid"> }) {
  const { size, w, h, x0, vbW } = gridGeometry(visual.cols, visual.rows);
  const on = new Set(visual.cells.map(([c, r]) => `${c},${r}`));
  const y0 = 8;
  const axis = visual.axis === "vertical" ? [x0 + w / 2, y0 - 6, x0 + w / 2, y0 + h + 6]
    : visual.axis === "horizontal" ? [x0 - 6, y0 + h / 2, x0 + w + 6, y0 + h / 2]
    : [x0 - 4, y0 - 4, x0 + w + 4, y0 + h + 4];
  return (
    <Frame visual={visual} vb={`0 0 ${vbW} ${h + 20}`} className="vz-grid-fig" maxWidth={vbW * 1.6}>
      {Array.from({ length: visual.rows }, (_, r) => Array.from({ length: visual.cols }, (_, c) => (
        <rect key={`${c}-${r}`} x={x0 + c * size} y={y0 + r * size} width={size} height={size} className={on.has(`${c},${r}`) ? "vz-cell vz-cell--on" : "vz-cell"} />
      )))}
      <line x1={axis[0]} y1={axis[1]} x2={axis[2]} y2={axis[3]} className="vz-axis-dash" />
    </Frame>
  );
}

export function Angle({ visual }: { visual: Of<"angle"> }) {
  const deg = Math.max(1, Math.min(359, visual.degrees)), rad = (deg * Math.PI) / 180;
  const ox = 130, oy = 165, len = 150, r = 40;
  const pt = (a: number, d: number) => [ox + d * Math.cos(a), oy - d * Math.sin(a)] as const;
  const [ex, ey] = pt(rad, len), [ax, ay] = pt(rad, r), [mx, my] = pt(rad / 2, r + 20);
  const right = Math.abs(deg - 90) < 0.5;
  return (
    <Frame visual={visual} vb={`${Math.min(ox, ex) - 24} ${Math.min(oy - r - 24, ey - 24)} ${Math.max(ox + len, ex) - Math.min(ox, ex) + 48} ${Math.max(oy, ey) - Math.min(oy - r - 24, ey - 24) + 24}`} className="vz-angle" maxWidth={340}>
      <line x1={ox} y1={oy} x2={ox + len} y2={oy} className="vz-stroke vz-ray" />
      <line x1={ox} y1={oy} x2={ex} y2={ey} className="vz-stroke vz-ray" />
      {right
        ? <path d={`M ${ox + 18} ${oy} L ${ox + 18} ${oy - 18} L ${ox} ${oy - 18}`} className="vz-arc" />
        : <path d={`M ${ox + r} ${oy} A ${r} ${r} 0 ${deg > 180 ? 1 : 0} 0 ${ax} ${ay}`} className="vz-arc" />}
      <circle cx={ox} cy={oy} r={3.5} className="vz-dot" />
      {visual.label && <text x={mx} y={my + 4} textAnchor="middle" className="vz-text vz-text--strong">{visual.label}</text>}
    </Frame>
  );
}

/** Table cells may hold $...$ LaTeX; render those parts through KaTeX, leave the rest as text. */
function Cell({ text }: { text: string }) {
  if (!text.includes("$")) return <>{text}</>;
  return <>{text.split(/(\$[^$]+\$)/g).map((part, i) => part.length > 2 && part.startsWith("$") && part.endsWith("$")
    ? <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(part.slice(1, -1), { throwOnError: false }) }} />
    : <span key={i}>{part}</span>)}</>;
}

export function TableVisual({ visual }: { visual: Of<"table"> }) {
  return (
    <div className="vz vz-table" tabIndex={0} role="region" aria-label={describeVisual(visual)}>
      <table>
        <thead><tr>{visual.headers.map((h, i) => <th key={i} scope="col"><Cell text={h} /></th>)}</tr></thead>
        <tbody>{visual.rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => (ci === 0 ? <th key={ci} scope="row"><Cell text={cell} /></th> : <td key={ci}><Cell text={cell} /></td>))}</tr>)}</tbody>
      </table>
    </div>
  );
}
