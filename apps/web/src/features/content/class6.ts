/** Class 6 content is ~165KB of text, so it is a separate chunk that is never in the entry graph.
 *  Routes that need it await `ensureClass6()` in their loader; everything else reads it synchronously
 *  through `getClass6()` once loaded and subscribes with `onClass6` to refresh. */
type Class6Module = typeof import("@vidya/fixtures/class6");

let loaded: Class6Module | null = null;
let pending: Promise<Class6Module> | null = null;
const listeners = new Set<() => void>();

export const getClass6 = (): Class6Module | null => loaded;

export function ensureClass6(): Promise<Class6Module> {
  pending ??= import("@vidya/fixtures/class6").then((m) => {
    loaded = m;
    listeners.forEach((fn) => fn());
    return m;
  });
  return pending;
}

export function onClass6(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
