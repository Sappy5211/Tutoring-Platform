import katex from "katex";
import { Check, EyeOff, HelpCircle, MoreHorizontal, RotateCw, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { CardState, ReviewRating } from "@vidya/contracts";
import { Button, Menu, MenuItem } from "@vidya/ui";
import { logStudy, isoDay } from "../../lib/studyLog";
import { awardOnTime } from "../../lib/points";
import { askVidya } from "../ai/askVidya";
import { services } from "../../lib/services";
import { COURSE_DOC_ID, COURSE_DOC_TITLE, useNotebookStore } from "../notebook/notebookStore";
import {
  buildQueue, dueCount, deriveCards, matchesFilter, nextDue, reviewHref, stateOf, useDeck,
  type DeckCard, type DeckFilter,
} from "./deck";
import { applyRating, endOfDay, humanise, LEECH_THRESHOLD, previewIntervals } from "./scheduler";
import { useSwipe } from "./useSwipe";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

function MathDisplay({ value }: { value: string }) {
  return <span className="math-render" dangerouslySetInnerHTML={{
    __html: katex.renderToString(value, { throwOnError: false, displayMode: true }),
  }} />;
}

/** Rating labels stay ink-coloured: the interval preview and the 1-4 key carry the
 *  meaning, so colour is never the only signal and the screen stays near-monochrome. */
const RATINGS: { rating: ReviewRating; label: string }[] = [
  { rating: 1, label: "Again" }, { rating: 2, label: "Hard" }, { rating: 3, label: "Good" }, { rating: 4, label: "Easy" },
];
const LABEL: Record<ReviewRating, string> = { 1: "Again", 2: "Hard", 3: "Good", 4: "Easy" };

/** Hold the chosen button for a beat (R5 §4) before the card leaves. */
const CHOSEN_HOLD_MS = 90;
const GHOST_MS = 200;
/** Ignore a rating this soon after the reveal: a double-tap or a held Space must not rate by accident. */
const REVEAL_GUARD_MS = 250;
/** Only a card just marked Again (due in ~1m) returns this session; a Good (10m) one does not. */
const LEARN_AHEAD_MIN = 2;
const SNACK_MS = 6000;

const inert = (on: boolean) => (on ? { inert: "" } : {});

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** The two faces. Both are always in the DOM; the hidden one is `inert` + aria-hidden
 *  so it is neither focusable nor read out. */
function Faces({ card, showBack, peeking, onShowAnswer, onShowQuestion }: {
  card: DeckCard; showBack: boolean; peeking?: boolean; onShowAnswer?: () => void; onShowQuestion?: () => void;
}) {
  return (
    <div className="flip__inner">
      <div className="flip__face flip__front" aria-hidden={showBack} {...inert(showBack)}>
        <p className="flip__label"><HelpCircle size={14} aria-hidden /> Question</p>
        <div className="flip__body"><p className="flip__q">{card.front}</p></div>
        <div className="flip__foot">
          {peeking && onShowAnswer
            ? <button type="button" className="flip__peek" onClick={onShowAnswer}>Back to answer <kbd className="ml-1 text-xs">F</kbd></button>
            : <span className="flip__hint"><RotateCw size={13} aria-hidden /> Tap the card to flip</span>}
        </div>
      </div>
      <div className="flip__face flip__back" aria-hidden={!showBack} {...inert(!showBack)}>
        <p className="flip__label flip__label--answer"><Check size={14} aria-hidden /> Answer</p>
        <div className="flip__body">
          {card.back && <p className="flip__a">{card.back}</p>}
          {card.backLatex && <div className="flip__math"><MathDisplay value={card.backLatex} /></div>}
        </div>
        <div className="flip__foot">
          {onShowQuestion && (
            <button type="button" className="flip__peek" onClick={onShowQuestion}>Show question <kbd className="ml-1 text-xs">F</kbd></button>
          )}
        </div>
      </div>
    </div>
  );
}

interface UndoEntry { patch: Record<string, CardState | undefined>; cardId: string; rating?: ReviewRating; ownCard?: boolean }
interface Leaving { card: DeckCard; dir: 1 | -1; fromX: number; fromR: number; id: number }

type CurriculumLike = Array<{ chapters: Array<{ topics: Array<{ skill: { id: string; title: string } }> }> }>;

export function FlashcardReview() {
  const [params] = useSearchParams();
  const filter: DeckFilter = useMemo(() => ({
    skillId: params.get("skill") || undefined,
    docId: params.get("doc") || undefined,
    deckId: params.get("deck") || undefined,
  }), [params]);
  const scopedBy = Boolean(filter.skillId || filter.docId || filter.deckId);
  const reduced = useReducedMotion();

  const notes = useNotebookStore((s) => s.notes);
  const courseNodes = useNotebookStore((s) => s.courseNodes);
  const states = useDeck((s) => s.states);
  const allCards = useMemo(() => deriveCards({ notes, courseNodes }), [notes, courseNodes]);
  const scoped = useMemo(() => allCards.filter((c) => matchesFilter(c, filter)), [allCards, filter]);

  // Label for "Nothing due for <topic>": notes and decks are known locally; a topic
  // title comes from the curriculum.
  const [skillTitle, setSkillTitle] = useState<string | null>(null);
  useEffect(() => {
    setSkillTitle(null);
    if (!filter.skillId) return;
    let alive = true;
    services.repository.getCurriculum().then((curriculum) => {
      if (!alive) return;
      for (const g of curriculum as unknown as CurriculumLike) for (const ch of g.chapters) for (const t of ch.topics)
        if (t.skill.id === filter.skillId) { setSkillTitle(t.skill.title); return; }
    }).catch(() => { /* the label just stays generic */ });
    return () => { alive = false; };
  }, [filter.skillId]);
  const scopeLabel = useMemo(() => {
    const docId = filter.docId ?? (filter.deckId?.startsWith("note:") ? filter.deckId.slice(5) : undefined);
    if (docId) return notes.find((n) => n.docId === docId)?.title ?? (docId === COURSE_DOC_ID ? COURSE_DOC_TITLE : "this note");
    if (filter.deckId === "sample") return "Sample cards";
    if (filter.skillId) return skillTitle ?? "this topic";
    return null;
  }, [filter, notes, skillTitle]);

  const [revealed, setRevealed] = useState(false);
  const [peek, setPeek] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [again, setAgain] = useState(0);
  const [serial, setSerial] = useState(0);
  const [flips, setFlips] = useState(0);
  const [chosen, setChosen] = useState<ReviewRating | null>(null);
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [snack, setSnack] = useState<{ text: string; id: number } | null>(null);
  const undoStack = useRef<UndoEntry[]>([]);
  const revealedAt = useRef(0);
  const busy = useRef(false);
  const reviewedRef = useRef(0);
  // Ratings of the student's own cards (not sample cards) — only these can earn the on-time bonus (D23).
  const ownReviewedRef = useRef(0);
  const activeMs = useRef(0);
  const lastTick = useRef(Date.now());
  const logged = useRef(false);
  const goodRef = useRef<HTMLButtonElement>(null);
  const showRef = useRef<HTMLDivElement>(null);
  const announce = useRef("");

  const now = new Date();
  const queue = useMemo(() => {
    const q = buildQueue(scoped, states, new Date(), LEARN_AHEAD_MIN);
    const i = pinned ? q.findIndex((c) => c.flashcardId === pinned) : -1;
    return i > 0 ? [q[i]!, ...q.slice(0, i), ...q.slice(i + 1)] : q;
  }, [scoped, states, pinned]);
  const card = queue[0];
  const state = card ? stateOf(states, card.flashcardId) : undefined;
  const previews = useMemo(() => (state ? previewIntervals(state, new Date()) : null), [state]);
  const counts = useMemo(() => {
    let newCards = 0, learning = 0, review = 0;
    for (const c of queue) {
      const phase = stateOf(states, c.flashcardId).phase;
      if (phase === "new") newCards += 1;
      else if (phase === "learning" || phase === "relearning") learning += 1;
      else review += 1;
    }
    return { newCards, learning, review };
  }, [queue, states]);

  const showBack = revealed && !peek;

  /* --------------------------------------------------------------- actions */
  const reveal = useCallback(() => {
    if (!card || revealed) return;
    revealedAt.current = Date.now();
    setRevealed(true); setPeek(false); setFlips((n) => n + 1);
  }, [card, revealed]);

  const togglePeek = useCallback(() => {
    if (!revealed) return;
    setPeek((p) => !p); setFlips((n) => n + 1);
  }, [revealed]);

  const pushUndo = (entry: UndoEntry, text: string) => {
    undoStack.current = [...undoStack.current.slice(-19), entry];
    setSnack({ text, id: Date.now() });
  };

  const settle = useCallback((resetFlip = true) => {
    if (resetFlip) { setRevealed(false); setPeek(false); }
    setChosen(null);
  }, []);

  const doRate = useCallback((rating: ReviewRating, via: { dir?: 1 | -1; fromX?: number; fromR?: number } = {}) => {
    if (!card || !state || !revealed || busy.current) return;
    if (Date.now() - revealedAt.current < REVEAL_GUARD_MS) return;
    busy.current = true;
    const hold = reduced || via.fromX !== undefined ? 0 : CHOSEN_HOLD_MS;
    setChosen(rating);
    if (!reduced) navigator.vibrate?.(8);
    window.setTimeout(() => {
      const t = Date.now();
      activeMs.current += Math.min(t - lastTick.current, 60000);
      lastTick.current = t;
      const when = new Date();
      const siblings = allCards.filter((c) => c.sourceBlockId && c.sourceBlockId === card.sourceBlockId && c.flashcardId !== card.flashcardId);
      const patch: Record<string, CardState | undefined> = { [card.flashcardId]: states[card.flashcardId] };
      const next: Record<string, CardState | undefined> = { [card.flashcardId]: applyRating(state, rating, when) };
      for (const sib of siblings) {
        patch[sib.flashcardId] = states[sib.flashcardId];
        next[sib.flashcardId] = { ...stateOf(states, sib.flashcardId), buriedUntil: endOfDay(when) };
      }
      const interval = previews?.[rating] ?? "";
      useDeck.getState().putMany(next);
      pushUndo({ patch, cardId: card.flashcardId, rating, ownCard: !card.sample }, `${LABEL[rating]}${interval ? ` · back in ${interval}` : ""}`);
      reviewedRef.current += 1;
      if (!card.sample) ownReviewedRef.current += 1;
      setReviewed((n) => n + 1);
      if (rating === 1) setAgain((n) => n + 1);
      setPinned(null);
      const dir = via.dir ?? (rating <= 2 ? -1 : 1);
      setLeaving({ card, dir, fromX: via.fromX ?? 0, fromR: via.fromR ?? 0, id: t });
      window.setTimeout(() => setLeaving((l) => (l && l.id === t ? null : l)), GHOST_MS);
      setSerial((n) => n + 1);
      settle();
      busy.current = false;
    }, hold);
  }, [card, state, revealed, reduced, allCards, states, previews, settle]);

  const undo = useCallback(() => {
    const entry = undoStack.current.pop();
    if (!entry || busy.current) return;
    useDeck.getState().putMany(entry.patch);
    if (entry.rating) {
      reviewedRef.current = Math.max(0, reviewedRef.current - 1);
      if (entry.ownCard) ownReviewedRef.current = Math.max(0, ownReviewedRef.current - 1);
      setReviewed((n) => Math.max(0, n - 1));
      if (entry.rating === 1) setAgain((n) => Math.max(0, n - 1));
    }
    setPinned(entry.cardId);
    setLeaving(null); setSerial((n) => n + 1); settle();
    setSnack(null);
    announce.current = "Undone";
  }, [settle]);

  /** Bury is a real, undoable change, not a rating. */
  const bury = () => {
    if (!card || !state) return;
    useDeck.getState().put(card.flashcardId, { ...state, buriedUntil: endOfDay(new Date()) });
    pushUndo({ patch: { [card.flashcardId]: states[card.flashcardId] }, cardId: card.flashcardId }, "Buried until tomorrow");
    setSerial((n) => n + 1); settle();
  };
  const askAbout = () => {
    if (!card) return;
    askVidya({
      source: "note", title: "Flashcard", docId: card.docId,
      text: `Question: ${card.front}\nAnswer: ${card.back}`,
      prompt: `Help me understand this flashcard.\nQuestion: ${card.front}\nAnswer: ${card.back}`,
    });
  };

  /* -------------------------------------------------------------- keyboard */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const onControl = Boolean(target?.closest("button, a, [role='menuitem']"));
      const key = event.key;
      if (key === "z" || key === "Z") { event.preventDefault(); undo(); return; }
      if (!card) return;
      const activate = event.code === "Space" || key === "Enter";
      if (!revealed) {
        if (activate && !onControl) { event.preventDefault(); reveal(); }
        return;
      }
      if (key === "f" || key === "F") { event.preventDefault(); togglePeek(); return; }
      if (activate && !onControl) { event.preventDefault(); doRate(3); return; }
      if (["1", "2", "3", "4"].includes(key)) { event.preventDefault(); doRate(Number(key) as ReviewRating); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, revealed, reveal, togglePeek, doRate, undo]);

  // Focus follows the step: Good after reveal, Show answer after a rating.
  useEffect(() => {
    if (revealed && !peek) goodRef.current?.focus({ preventScroll: true });
  }, [revealed, peek]);
  useEffect(() => {
    if (serial > 0 && !revealed && document.activeElement === document.body) showRef.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [serial, revealed]);

  useEffect(() => {
    if (!snack) return;
    const t = window.setTimeout(() => setSnack((s) => (s && s.id === snack.id ? null : s)), SNACK_MS);
    return () => window.clearTimeout(t);
  }, [snack]);

  // Study log: minutes of real card time, once, at the end of the session or on leaving.
  const finish = useCallback(() => {
    if (logged.current || reviewedRef.current === 0) return;
    logged.current = true;
    activeMs.current += Math.min(Date.now() - lastTick.current, 60000);
    logStudy(Math.max(activeMs.current / 60000, 0.1), "cards");
  }, []);
  useEffect(() => {
    if (card || reviewed === 0) return;
    finish();
    // On-time work (D23): the session left nothing due today anywhere in the deck.
    if (dueCount() === 0 && ownReviewedRef.current > 0) awardOnTime(`review:${isoDay()}`);
  }, [card, reviewed, finish]);
  useEffect(() => () => finish(), [finish]);

  const swipeRef = useSwipe<HTMLDivElement>({
    enabled: showBack && !leaving,
    watch: `${card?.flashcardId}:${serial}`,
    reducedMotion: reduced,
    onCommit: (direction, fromX, fromR) => doRate(direction === "good" ? 3 : 1, { dir: direction === "good" ? 1 : -1, fromX, fromR }),
  });

  /* ----------------------------------------------------------------- views */
  const snackEl = snack && (
    <div className="review-snack" role="status" key={snack.id}>
      <span>{snack.text}</span>
      <button type="button" onClick={undo}>Undo <kbd className="text-xs font-normal no-underline">Z</kbd></button>
    </div>
  );

  if (!card || !state || !previews) {
    const accuracy = reviewed ? Math.round(((reviewed - again) / reviewed) * 100) : 0;
    const upcoming = nextDue(scoped, states);
    const noCards = scoped.length === 0;
    const where = scopeLabel ?? "now";
    const title = reviewed > 0 ? "Deck clear for today"
      : noCards ? (scopeLabel ? `No cards in ${scopeLabel} yet` : "No cards yet")
        : scopeLabel ? `Nothing due for ${scopeLabel}` : "Nothing due right now";
    const body = reviewed > 0
      ? `${reviewed} card${reviewed === 1 ? "" : "s"} reviewed · ${accuracy}% recalled first time.`
      : noCards ? "Cards you make in a note show up here. Type :: after a line, or use Make flashcard."
        : upcoming ? `Your next card in ${scopeLabel ?? "your deck"} comes back in ${humanise(upcoming)}.`
          : `Nothing in ${where === "now" ? "your deck" : where} needs review.`;
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-[560px] items-center justify-center px-4">
        <div className="grid justify-items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] px-8 py-14 text-center shadow-[var(--shadow-sm)]">
          <span className="grid size-14 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
            <Sparkles size={26} aria-hidden />
          </span>
          <h1 className="font-display m-0 text-2xl font-bold tracking-tight text-[var(--ink)]">{title}</h1>
          <p className="m-0 max-w-[38ch] text-[14px] text-[var(--muted)]">{body}</p>
          {reviewed > 0 && <p className="m-0 text-[13px] text-[var(--muted)]">Saved on this device</p>}
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            {filter.skillId && <Link to={`/app/practice?skill=${filter.skillId}`}><Button>Practise {scopeLabel ?? "this topic"}</Button></Link>}
            {scopedBy && <Link to={reviewHref()}><Button variant="secondary">Review all cards</Button></Link>}
            <Link to="/app/home"><Button variant={filter.skillId || scopedBy ? "secondary" : "primary"}>Back to today</Button></Link>
          </div>
        </div>
        {snackEl}
      </div>
    );
  }

  const leechWarning = state.lapses >= LEECH_THRESHOLD / 2;
  const pct = Math.round((reviewed / (reviewed + queue.length)) * 100);
  const pulse = flips > 0 ? `pulse-${flips % 2}` : "";
  const deckName = card.sample ? "Sample cards" : card.docTitle ?? "Mastery";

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
            role="progressbar" aria-label="Cards done this session" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
            className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--line-strong)]"
          >
            <span className="block h-full rounded-full bg-[var(--primary)] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
          </div>
          <Menu label="More actions" align="end" trigger={() => (
            <span className="grid size-11 place-items-center rounded-[10px] text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]"><MoreHorizontal size={20} aria-hidden /></span>
          )}>
            <MenuItem onClick={bury}><EyeOff size={15} aria-hidden /> Bury until tomorrow</MenuItem>
            <MenuItem onClick={askAbout}><HelpCircle size={15} aria-hidden /> Ask VIDYA about this card</MenuItem>
          </Menu>
        </div>
      </header>

      <main className="practice-stage">
        <p className="m-0 flex flex-wrap items-center gap-x-2 text-[13px] text-[var(--muted)]" aria-label="Cards remaining by queue">
          <span>{counts.newCards} new</span><span aria-hidden>·</span>
          <span>{counts.learning} learning</span><span aria-hidden>·</span>
          <span>{counts.review} to review</span>
          <span className="ml-auto max-w-[45%] truncate">{deckName}</span>
        </p>

        {leechWarning && (
          <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] bg-[var(--developing-soft)] px-4 py-3">
            <HelpCircle size={17} className="flex-shrink-0 text-[var(--ink)]" aria-hidden />
            <p className="m-0 flex-1 text-[14px] text-[var(--ink)]">This one keeps slipping. Try re-reading the note, then come back to it.</p>
          </div>
        )}

        <div className="flip-stage">
          {queue.length > 1 && <div className="flip-next" aria-hidden />}
          {leaving && (
            <div
              className="flip flip-ghost is-flipped" aria-hidden {...inert(true)}
              style={{ "--dir": leaving.dir, "--from-x": `${leaving.fromX}px`, "--from-r": `${leaving.fromR}deg` } as React.CSSProperties}
            >
              <Faces card={leaving.card} showBack />
            </div>
          )}
          <div
            key={`${card.flashcardId}:${serial}`}
            ref={swipeRef}
            data-testid="flip"
            className={cx("flip", showBack && "is-flipped", showBack ? "is-open" : "is-closed", pulse, serial > 0 && "flip--enter")}
            onClick={() => { if (!revealed) reveal(); }}
          >
            <Faces
              card={card} showBack={showBack} peeking={revealed && peek}
              onShowAnswer={togglePeek} onShowQuestion={showBack ? togglePeek : undefined}
            />
            <span className="flip__swipe flip__swipe--again" aria-hidden>Again · {previews[1]}</span>
            <span className="flip__swipe flip__swipe--good" aria-hidden>Good · {previews[3]}</span>
          </div>
        </div>
        <div role="status" aria-live="polite" className="sr-only">{showBack ? `Answer: ${card.back}${card.backLatex ? `. ${card.backLatex}` : ""}` : ""}</div>
      </main>
      {snackEl}

      {/* Docked action area: one thing to do at a time, always under the thumb. */}
      <div className="sticky bottom-0 z-10 border-t border-[var(--line)] bg-[var(--bg)] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="mx-auto w-full max-w-[640px]">
          {revealed ? (
            <div role="group" aria-label="How well did you recall it? Each button shows when the card returns." className="rate-grid">
              {RATINGS.map(({ rating, label }) => (
                <button
                  key={rating}
                  ref={rating === 3 ? goodRef : undefined}
                  type="button"
                  onClick={() => doRate(rating)}
                  style={{ "--i": rating - 1 } as React.CSSProperties}
                  className={cx("rate-btn", rating === 3 && "rate-btn--good", chosen === rating && "is-chosen")}
                >
                  <strong className="text-[14px] font-semibold">{label}</strong>
                  <span className="text-[13px] tabular-nums text-[var(--muted)]">{previews[rating]}</span>
                  <kbd className="hidden text-xs text-[var(--muted)] min-[760px]:inline">{rating}</kbd>
                </button>
              ))}
            </div>
          ) : (
            <div ref={showRef}>
              <Button onClick={reveal} className="h-12! w-full gap-2.5 text-base">
                Show answer
                <kbd className="hidden rounded border border-white/50 px-1.5 py-0.5 text-xs font-semibold min-[760px]:inline">Space</kbd>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
