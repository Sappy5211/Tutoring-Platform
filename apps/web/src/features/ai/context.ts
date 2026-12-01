import { useSyncExternalStore } from "react";
import type { TutorContext } from "./types";

/** The note, lesson or question the student last asked about. Module-level so `askVidya` can set it
 *  before the drawer has mounted. Cleared by the drawer (×, new chat, leaving the page). */
let current: TutorContext | null = null;
const listeners = new Set<() => void>();

export const getTutorContext = () => current;

export function setTutorContext(next: TutorContext | null) {
  current = next;
  listeners.forEach((l) => l());
}

export function useTutorContext(): TutorContext | null {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => current, () => null);
}

export function contextHref(ctx: TutorContext): string | undefined {
  if (ctx.href) return ctx.href;
  if (ctx.questionId) return "/app/practice";
  if (ctx.skillId) return `/app/topic/${ctx.skillId}`;
  if (ctx.docId) return `/app/notebook/${ctx.docId}`;
  return undefined;
}
