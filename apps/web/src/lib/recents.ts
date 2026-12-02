import { useSyncExternalStore } from "react";

/** Recently opened topics, lessons, notes and decks (D35). Device-local; failures never block the page. */
export type RecentKind = "topic" | "note" | "material" | "deck";
export interface Recent {
  kind: RecentKind;
  id: string;
  title: string;
  href: string;
  at: number;
}

const KEY = "vidya:recents:v1";
const MAX = 40;
const listeners = new Set<() => void>();
let cache: Recent[] | null = null;

function load(): Recent[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as unknown;
    cache = Array.isArray(raw)
      ? raw.filter((r): r is Recent => !!r && typeof (r as Recent).id === "string" && typeof (r as Recent).href === "string")
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

export function getRecents(kind?: RecentKind): Recent[] {
  const all = load();
  return kind ? all.filter((r) => r.kind === kind) : all;
}

export function recordRecent(entry: Omit<Recent, "at">): void {
  const next = [{ ...entry, at: Date.now() }, ...load().filter((r) => !(r.kind === entry.kind && r.id === entry.id))].slice(0, MAX);
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: recents just last for this tab */
  }
  listeners.forEach((l) => l());
}

export function useRecents(): Recent[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    load,
    load,
  );
}
