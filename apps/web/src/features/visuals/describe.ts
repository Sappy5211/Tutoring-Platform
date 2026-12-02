import type { Visual } from "@vidya/contracts";

/** Trim float noise (0.30000000000000004 -> 0.3) so labels and alt text read cleanly. */
export function fmt(n: number): string {
  return String(Math.round(n * 1e6) / 1e6);
}

/** True when a step is not a short decimal (1/6, 1/3 ...): such lines are labelled with fractions. */
export const isFractionStep = (step: number) => Math.abs(Math.round(step * 1000) / 1000 - step) > 1e-9;

/** Label a value on a line: a short decimal, or p/q (q up to 12) when the step is a fraction like 1/6. */
export function fmtOnLine(n: number, step: number): string {
  if (isFractionStep(step)) {
    for (let q = 1; q <= 12; q++) {
      const p = Math.round(n * q);
      if (Math.abs(n - p / q) < 1e-6) return q === 1 ? String(p) : `${p}/${q}`;
    }
  }
  return String(Math.round(n * 1000) / 1000);
}

/** Plain-language text alternative for every Visual kind (role="img" aria-label, and a copy for tests). */
export function describeVisual(v: Visual): string {
  switch (v.kind) {
    case "number_line": {
      const marks = v.marks?.length ? ` Marked: ${v.marks.map((m) => (m.label ? `${m.label} at ${fmtOnLine(m.at, v.step)}` : fmtOnLine(m.at, v.step))).join(", ")}.` : "";
      const hl = v.highlight ? ` Highlighted from ${fmtOnLine(v.highlight[0], v.step)} to ${fmtOnLine(v.highlight[1], v.step)}.` : "";
      return `Number line from ${fmtOnLine(v.min, v.step)} to ${fmtOnLine(v.max, v.step)} in steps of ${fmtOnLine(v.step, v.step)}.${marks}${hl}`;
    }
    case "bar_chart": {
      const pairs = v.categories.map((c, i) => `${c} ${fmt(v.values[i] ?? 0)}`).join(", ");
      return `Bar chart: ${v.title}. ${pairs}.${v.yLabel ? ` Vertical axis: ${v.yLabel}.` : ""}${v.scaleNote ? ` ${v.scaleNote}` : ""}`;
    }
    case "fraction_bar":
      return `Fraction bar split into ${v.parts} equal parts with ${v.shaded} shaded${v.label ? `, ${v.label}` : ""}.`;
    case "area_grid":
      return `Grid of ${v.cols} by ${v.rows} squares with ${v.cells.length} shaded${v.unit ? `. Each square is 1 ${v.unit}` : ""}.`;
    case "angle":
      return `An angle of ${fmt(v.degrees)} degrees${v.label ? `, labelled ${v.label}` : ""}.`;
    case "symmetry_grid":
      return `Grid of ${v.cols} by ${v.rows} squares with ${v.cells.length} shaded and a dashed ${v.axis} line of symmetry.`;
    case "table":
      return `Table with columns ${v.headers.join(", ")} and ${v.rows.length} rows.`;
  }
}

/** Evenly spaced tick values for a number line, guarding against bad input (step <= 0, huge counts). */
export function lineTicks(min: number, max: number, step: number): number[] {
  const s = step > 0 ? step : 1;
  const count = Math.min(200, Math.floor((max - min) / s + 1e-9));
  return Array.from({ length: count + 1 }, (_, i) => Math.round((min + i * s) * 1e9) / 1e9);
}

/** Snap a raw value onto the line: nearest step, clamped to [min, max]. */
export function snapToLine(raw: number, min: number, max: number, step: number): number {
  const s = step > 0 ? step : 1;
  const snapped = min + Math.round((raw - min) / s) * s;
  return Math.round(Math.min(max, Math.max(min, snapped)) * 1e9) / 1e9;
}

/** "Nice" top for a bar chart axis and its tick step, so gridlines land on round numbers. */
export function niceAxis(maxValue: number): { top: number; step: number } {
  const m = Math.max(1, maxValue);
  const rough = m / 5;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const f = rough / pow;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
  return { top: Math.ceil(m / step) * step, step };
}
