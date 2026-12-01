import type { OutlineNode } from "@vidya/contracts";
import { blankNode } from "./notebookStore";

/** Pure outline edits. Every function takes and returns the COMPLETE node list
 *  for one document (see the warning on Outliner). */

export function normalise(nodes: OutlineNode[]): OutlineNode[] {
  const byParent = new Map<string | null, OutlineNode[]>();
  for (const n of nodes) {
    const list = byParent.get(n.parentId) ?? [];
    list.push(n);
    byParent.set(n.parentId, list);
  }
  const orderOf = new Map<string, number>();
  for (const list of byParent.values()) {
    list.sort((a, b) => a.order - b.order).forEach((n, i) => orderOf.set(n.nodeId, i));
  }
  return nodes.map((n) => (orderOf.get(n.nodeId) === n.order ? n : { ...n, order: orderOf.get(n.nodeId) ?? n.order }));
}

/** Row ids in the order they appear on screen (collapsed subtrees skipped). */
export function visibleOrder(nodes: OutlineNode[]): string[] {
  const kids = (p: string | null) => nodes.filter((n) => n.parentId === p).sort((a, b) => a.order - b.order);
  const out: string[] = [];
  const walk = (p: string | null) => kids(p).forEach((n) => { out.push(n.nodeId); if (!n.collapsed) walk(n.nodeId); });
  walk(null);
  return out;
}

export function addAfter(nodes: OutlineNode[], afterId: string | null, docId: string) {
  const after = afterId ? nodes.find((n) => n.nodeId === afterId) : undefined;
  const parentId = after ? after.parentId : null;
  const order = after ? after.order + 0.5 : nodes.filter((n) => n.parentId === null).length;
  const fresh = blankNode(docId, parentId, order);
  return { nodes: normalise([...nodes, fresh]), id: fresh.nodeId };
}

function subtreeIds(nodes: OutlineNode[], id: string): Set<string> {
  const ids = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const n of nodes) if (n.parentId && ids.has(n.parentId) && !ids.has(n.nodeId)) { ids.add(n.nodeId); grew = true; }
  }
  return ids;
}

/** Deletes the row and everything under it. Returns the neighbour to focus. */
export function removeSubtree(nodes: OutlineNode[], id: string) {
  const order = visibleOrder(nodes);
  const i = order.indexOf(id);
  const ids = subtreeIds(nodes, id);
  const focus = order.slice(0, i).reverse().find((x) => !ids.has(x)) ?? order.slice(i + 1).find((x) => !ids.has(x)) ?? null;
  let next = nodes.filter((n) => !ids.has(n.nodeId));
  if (!next.length) next = [blankNode(nodes[0]?.docId ?? "", null, 0)];
  return { nodes: normalise(next), focus: focus ?? next[0]!.nodeId, removed: ids.size };
}

/** Deletes just this row; its children move up into its place. */
export function removeRow(nodes: OutlineNode[], id: string) {
  const row = nodes.find((n) => n.nodeId === id);
  if (!row) return { nodes, focus: null as string | null };
  const order = visibleOrder(nodes);
  const i = order.indexOf(id);
  const focus = order[i - 1] ?? order[i + 1] ?? null;
  const next = nodes.filter((n) => n.nodeId !== id).map((n) =>
    n.parentId === id ? { ...n, parentId: row.parentId, order: row.order + (n.order + 1) / 1000 } : n);
  if (!next.length) return { nodes, focus: id };
  return { nodes: normalise(next), focus };
}

export type CardKind = "basic" | "multi_line" | "concept";

export function makeCard(nodes: OutlineNode[], id: string, kind: CardKind): OutlineNode[] {
  const patch: Partial<OutlineNode> = kind === "concept"
    ? { cardTrigger: "both", answerLayout: "inline" }
    : kind === "multi_line"
      ? { cardTrigger: "forward", answerLayout: "children" }
      : { cardTrigger: "forward", answerLayout: "inline" };
  let next = nodes.map((n) => (n.nodeId === id ? { ...n, ...patch, answer: n.answer ?? "" } : n));
  if (kind === "multi_line" && !next.some((n) => n.parentId === id)) {
    const row = next.find((n) => n.nodeId === id)!;
    next = [...next, blankNode(row.docId, id, 0)];
  }
  return normalise(next);
}

export function unCard(nodes: OutlineNode[], id: string): OutlineNode[] {
  return nodes.map((n) => (n.nodeId === id
    ? { ...n, cardTrigger: null, answerLayout: "inline", answer: undefined, answerLatex: undefined, aiDrafted: false }
    : n));
}

export function indentRow(nodes: OutlineNode[], id: string, direction: 1 | -1): OutlineNode[] {
  const row = nodes.find((n) => n.nodeId === id);
  if (!row) return nodes;
  if (direction === 1) {
    const above = nodes.filter((n) => n.parentId === row.parentId && n.order < row.order).sort((a, b) => b.order - a.order)[0];
    if (!above) return nodes;
    const count = nodes.filter((n) => n.parentId === above.nodeId).length;
    return normalise(nodes.map((n) => (n.nodeId === id ? { ...n, parentId: above.nodeId, order: count } : n)));
  }
  const parent = nodes.find((n) => n.nodeId === row.parentId);
  if (!parent) return nodes;
  return normalise(nodes.map((n) => (n.nodeId === id ? { ...n, parentId: parent.parentId, order: parent.order + 0.5 } : n)));
}
