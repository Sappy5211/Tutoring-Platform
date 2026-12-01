import { useDecks, useDueCount } from "../flashcards/deck";

/** Cards due today from the persisted deck, and whether they are only the built-in samples. */
export function useDueToday(): { due: number; sampleOnly: boolean } {
  const due = useDueCount();
  const decks = useDecks();
  return { due, sampleOnly: decks.length > 0 && decks.every((d) => d.kind === "sample") };
}
