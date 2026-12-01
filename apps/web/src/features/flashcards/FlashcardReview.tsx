import katex from "katex";
import { EyeOff, HelpCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { CardState, Flashcard, ReviewRating } from "@vidya/contracts";
import { Button, Card } from "@vidya/ui";
import {
  applyRating, endOfDay, isBuried, isDue, LEECH_THRESHOLD, newCardState, previewIntervals,
} from "./scheduler";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Mock deck. Real cards arrive from the repository at P3.5; the shapes are the
 *  contract types so swapping the source is a data change, not a rewrite. */
const DECK: Flashcard[] = [
  { flashcardId: "travellers-1", type: "basic", deck: "mastery", direction: "forward", enabled: true,
    front: "What is the new place value that comes just after Thousands?", back: "Ten-Thousands (TTh)", sourceBlockId: "travellers-place-value", skillIds: ["s-large-numbers"], status: "published" },
  { flashcardId: "travellers-2", type: "basic", deck: "mastery", direction: "forward", enabled: true,
    front: "How do you read the number 82,045 in words?", back: "Eighty-two thousand, forty-five. (Don't say ‘zero hundred’!)", sourceBlockId: "travellers-reading", skillIds: ["s-large-numbers"], status: "published" },
  { flashcardId: "travellers-3", type: "concept", deck: "mastery", direction: "forward", enabled: true,
    front: "Which number is larger: 12,500 or 9,999? Why?", back: "12,500. A number with 5 digits is always larger than a number with 4 digits.", sourceBlockId: "travellers-comparing", skillIds: ["s-comparing-numbers"], status: "published" },
  { flashcardId: "travellers-4", type: "basic", deck: "mastery", direction: "forward", enabled: true,
    front: "What is the smallest 5-digit number you can make using 0, 5, 8, 2, 9?", back: "20,589. Watch out for the Zero Trap: you can never put 0 first!", sourceBlockId: "travellers-forming", skillIds: ["s-forming-numbers"], status: "published" },
  { flashcardId: "travellers-5", type: "basic", deck: "mastery", direction: "forward", enabled: true,
    front: "Round 14,620 to the nearest thousand.", back: "15,000. The neighbour digit is 6, so round 14 thousand up to 15 thousand.", sourceBlockId: "travellers-rounding", skillIds: ["s-rounding"], status: "published" },
  { flashcardId: "travellers-6", type: "basic", deck: "mastery", direction: "forward", enabled: true,
    front: "If 60 people travel in boats that hold 15 people each, how many boats are needed?", back: "Use division: 60 ÷ 15 = 4 boats.", sourceBlockId: "travellers-division", skillIds: ["s-division"], status: "published" },
];

/** Matches the pattern already used in PracticePage and the notes reader.
 *  KaTeX is loaded for the whole app, so this costs nothing extra here. */
function MathDisplay({ value }: { value: string }) {
  return <span className="math-render" dangerouslySetInnerHTML={{
    __html: katex.renderToString(value, { throwOnError: false, displayMode: true }),
  }} />;
}

/** Rating labels stay ink-coloured: the interval preview and the 1-4 key carry the
 *  meaning, so colour is never the only signal and the screen stays near-monochrome. */
const RATINGS: { rating: ReviewRating; label: string }[] = [
  { rating: 1, label: "Again" },
  { rating: 2, label: "Hard" },
  { rating: 3, label: "Good" },
  { rating: 4, label: "Easy" },
];

const toolButtonClass = "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[10px] border border-transparent bg-transparent px-2.5 text-[13px] font-medium text-[var(--muted)] transition-colors duration-150 motion-reduce:transition-none hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

export function FlashcardReview() {
  const [states, setStates] = useState<Record<string, CardState>>(() =>
    Object.fromEntries(DECK.map((c) => [c.flashcardId, newCardState("student-demo", c.flashcardId)])));
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [again, setAgain] = useState(0);

  const now = new Date();
  /** Sibling burying (P3 section 3): cards generated from the same note block are
   *  near-duplicates of one idea. Without this a session becomes four versions of
   *  the same question, which reads as a broken product. */
  const queue = useMemo(
    () => DECK.filter((c) => {
      const s = states[c.flashcardId];
      if (!s) return false;
      // Buried/suspended/leech cards leave the queue whatever their phase. A new
      // card can be buried too - checking phase first would let a buried sibling
      // straight back in, which silently defeats the burying below.
      if (s.suspended || s.isLeech || isBuried(s, now)) return false;
      return s.phase === "new" || isDue(s, now);
    }),
    [states],
  );
  const counts = useMemo(() => {
    let newCards = 0, learning = 0, review = 0;
    for (const c of queue) {
      const phase = states[c.flashcardId]?.phase;
      if (phase === "new") newCards += 1;
      else if (phase === "learning" || phase === "relearning") learning += 1;
      else review += 1;
    }
    return { newCards, learning, review };
  }, [queue, states]);

  // Always the head of the queue. An index would drift: a rated or buried card
  // leaves the queue, so incrementing an index skips the card that slid into its
  // place. Found by testing - the count was right and the next card was wrong.
  const card = queue[0];
  const state = card ? states[card.flashcardId] : undefined;
  const previews = useMemo(() => (state ? previewIntervals(state, now) : null), [state]);

  const advance = useCallback((updater: (s: CardState) => CardState, buriedSiblings: string[] = []) => {
    if (!card) return;
    setStates((prev) => {
      const next = { ...prev };
      const current = prev[card.flashcardId];
      if (current) next[card.flashcardId] = updater(current);
      for (const id of buriedSiblings) {
        const sib = prev[id];
        if (sib) next[id] = { ...sib, buriedUntil: endOfDay(now) };
      }
      return next;
    });
    setRevealed(false);
  }, [card]);

  const rate = useCallback((rating: ReviewRating) => {
    if (!card) return;
    const siblings = DECK
      .filter((c) => c.sourceBlockId && c.sourceBlockId === card.sourceBlockId && c.flashcardId !== card.flashcardId)
      .map((c) => c.flashcardId);
    setReviewed((n) => n + 1);
    if (rating === 1) setAgain((n) => n + 1);
    advance((s) => applyRating(s, rating, now), siblings);
  }, [card, advance]);

  // Anki's keys, kept deliberately: 1-4 to rate, Space to reveal then Good.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!card) return;
      if (!revealed && (event.code === "Space" || event.key === "Enter")) { event.preventDefault(); setRevealed(true); return; }
      if (!revealed) return;
      if (event.code === "Space" || event.key === "Enter") { event.preventDefault(); rate(3); return; }
      if (["1", "2", "3", "4"].includes(event.key)) { event.preventDefault(); rate(Number(event.key) as ReviewRating); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, revealed, rate]);

  if (!card || !state || !previews) {
    const accuracy = reviewed ? Math.round(((reviewed - again) / reviewed) * 100) : 0;
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-[560px] items-center justify-center px-4">
        <Card className="grid justify-items-center gap-3 px-8 py-14 text-center shadow-[var(--shadow-sm)]">
          <span className="grid size-14 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
            <Sparkles size={26} aria-hidden />
          </span>
          <h1 className="font-display m-0 text-2xl font-bold tracking-tight text-[var(--ink)]">Deck clear for today</h1>
          {reviewed > 0
            ? <p className="m-0 max-w-[38ch] text-[14px] text-[var(--muted)]">{reviewed} card{reviewed === 1 ? "" : "s"} reviewed · {accuracy}% recalled first time.</p>
            : <p className="m-0 max-w-[38ch] text-[14px] text-[var(--muted)]">Nothing is due right now. Cards come back when you're about to forget them.</p>}
          <Link to="/app/home" className="mt-1"><Button>Back to today</Button></Link>
        </Card>
      </div>
    );
  }

  const leechWarning = state.lapses >= LEECH_THRESHOLD / 2;
  const done = DECK.length - queue.length;
  const pct = Math.round((done / DECK.length) * 100);

  return (
    <div className="practice-page">
      <header className="session-bar">
        <div className="session-bar__inner">
          <Link
            to="/app/home"
            aria-label="Leave review"
            className="grid size-11 flex-shrink-0 place-items-center rounded-[10px] text-[var(--muted)] transition-colors duration-150 motion-reduce:transition-none hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <X size={20} />
          </Link>
          <div
            role="progressbar" aria-label="Cards done today" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
            className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--line-strong)]"
          >
            <span className="block h-full rounded-full bg-[var(--primary)] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
          </div>
          <span className="w-11 flex-shrink-0" aria-hidden />
        </div>
      </header>

      <main className="practice-stage">
        <p className="m-0 flex flex-wrap items-center gap-x-2 text-[13px] text-[var(--muted)]" aria-label="Cards remaining by queue">
          <span>{counts.newCards} new</span><span aria-hidden>·</span>
          <span>{counts.learning} learning</span><span aria-hidden>·</span>
          <span>{counts.review} to review</span>
          <span className="ml-auto">{card.deck === "exam_rehearsal" ? "Exam practice" : "Mastery"}</span>
        </p>

        {leechWarning && (
          // Anki suspends a leech. On a required syllabus that silently removes the content the
          // student most needs, so we route it to a human instead.
          <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] bg-[var(--developing-soft)] px-4 py-3">
            <HelpCircle size={17} className="flex-shrink-0 text-[var(--ink)]" aria-hidden />
            <p className="m-0 flex-1 text-[14px] text-[var(--ink)]">This one keeps slipping. Try re-reading the note, then come back to it.</p>
          </div>
        )}

        {/* The card is the quietest thing on screen: no chrome besides the 1px border,
            generous padding, and nothing that moves until the student asks it to. */}
        <Card className="grid min-h-[240px] flex-1 content-center justify-items-center gap-6 px-6 py-10 text-center sm:flex-none sm:px-12">
          <p className="m-0 max-w-[46ch] text-[22px] font-semibold leading-snug tracking-tight text-[var(--ink)]">
            {card.front}
          </p>
          {revealed && (
            <div className="grid w-full max-w-[46ch] gap-3 motion-safe:animate-[review-reveal_.2s_ease-out] motion-reduce:animate-none">
              <hr aria-hidden className="mx-auto w-14 border-0 border-t-2 border-[var(--line-strong)]" />
              <p className="m-0 text-[18px] leading-relaxed text-[var(--ink)]">{card.back}</p>
              {card.backLatex && (
                <div className="rounded-[10px] bg-[var(--surface-soft)] px-4 py-2.5">
                  <MathDisplay value={card.backLatex} />
                </div>
              )}
            </div>
          )}
        </Card>

        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <button onClick={() => advance((s) => ({ ...s, buriedUntil: endOfDay(now) }))} className={toolButtonClass}>
            <EyeOff size={15} aria-hidden /> Bury until tomorrow
          </button>
          <button onClick={() => advance((s) => ({ ...s, flaggedForHelp: true }))} className={toolButtonClass}>
            <HelpCircle size={15} aria-hidden /> Ask about this
          </button>
          <button
            onClick={() => {
              setRevealed(false);
              setStates(Object.fromEntries(DECK.map((c) => [c.flashcardId, newCardState("student-demo", c.flashcardId)])));
              setReviewed(0);
              setAgain(0);
            }}
            className={toolButtonClass}
          >
            <RotateCcw size={15} aria-hidden /> Restart session
          </button>
        </div>
      </main>

      {/* Docked action area: one thing to do at a time, always under the thumb. */}
      <div className="sticky bottom-0 z-10 border-t border-[var(--line)] bg-[var(--bg)] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="mx-auto w-full max-w-[640px]">
          {revealed ? (
            <div
              role="group"
              aria-label="How well did you recall it? Each button shows when the card returns."
              className="grid grid-cols-4 gap-2 motion-safe:animate-[review-reveal_.2s_ease-out] motion-reduce:animate-none"
            >
              {RATINGS.map(({ rating, label }) => (
                <button
                  key={rating}
                  onClick={() => rate(rating)}
                  className={cx(
                    "grid min-h-16 cursor-pointer content-center justify-items-center gap-0.5 rounded-[12px] border bg-[var(--surface)] px-1 py-2 text-[var(--ink)]",
                    rating === 3 ? "border-[var(--primary)]" : "border-[var(--line-strong)]",
                    "transition-colors duration-150 motion-reduce:transition-none hover:bg-[var(--surface-soft)]",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
                  )}
                >
                  <strong className="text-[14px] font-semibold">{label}</strong>
                  {/* The interval preview makes rating honest: the cost of "Easy" is visible before you press it. */}
                  <span className="text-[13px] tabular-nums text-[var(--muted)]">{previews[rating]}</span>
                  <kbd className="hidden text-xs text-[var(--muted)] min-[760px]:inline">{rating}</kbd>
                </button>
              ))}
            </div>
          ) : (
            <Button onClick={() => setRevealed(true)} className="h-12! w-full gap-2.5 text-base">
              Show answer
              <kbd className="hidden rounded border border-white/50 px-1.5 py-0.5 text-xs font-semibold min-[760px]:inline">Space</kbd>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
