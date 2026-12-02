import { useDecks, useDueCount } from "../flashcards/deck";

/** Cards due today from the persisted deck, whether they are only the built-in samples,
 *  and whether any deck has loaded yet (Class 6 sample cards arrive after first paint). */
export function useDueToday(): { due: number; sampleOnly: boolean; ready: boolean } {
  const due = useDueCount();
  const decks = useDecks();
  return { due, sampleOnly: decks.length > 0 && decks.every((d) => d.kind === "sample"), ready: decks.length > 0 };
}
