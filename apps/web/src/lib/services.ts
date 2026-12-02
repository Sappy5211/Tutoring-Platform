import type { ServiceRegistry, TutorChunk } from "@vidya/contracts";
import { services as base } from "@vidya/fixtures";
import { createCorpus } from "../features/ai/corpus";
import { createGroundedTutor } from "../features/ai/groundedTutor";
import { createRemoteTutor } from "../features/ai/remoteTutor";
import type { TutorProvider } from "../features/ai/types";

/** Tutor. Today: a local engine that answers only from the app's own notes, lessons and worked
 *  solutions. To use a real model, implement `TutorProvider` and call `setTutorProvider` once at
 *  start-up; nothing else in the UI changes. */
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const loadPassages = createCorpus({ repository: base.repository }).load;
const chunkDelayMs = () => (reducedMotion() ? 0 : 16);
const localTutor = createGroundedTutor({ loadPassages, chunkDelayMs });
/** Real model by default (`/api/tutor`, keys stay on the server); the local engine answers whenever
 *  the service is unreachable, unconfigured or has nothing grounded to say. Tests run on the local one. */
const useRemote = typeof window !== "undefined" && !import.meta.env?.VITEST;
let tutor: TutorProvider = useRemote ? createRemoteTutor({ local: localTutor, loadPassages, chunkDelayMs }) : localTutor;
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
