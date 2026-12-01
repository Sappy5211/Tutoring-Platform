import type { ServiceRegistry, TutorChunk } from "@vidya/contracts";
import { services as base } from "@vidya/fixtures";
import { createCorpus } from "../features/ai/corpus";
import { createGroundedTutor } from "../features/ai/groundedTutor";
import type { TutorProvider } from "../features/ai/types";

/** Tutor. Today: a local engine that answers only from the app's own notes, lessons and worked
 *  solutions. To use a real model, implement `TutorProvider` and call `setTutorProvider` once at
 *  start-up; nothing else in the UI changes. */
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
let tutor: TutorProvider = createGroundedTutor({
  loadPassages: createCorpus({ repository: base.repository }).load,
  chunkDelayMs: () => (reducedMotion() ? 0 : 16),
});
export const getTutorProvider = () => tutor;
export const setTutorProvider = (next: TutorProvider) => { tutor = next; };

/** Legacy contract view (message in, chunks out) for callers that only know `ServiceRegistry.tutor`. */
const tutorService: ServiceRegistry["tutor"] = {
  async *stream(message: string): AsyncIterable<TutorChunk> {
    for await (const event of tutor.answer({ message })) {
      if (event.type === "token") yield { type: "token", value: event.value };
      else if (event.type === "citation") yield { type: "citation", value: event.citation.title };
      else if (event.type === "done") yield { type: "done", value: "" };
    }
  },
};

export const services: ServiceRegistry = { ...base, tutor: tutorService };
