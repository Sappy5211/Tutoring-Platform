import { askCoach } from "../student/coachThread";
import { setTutorContext } from "./context";
import type { TutorSource } from "./types";

export interface AskVidyaOptions {
  source: TutorSource;
  /** Short label for what is being asked about, e.g. the note or question title. */
  title: string;
  /** The selected text, block or question prompt the student is asking about. */
  text: string;
  docId?: string;
  skillId?: string;
  questionId?: string;
  /** Where a citation of this text should link. Defaults from docId / skillId / questionId. */
  href?: string;
  /** Typed into the question box so the student can edit it before sending. */
  prompt?: string;
  /** Send `prompt` straight away instead of pre-filling it (e.g. an "Explain" button). */
  send?: boolean;
}

/** Opens Ask VIDYA with the given note, lesson, question or topic quoted as context.
 *  Safe to call from any page under Shell; it needs no props and no provider. */
export function askVidya({ prompt, send, ...context }: AskVidyaOptions): void {
  setTutorContext({ ...context, text: context.text.trim(), pathname: window.location.pathname });
  window.dispatchEvent(new CustomEvent("vidya:open-ai", { detail: { prompt: send ? "" : prompt ?? "" } }));
  if (send && prompt?.trim()) void askCoach(prompt.trim());
}
