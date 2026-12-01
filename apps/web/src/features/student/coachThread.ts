import { useSyncExternalStore } from "react";
import { services } from "../../lib/services";

/** The Ask VIDYA conversation, kept for the browser session (sessionStorage) so closing the drawer,
 *  moving between pages or opening /app/tutor never loses it. D17: stored on this device only. */
export type CoachMessage = {
  id: string;
  from: "student" | "coach";
  text: string;
  citation?: { value: string; blockId: string };
};

export const COACH_GREETING: CoachMessage = {
  id: "welcome",
  from: "coach",
  text: "I’m here when a step feels unclear. Tell me what you understand so far, and we’ll work from there.",
};

type Thread = { messages: CoachMessage[]; stuckCount: number; streaming: boolean; error: string | null; lastPrompt: string };

const KEY = "vidya:ai-thread";

function load(): Thread {
  const blank: Thread = { messages: [COACH_GREETING], stuckCount: 0, streaming: false, error: null, lastPrompt: "" };
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return blank;
    const parsed = JSON.parse(raw) as Partial<Thread>;
    if (!Array.isArray(parsed.messages) || parsed.messages.length === 0) return blank;
    return { ...blank, messages: parsed.messages.filter((m) => m.text || m.from === "student"), stuckCount: parsed.stuckCount ?? 0 };
  } catch { return blank; }
}

let state: Thread = typeof window === "undefined" ? { messages: [COACH_GREETING], stuckCount: 0, streaming: false, error: null, lastPrompt: "" } : load();
const listeners = new Set<() => void>();

function set(next: Partial<Thread>) {
  state = { ...state, ...next };
  try { window.sessionStorage.setItem(KEY, JSON.stringify({ messages: state.messages, stuckCount: state.stuckCount })); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}

export function useCoachThread() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state, () => state);
}

export function newChat() {
  if (state.streaming) return;
  set({ messages: [COACH_GREETING], stuckCount: 0, error: null, lastPrompt: "" });
}

/** Sends a question and streams the reply into the shared thread (keeps going if the drawer closes). */
export async function askCoach(prompt: string) {
  const text = prompt.trim();
  if (!text || state.streaming) return;
  const coachId = crypto.randomUUID();
  set({
    streaming: true, error: null, lastPrompt: text,
    messages: [...state.messages, { id: crypto.randomUUID(), from: "student", text }, { id: coachId, from: "coach", text: "" }],
  });
  let answer = "";
  const patch = (fn: (m: CoachMessage) => CoachMessage) => set({ messages: state.messages.map((m) => (m.id === coachId ? fn(m) : m)) });
  try {
    for await (const chunk of services.tutor.stream(text)) {
      if (chunk.type === "token") { answer += chunk.value; patch((m) => ({ ...m, text: answer })); }
      else if (chunk.type === "citation" && chunk.blockId) { const citation = { value: chunk.value, blockId: chunk.blockId }; patch((m) => ({ ...m, citation })); }
    }
    set({ streaming: false });
  } catch {
    // Drop the empty reply so retry does not leave a dangling "Thinking" bubble.
    set({ streaming: false, error: "Couldn’t reach VIDYA. Check your connection and try again.", messages: state.messages.filter((m) => m.id !== coachId || m.text) });
  }
}

export function stillStuck() {
  const next = state.stuckCount + 1;
  set({ stuckCount: next });
  void askCoach(next === 1
    ? "I am still stuck. Explain it again using a visual or everyday example, without giving away the answer."
    : "I am still stuck after the earlier explanations. Break the idea into the smallest possible steps and check my understanding after each one.");
}

export function retryLast() { if (state.lastPrompt) { const p = state.lastPrompt; set({ error: null, messages: state.messages.slice(0, -1) }); void askCoach(p); } }
