import type { Visual } from "@vidya/contracts";

/** Trim float noise (0.30000000000000004 -> 0.3) so labels and alt text read cleanly. */
export function fmt(n: number): string {
  return String(Math.round(n * 1e6) / 1e6);
}

/** Plain-language text alternative for every Visual kind (role="img" aria-label, and a copy for tests). */
export function describeVisual(v: Visual): string {
  switch (v.kind) {
    case "number_line": {
      const marks = v.marks?.length ? ` Marked: ${v.marks.map((m) => (m.label ? `${m.label} at ${fmt(m.at)}` : fmt(m.at))).join(", ")}.` : "";
      const hl = v.highlight ? ` Highlighted from ${fmt(v.highlight[0])} to ${fmt(v.highlight[1])}.` : "";
      return `Number line from ${fmt(v.min)} to ${fmt(v.max)} in steps of ${fmt(v.step)}.${marks}${hl}`;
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
  return Array.from({ length: count + 1 }, (_, i) => Math.round((min + i * s) * 1e6) / 1e6);
}

/** Snap a raw value onto the line: nearest step, clamped to [min, max]. */
export function snapToLine(raw: number, min: number, max: number, step: number): number {
  const s = step > 0 ? step : 1;
  const snapped = min + Math.round((raw - min) / s) * s;
  return Math.round(Math.min(max, Math.max(min, snapped)) * 1e6) / 1e6;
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
