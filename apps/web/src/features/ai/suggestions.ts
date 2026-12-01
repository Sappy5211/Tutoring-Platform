import type { TutorSource } from "./types";

/** Follow-ups that make sense for where the student is. Each is a normal question the engine understands. */
export function suggestionsFor(source: TutorSource | null, hasMessages: boolean): string[] {
  switch (source) {
    case "question": return ["Give me a hint", "What’s the first step?", "Give me a similar question"];
    case "note": return ["Explain this", "Give me a similar question", "Make a card from this", "Test me on this"];
    case "lesson": return ["Explain this step by step", "Give me a similar question", "Make a card from this", "Test me on this"];
    case "topic": return ["Explain this topic", "Test me on this", "Give me a similar question"];
    default: return hasMessages ? ["Give me a similar question", "Test me on this"] : ["What is an equivalent fraction?", "How do I add fractions?", "Test me on fractions"];
  }
}
