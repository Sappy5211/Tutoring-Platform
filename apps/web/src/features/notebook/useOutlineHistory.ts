import { useCallback, useRef, useState } from "react";
import type { OutlineNode } from "@vidya/contracts";

/** Undo/redo for one outline. Consecutive typing in the same field within a
 *  second collapses into one step so Ctrl+Z undoes a phrase, not a letter. */
function typingKey(prev: OutlineNode[], next: OutlineNode[]): string | null {
  if (prev.length !== next.length) return null;
  let key: string | null = null;
  for (let i = 0; i < prev.length; i++) {
    const a = prev[i]!, b = next[i]!;
    if (a === b) continue;
    if (a.nodeId !== b.nodeId || key) return null;
    const textOnly = a.parentId === b.parentId && a.order === b.order && a.cardTrigger === b.cardTrigger
      && a.answerLayout === b.answerLayout && a.collapsed === b.collapsed;
    if (!textOnly) return null;
    key = `t:${a.nodeId}:${a.text !== b.text ? "q" : "a"}`;
  }
  return key;
}

export function useOutlineHistory(nodes: OutlineNode[], save: (next: OutlineNode[]) => void) {
  const past = useRef<OutlineNode[][]>([]);
  const future = useRef<OutlineNode[][]>([]);
  const last = useRef<{ key: string | null; at: number }>({ key: null, at: 0 });
  const [, bump] = useState(0);

  const commit = useCallback((next: OutlineNode[]) => {
    const key = typingKey(nodes, next);
    const now = Date.now();
    const merge = key !== null && key === last.current.key && now - last.current.at < 1000;
    if (!merge) past.current = [...past.current.slice(-49), nodes];
    last.current = { key, at: now };
    future.current = [];
    save(next);
    bump((v) => v + 1);
  }, [nodes, save]);

  const undo = useCallback(() => {
    const prev = past.current[past.current.length - 1];
    if (!prev) return false;
    past.current = past.current.slice(0, -1);
    future.current = [...future.current, nodes];
    last.current = { key: null, at: 0 };
    save(prev);
    bump((v) => v + 1);
    return true;
  }, [nodes, save]);

  const redo = useCallback(() => {
    const nxt = future.current[future.current.length - 1];
    if (!nxt) return false;
    future.current = future.current.slice(0, -1);
    past.current = [...past.current, nodes];
    last.current = { key: null, at: 0 };
    save(nxt);
    bump((v) => v + 1);
    return true;
  }, [nodes, save]);

  return { commit, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}
