import { describe, expect, it } from "vitest";
import { fmtOnLine, describeVisual, lineTicks, niceAxis, snapToLine } from "./describe";

describe("visual helpers", () => {
  it("describes every kind in words", () => {
    expect(describeVisual({ kind: "number_line", min: 0, max: 10, step: 1, marks: [{ at: 3, label: "A" }] })).toMatch(/from 0 to 10.*A at 3/);
    expect(describeVisual({ kind: "bar_chart", title: "Pets", categories: ["Cat", "Dog"], values: [4, 7] })).toMatch(/Cat 4, Dog 7/);
    expect(describeVisual({ kind: "fraction_bar", parts: 4, shaded: 3 })).toMatch(/4 equal parts with 3 shaded/);
    expect(describeVisual({ kind: "area_grid", cols: 3, rows: 2, cells: [[0, 0]], unit: "cm²" })).toMatch(/3 by 2/);
    expect(describeVisual({ kind: "angle", degrees: 40 })).toMatch(/40 degrees/);
    expect(describeVisual({ kind: "symmetry_grid", cols: 4, rows: 4, cells: [], axis: "vertical" })).toMatch(/vertical/);
    expect(describeVisual({ kind: "table", headers: ["a", "b"], rows: [["1", "2"]] })).toMatch(/1 rows/);
  });
  it("builds ticks without float noise and survives a bad step", () => {
    expect(lineTicks(0, 1, 0.1)).toHaveLength(11);
    expect(lineTicks(0, 1, 0.1)[3]).toBe(0.3);
    expect(lineTicks(0, 3, 0)).toEqual([0, 1, 2, 3]);
  });
  it("labels fraction steps as fractions and decimals cleanly", () => {
    expect(lineTicks(0, 1, 1 / 6).map((t) => fmtOnLine(t, 1 / 6))).toEqual(["0", "1/6", "1/3", "1/2", "2/3", "5/6", "1"]);
    expect(fmtOnLine(0.375, 0.125)).toBe("0.375");
    expect(snapToLine(0.17, 0, 1, 1 / 6)).toBeCloseTo(1 / 6, 8);
  });
  it("snaps and clamps", () => {
    expect(snapToLine(3.4, 0, 10, 1)).toBe(3);
    expect(snapToLine(-5, 0, 10, 1)).toBe(0);
    expect(snapToLine(99, 0, 10, 2)).toBe(10);
    expect(snapToLine(0.34, 0, 1, 0.1)).toBe(0.3);
  });
  it("picks round axis ticks", () => {
    expect(niceAxis(47)).toEqual({ top: 50, step: 10 });
    expect(niceAxis(7)).toEqual({ top: 8, step: 2 });
  });
});
