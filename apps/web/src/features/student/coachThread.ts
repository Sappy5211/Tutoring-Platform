import { useSyncExternalStore } from "react";
import { getTutorProvider } from "../../lib/services";
import { getTutorContext, setTutorContext } from "../ai/context";
import type { Citation, TutorAction } from "../ai/types";

/** The Ask VIDYA conversation, kept for the browser session (sessionStorage) so closing the drawer,
 *  moving between pages or opening /app/tutor never loses it. D17: stored on this device only. */
export type CoachMessage = {
  id: string;
  from: "student" | "coach";
  text: string;
  citations?: Citation[];
  /** Legacy single citation (value + note block id) kept so older call sites compile; mirrors the first /app/notes citation. */
  citation?: { value: string; blockId: string };
  actions?: TutorAction[];
  /** false = nothing in the app matched; the drawer says so. Undefined while streaming. */
  grounded?: boolean;
  /** The note, lesson or question the student was asking about. */
  about?: { title: string; text: string };
};

export const COACH_GREETING: CoachMessage = {
  id: "welcome",
  from: "coach",
  text: "Ask me about a note, a lesson or a practice question. I answer from the notes in this app and show where each answer came from.",
};

type Thread = { messages: CoachMessage[]; stuckCount: number; streaming: boolean; error: string | null; lastPrompt: string };

const KEY = "vidya:ai-thread";
const blank = (): Thread => ({ messages: [COACH_GREETING], stuckCount: 0, streaming: false, error: null, lastPrompt: "" });

function load(): Thread {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = JSON.parse(raw) as Partial<Thread>;
    if (!Array.isArray(parsed.messages) || parsed.messages.length === 0) return blank();
    // Replies saved before citations/grounding existed are dropped rather than shown without a source.
    const messages = parsed.messages.filter((m) => m.from === "student" || m.id === "welcome" || m.grounded !== undefined);
    return { ...blank(), messages: messages.length ? messages.map((m) => (m.id === "welcome" ? COACH_GREETING : m)) : [COACH_GREETING], stuckCount: parsed.stuckCount ?? 0 };
  } catch { return blank(); }
}

let state: Thread = typeof window === "undefined" ? blank() : load();
const listeners = new Set<() => void>();
let controller: AbortController | null = null;

function set(next: Partial<Thread>) {
  state = { ...state, ...next };
  try { window.sessionStorage.setItem(KEY, JSON.stringify({ messages: state.messages, stuckCount: state.stuckCount })); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}

export function useCoachThread() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state, () => state);
}

export const getCoachThread = () => state;

export function newChat() {
  controller?.abort();
  setTutorContext(null);
  set({ messages: [COACH_GREETING], stuckCount: 0, error: null, lastPrompt: "", streaming: false });
}

/** Marks a card or reveal action as used so it cannot be saved twice (survives reload). */
export function updateAction(messageId: string, index: number, patch: Partial<TutorAction>) {
  set({ messages: state.messages.map((m) => (m.id === messageId ? { ...m, actions: m.actions?.map((a, i) => (i === index ? ({ ...a, ...patch } as TutorAction) : a)) } : m)) });
}

/** Sends a question and streams the reply into the shared thread (keeps going if the drawer closes). */
export async function askCoach(prompt: string) {
  const text = prompt.trim();
  if (!text || state.streaming) return;
  const context = getTutorContext();
  const history = state.messages.filter((m) => m.id !== "welcome" && m.text).map((m) => ({ from: m.from, text: m.text }));
  const coachId = crypto.randomUUID();
  controller = new AbortController();
  const signal = controller.signal;
  set({
    streaming: true, error: null, lastPrompt: text,
    messages: [...state.messages,
      { id: crypto.randomUUID(), from: "student", text, about: context ? { title: context.title, text: context.text } : undefined },
      { id: coachId, from: "coach", text: "" }],
  });
  const patch = (fn: (m: CoachMessage) => CoachMessage) => set({ messages: state.messages.map((m) => (m.id === coachId ? fn(m) : m)) });
  let answer = "";
  try {
    for await (const event of getTutorProvider().answer({ message: text, context, history, stuckCount: state.stuckCount, pathname: window.location.pathname }, signal)) {
      if (signal.aborted) return;
      if (event.type === "token") { answer += event.value; patch((m) => ({ ...m, text: answer })); }
      else if (event.type === "citation") patch((m) => {
        const hash = event.citation.href.startsWith("/app/notes#") ? event.citation.href.split("#")[1] : undefined;
        return { ...m, citations: [...(m.citations ?? []), event.citation], citation: m.citation ?? (hash ? { value: event.citation.title, blockId: hash } : undefined) };
      });
      else if (event.type === "action") patch((m) => ({ ...m, actions: [...(m.actions ?? []), event.action] }));
      else if (event.type === "done") patch((m) => ({ ...m, grounded: event.grounded }));
    }
    set({ streaming: false });
  } catch {
    if (signal.aborted) return;
    // Drop the empty reply so retry does not leave a dangling "Thinking" bubble.
    set({ streaming: false, error: "Couldn’t reach VIDYA. Check your connection and try again.", messages: state.messages.filter((m) => m.id !== coachId || m.text) });
  }
}

export function stillStuck() {
  const next = state.stuckCount + 1;
  set({ stuckCount: next });
  void askCoach(next === 1 ? "I’m still stuck. Give me a hint." : "I’m still stuck after the earlier explanations. Show me the first step.");
}

export function retryLast() { if (state.lastPrompt) { const p = state.lastPrompt; set({ error: null, messages: state.messages.slice(0, -1) }); void askCoach(p); } }
