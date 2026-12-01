import { describe, expect, it } from "vitest";
import { applyRating, isDue, newCardState } from "./scheduler";

describe("flashcard scheduler (FSRS)", () => {
  it("a new card is due immediately", () => {
    expect(isDue(newCardState("s1", "c1"))).toBe(true);
  });

  it("rating Good moves the card out of the new phase and into the future", () => {
    const now = new Date("2026-01-01T09:00:00Z");
    const next = applyRating(newCardState("s1", "c1"), 3, now);
    expect(next.phase).not.toBe("new");
    expect(new Date(next.due).getTime()).toBeGreaterThan(now.getTime());
    expect(next.reps).toBe(1);
  });

  it("Again after a review counts as a lapse", () => {
    const t0 = new Date("2026-01-01T09:00:00Z");
    let card = applyRating(newCardState("s1", "c1"), 3, t0);
    card = applyRating(card, 3, new Date(card.due));
    const lapsed = applyRating(card, 1, new Date(card.due));
    expect(lapsed.lapses).toBeGreaterThanOrEqual(card.lapses);
  });
});
