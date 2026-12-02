import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import "katex/dist/katex.min.css";
import "./styles.css";
import type { ContentQuestion, Visual } from "@vidya/contracts";
import { PracticePage } from "./features/practice/PracticePage";
import { fromContent } from "./features/practice/content";
import { VisualView } from "./features/visuals";

const h: [string, string] = ["Look at the scale.", "Count the steps."];
const w = [{ reason: "Read the value from the chart.", latex: "x=7" }, { reason: "State it.", latex: "7" }];
const base = { topicId: "c6-ch1-t1", hints: h, workedSolution: w, difficulty: 1 as const };
const qs: ContentQuestion[] = [
  { ...base, id: "a", type: "number_line_point", prompt: "Place a point at 7 on the number line.", line: { kind: "number_line", min: 0, max: 10, step: 1 }, answer: 7, tolerance: 0 },
  { ...base, id: "b", type: "numeric", prompt: "How many more pupils chose Cricket than Chess?", visual: { kind: "bar_chart", title: "Favourite game", categories: ["Cricket", "Kabaddi", "Chess", "Football"], values: [24, 18, 9, 21], yLabel: "Pupils", scaleNote: "Each gridline = 5" }, answer: "15" },
  { ...base, id: "c", type: "multiple_choice", prompt: "What fraction of the bar is shaded?", visual: { kind: "fraction_bar", parts: 8, shaded: 3 }, options: ["3/5", "3/8", "5/8", "8/3"], correctIndex: 1 },
  { ...base, id: "d", type: "numeric", prompt: "How many squares are shaded? Each square is 1 cm².", visual: { kind: "area_grid", cols: 6, rows: 4, cells: [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[3,2]], unit: "cm²" }, answer: "7" },
  { ...base, id: "e", type: "numeric", promptLatex: "\\frac{1}{4}+\\frac{2}{4}", prompt: "Write the answer in simplest form.", answer: "3/4" },
];
const topic = { title: "Reading a bar chart", code: "6.1" };
const questions = qs.map((q) => fromContent(q, topic));
const gallery: Visual[] = [
  { kind: "number_line", min: -5, max: 5, step: 1, marks: [{ at: -3, label: "A" }, { at: 2, label: "B" }], highlight: [-3, 2] },
  { kind: "bar_chart", title: "Pets", categories: ["Cat", "Dog", "Fish", "Guinea pig"], values: [8, 14, 5, 11] },
  { kind: "fraction_bar", parts: 5, shaded: 2, label: "2/5" },
  { kind: "area_grid", cols: 5, rows: 3, cells: [[0,0],[1,0],[0,1]], unit: "cm²" },
  { kind: "angle", degrees: 40, label: "40°" }, { kind: "angle", degrees: 90, label: "90°" }, { kind: "angle", degrees: 230, label: "230°" },
  { kind: "symmetry_grid", cols: 6, rows: 4, cells: [[1,1],[2,1],[3,1],[4,1],[1,2],[4,2]], axis: "vertical" },
  { kind: "table", headers: ["Number", "Tally", "Count"], rows: [["Red", "||||", "4"], ["Blue", "|||| ||", "7"]] },
];
const Gallery = () => <div style={{ padding: 16, display: "grid", gap: 20, maxWidth: 640, margin: "0 auto" }}>{gallery.map((v, i) => <VisualView key={i} visual={v} showValues />)}</div>;
const path = location.pathname.includes("gallery") ? "/gallery" : "/practice";
const router = createMemoryRouter([
  { path: "/practice", element: <PracticePage />, loader: () => questions },
  { path: "/gallery", element: <Gallery /> },
], { initialEntries: [path] });
ReactDOM.createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);
