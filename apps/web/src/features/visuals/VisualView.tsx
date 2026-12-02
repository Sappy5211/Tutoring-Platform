import type { Visual } from "@vidya/contracts";
import { NumberLine } from "./NumberLine";
import { Angle, AreaGrid, BarChart, FractionBar, SymmetryGrid, TableVisual } from "./Shapes";
import "./visuals.css";

/** Renders any content Visual. Used by lessons, practice questions and flashcards (D32: teaches, never decorates).
 *  `showValues` labels bar tops (lessons yes; a "read the chart" question no). */
export function VisualView({ visual, showValues }: { visual: Visual; showValues?: boolean }) {
  switch (visual.kind) {
    case "number_line": return <NumberLine visual={visual} />;
    case "bar_chart": return <BarChart visual={visual} showValues={showValues} />;
    case "fraction_bar": return <FractionBar visual={visual} />;
    case "area_grid": return <AreaGrid visual={visual} />;
    case "angle": return <Angle visual={visual} />;
    case "symmetry_grid": return <SymmetryGrid visual={visual} />;
    case "table": return <TableVisual visual={visual} />;
  }
}
