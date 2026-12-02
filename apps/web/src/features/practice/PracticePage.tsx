import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Link, useLoaderData, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight, BookOpen, Bot, Check, ChevronRight, Clock3, Lightbulb,
  MessageSquareText, Send, Sparkles, X,
} from "lucide-react";
import katex from "katex";
import { MathInput, sourceToLatex } from "@vidya/math-input";
import type { AttemptEvent } from "@vidya/contracts";
import { Button, IconButton } from "@vidya/ui";
import { services } from "../../lib/services";
import { FIXTURE_TODAY } from "@vidya/fixtures";
import { logStudy, isoDay } from "../../lib/studyLog";
import { awardOnTime } from "../../lib/points";
import { askVidya } from "../ai/askVidya";
import { NumberLine, VisualView } from "../visuals";
import { answerText, type PracticeQuestion } from "./content";
import { gradeQuestion } from "./grade";
import "./practice.css";
import {
  filterBySkill, formatDuration, initialPracticeState, maxAttemptsFor, parseMode, practiceReducer, reasonFor,
  recordResult, summarise, weakestSkill, type QuestionResult,
} from "./reducer";
import { clearActive, loadActive, loadFinished, saveActive, saveFinished, sessionKey } from "./session";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const textLink = "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-1 text-[14px] text-[var(--muted)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

/** Motion #9: the stroke draws itself (pathLength 24, 300ms) just after the sheet lands. No shake. */
function ResultIcon({ kind }: { kind: "correct" | "wrong" }) {
  return (
    <svg className={`result-icon result-icon--${kind}`} width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path pathLength={24} d={kind === "correct" ? "M5 12.5l4.5 4.5L19 7.5" : "M7 7l10 10M17 7L7 17"} />
    </svg>
  );
}

function MathDisplay({ value }: { value: string }) {
  return (
    <span
      className="math-render block overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: katex.renderToString(value, { throwOnError: false, displayMode: true }) }}
    />
  );
}

function ChoiceList({ question, value, onChange, locked, resolved }: { question: PracticeQuestion; value: string; onChange: (v: string) => void; locked: boolean; resolved: boolean }) {
  const options = question.options ?? [];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = options.findIndex((o) => o.optionId === value);
  const move = (e: React.KeyboardEvent, to: number) => { e.preventDefault(); const i = (to + options.length) % options.length; onChange(options[i]!.optionId); refs.current[i]?.focus(); };
  return (
    <div role="radiogroup" aria-label="Choose one answer" className="choice-list">
      {options.map((o, i) => {
        const checked = o.optionId === value;
        const isKey = resolved && o.optionId === question.answerExpression;
        const isMiss = resolved && checked && !isKey;
        return (
          <button
            key={o.optionId} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={checked} disabled={locked}
            tabIndex={checked || (selected < 0 && i === 0) ? 0 : -1}
            data-state={isKey ? "key" : isMiss ? "miss" : checked ? "picked" : "idle"}
            onClick={() => onChange(o.optionId)}
            onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") move(e, i + 1); else if (e.key === "ArrowUp" || e.key === "ArrowLeft") move(e, i - 1); }}
            className="choice"
          >
            <span className="choice__letter" aria-hidden>{String.fromCharCode(65 + i)}</span>
            <span className="choice__label">{o.label}</span>
            {isKey && <span className="choice__tag"><Check size={14} aria-hidden /> Correct answer</span>}
            {isMiss && <span className="choice__tag">Your answer</span>}
          </button>
        );
      })}
    </div>
  );
}

export function PracticePage() {
  const allQuestions = useLoaderData() as PracticeQuestion[];
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const mode = parseMode(params.get("mode"));
  const skillParam = mode === "practice" ? params.get("skill") : null;
  const { questions, filtered, missing } = useMemo(() => filterBySkill(allQuestions, skillParam), [allQuestions, skillParam]);
  const key = sessionKey(mode, filtered ? skillParam : null);
  const saved = useMemo(() => loadActive(key, questions.length), [key, questions.length]);
  const [resumed, setResumed] = useState(Boolean(saved && saved.index > 0));
  const [results, setResults] = useState<QuestionResult[]>(saved?.results ?? []);
  const [confirmExit, setConfirmExit] = useState(false);
  const [state, dispatch] = useReducer(practiceReducer, undefined, () => initialPracticeState(saved?.index ?? 0, mode));
  const hintsAllowed = mode === "practice";
  const [comment, setComment] = useState("");
  const [commentState, setCommentState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const question = questions[state.index % questions.length]! as PracticeQuestion;
  const maxAttempts = maxAttemptsFor(question, mode);
  const isChecking = state.status === "submitting" || state.status === "grading_delayed";
  const resolved = state.status === "resolved";
  const [stepsOpen, setStepsOpen] = useState(false);
  const continueRef = useRef<HTMLDivElement>(null);
  const solutionSteps = useMemo(() => question.workedSolution.slice(0, state.revealedSteps), [question, state.revealedSteps]);

  useEffect(() => {
    if (state.status !== "submitting") return;
    const delayed = window.setTimeout(() => dispatch({ type: "DELAYED" }), 1500);
    const timeout = window.setTimeout(() => dispatch({ type: "FAIL" }), 8000);
    let active = true;
    gradeQuestion(question, state.answer).then(async (result) => {
      if (!active) return;
      window.clearTimeout(delayed); window.clearTimeout(timeout);
      const isFirst = state.attemptNumber === 1;
      const tooFast = Date.now() - state.startedAt < 2500;
      const masteryEvidence = !isFirst || tooFast ? "excluded" : result.isCorrect && !state.hintBeforeFirstAttempt ? "positive" : "negative";
      const event: AttemptEvent = { eventId: crypto.randomUUID(), studentId: "student-1", itemType: mode === "practice" ? "practice_question" : mode, questionId: question.questionId, skillIds: [question.skillId], isCorrect: result.isCorrect, gradingMethod: result.gradingMethod, rawAnswer: state.answer, timeToAnswerMs: Date.now() - state.startedAt, hintsUsed: state.hintsShown, maxHintLevelReached: state.hintsShown, hintBeforeFirstAttempt: state.hintBeforeFirstAttempt, solutionViewed: false, solutionStepsRevealed: 0, attemptNumber: state.attemptNumber, masteryEvidence, exclusionReason: !isFirst ? "subsequent_attempt" : tooFast ? "too_fast" : undefined, selectionPolicy: mode === "diagnostic" ? "diagnostic" : "graph_frontier", selectionPropensity: 1 / questions.length, policyVersion: "mock-frontier-v1", clientTs: new Date().toISOString(), serverTs: new Date().toISOString() };
      await services.repository.saveAttempt(event);
      dispatch({ type: "GRADE", result, maxAttempts });
    }).catch(() => dispatch({ type: "FAIL" }));
    return () => { active = false; window.clearTimeout(delayed); window.clearTimeout(timeout); };
  }, [state.status]);

  useEffect(() => {
    if (!resolved || !state.outcome) return;
    setResults((prev) => recordResult(prev, {
      questionId: question.questionId, skillId: question.skillId, skillTitle: question.skillTitle,
      correct: state.outcome === "correct", firstTryCorrect: state.outcome === "correct" && state.attemptNumber === 1,
      attempts: state.attemptNumber, hintsUsed: state.hintsShown, timeMs: Math.max(0, Date.now() - state.startedAt),
    }));
  }, [resolved]);
  useEffect(() => { saveActive({ key, index: state.index, results }); }, [key, state.index, results]);
  useEffect(() => { if (resolved) continueRef.current?.querySelector<HTMLButtonElement>("[data-continue]")?.focus(); }, [resolved]);
  const openSteps = () => { setStepsOpen(true); if (state.revealedSteps === 0) dispatch({ type: "SHOW_STEP", total: question.workedSolution.length }); };

  const submitComment = async () => {
    if (!comment.trim()) return; setCommentState("sending");
    try {
      await services.repository.saveQuestionComment({ commentId: crypto.randomUUID(), studentId: "student-1", questionId: question.questionId, attemptEventId: `latest-${question.questionId}`, body: comment, createdAt: new Date().toISOString(), status: "open" });
      setCommentState("sent");
    } catch { setCommentState("failed"); }
  };

  const next = () => {
    if (state.index + 1 >= questions.length) {
      saveFinished({ mode, skillId: filtered ? skillParam : null, finishedAt: new Date().toISOString(), results });
      logStudy(results.reduce((t, r) => t + r.timeMs, 0) / 60000, "practice", { questions: results.length });
      // On-time work (D23): finishing practice on a day that has a planned study block in Calendar.
      void services.repository.getCalendarEvents().then((events) => {
        const days = new Set([isoDay(), FIXTURE_TODAY]);
        const block = events.find((e) => e.kind === "study" && days.has(e.date.slice(0, 10)));
        if (block) awardOnTime(`block:${block.id}`);
      }).catch(() => { /* Calendar unreadable: no award, nothing breaks */ });
      clearActive();
      navigate(mode === "assessment" ? "/app/assessment/review" : `/app/practice/complete?mode=${mode}`);
    } else { setComment(""); setCommentState("idle"); setStepsOpen(false); dispatch({ type: "NEXT" }); }
  };

  const pickedType = question.type === "mcq" ? "choice" : question.type === "graph_interaction" ? "point" : "typed";
  const answerLatex = useMemo(() => (question.staticPrefixLatex ?? "") + sourceToLatex(question.answerExpression), [question]);
  const answerHtml = useMemo(() => (pickedType === "typed" ? katex.renderToString(answerLatex, { throwOnError: false }) : ""), [answerLatex, pickedType]);

  const hasProgress = state.index > 0 || results.length > 0 || Boolean(state.answer.trim()) || state.attemptNumber > 1;
  const exitTo = mode === "practice" ? "/app/learn" : `/app/${mode}`;
  const requestExit = () => { if (hasProgress) setConfirmExit(true); else { clearActive(); navigate(exitTo); } };
  const startOver = () => { clearActive(); setResults([]); setResumed(false); setComment(""); setCommentState("idle"); setStepsOpen(false); dispatch({ type: "RESTART", mode }); };

  const sessionDone = (index: number) => index < state.index || (index === state.index && resolved);
  const showSteps = stepsOpen && resolved;

  return (
    <div className="practice-page">
      <header className="session-bar">
        <div className="session-bar__inner">
          <IconButton label={`Exit ${mode === "practice" ? "practice" : mode}`} onClick={requestExit} className="size-11! flex-shrink-0">
            <X size={20} />
          </IconButton>
          <ol className="session-progress" aria-label={`Question ${state.index + 1} of ${questions.length}`}>
            {questions.map((item, index) => (
              <li key={item.questionId} data-state={sessionDone(index) ? "done" : index === state.index ? "current" : "todo"}><span aria-hidden>{index + 1}</span></li>
            ))}
          </ol>
          <span className="session-count" aria-hidden>{state.index + 1} / {questions.length}</span>
          <Button variant="ghost" size="sm" className="h-11! flex-shrink-0 text-[var(--muted)]" onClick={requestExit}>
            Later
          </Button>
        </div>
      </header>

      <main className="practice-stage">
        {(resumed || missing) && (
          <p role="status" className="m-0 flex flex-wrap items-center gap-x-3 text-[13px] text-[var(--muted)]">
            {missing
              ? "No questions for this topic yet, so this is mixed practice."
              : <>Picked up at question {state.index + 1} of {questions.length}.</>}
            {resumed && <button type="button" onClick={startOver} className={cx(textLink, "min-h-11 underline")}>Start over</button>}
          </p>
        )}
        {mode !== "practice" && !resolved && (
          <p className="m-0 text-[13px] text-[var(--muted)]">
            {mode === "assessment" ? "Assessment" : "Diagnostic"} · one attempt, no hints. {mode === "assessment" ? "Your results are shown at the end." : "This sets your starting point."}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 min-w-0 truncate text-[13px] text-[var(--muted)]">
            {question.skillCode ? <span className="skill-code">{question.skillCode}</span> : null}{question.skillTitle}{state.attemptNumber > 1 && !resolved ? ` · Attempt ${Math.min(state.attemptNumber, maxAttempts)} of ${maxAttempts}` : ""}
          </p>
          {hintsAllowed && (
            <button type="button" onClick={() => navigate(`/app/topic/${question.skillId}`)} className={textLink}>
              <BookOpen size={15} aria-hidden /> Read notes
            </button>
          )}
        </div>

        <div className="question-prompt">
          <p>{question.prompt}</p>
          {question.promptLatex && <div className="mt-3"><MathDisplay value={question.promptLatex} /></div>}
        </div>
        {question.visual && <VisualView visual={question.visual} />}

        {!resolved && hintsAllowed && (
          <button type="button" onClick={() => askVidya({
            source: "question", title: question.skillTitle, text: question.prompt, questionId: question.questionId, skillId: question.skillId,
            prompt: `Help me with this question without giving away the answer: ${question.prompt}`,
          })} className={cx(textLink, "-mt-3 self-start")}>
            <Bot size={15} aria-hidden /> Ask VIDYA about this question
          </button>
        )}

        {(() => {
          const locked = isChecking || resolved || state.status === "pending_review";
          const checkActions = !resolved && state.status !== "pending_review" ? (

            <div className="grid gap-2">
              {state.status === "grading_delayed" && (
                <p role="status" className="m-0 flex items-center gap-2 text-[13px] text-[var(--muted)]">
                  <Clock3 size={16} aria-hidden /> Still checking your working. Algebra can take a few seconds.
                </p>
              )}
              {state.status === "grading_failed" && (
                <div role="alert" className="grid gap-2 rounded-[12px] bg-[var(--surface-soft)] p-3">
                  <p className="m-0 text-[14px] text-[var(--ink)]"><strong className="font-semibold">This is taking longer than expected.</strong> Your answer is safe.</p>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="h-11! flex-1" onClick={() => dispatch({ type: "SUBMIT" })}>Retry</Button>
                    <Button variant="ghost" className="h-11! flex-1" onClick={() => dispatch({ type: "CONTINUE_PENDING" })}>Continue without waiting</Button>
                  </div>
                </div>
              )}
              {state.status === "incorrect_retry" && (
                <div role="status" className="flex items-center justify-between gap-3 rounded-[12px] bg-[var(--developing-soft)] px-3 py-2.5">
                  <p className="m-0 min-w-0 text-[14px] text-[var(--ink)]"><strong className="font-semibold">Not quite.</strong> Check your answer and try again.</p>
                  {hintsAllowed && state.hintsShown < 2 && (
                    <button type="button" onClick={() => dispatch({ type: "SHOW_HINT" })} className={cx(textLink, "flex-shrink-0 font-semibold text-[var(--ink)]")}>
                      <Lightbulb size={15} aria-hidden /> Hint {state.hintsShown + 1}
                    </button>
                  )}
                </div>
              )}
              <Button className="check-btn h-12! w-full text-base" onClick={() => dispatch({ type: "SUBMIT" })} loading={isChecking} disabled={!state.answer.trim()}>
                {state.status === "grading_delayed" ? "Still checking…" : "Check answer"}
              </Button>
            </div>
          ) : undefined;
          if (pickedType === "choice") return (
            <div className="grid gap-3">
              <ChoiceList question={question} value={state.answer} onChange={(value) => dispatch({ type: "ANSWER", value })} locked={locked} resolved={resolved} />
              {checkActions && <div className="math-input__dock">{checkActions}</div>}
            </div>
          );
          if (pickedType === "point" && question.line) {
            const num = state.answer.trim() === "" ? null : Number(state.answer);
            return (
              <div className="grid gap-3">
                <NumberLine
                  visual={question.line} value={num} disabled={locked}
                  onChange={(v) => dispatch({ type: "ANSWER", value: String(v) })}
                  state={resolved ? (state.outcome === "correct" ? "correct" : "wrong") : null}
                />
                {checkActions && <div className="math-input__dock">{checkActions}</div>}
              </div>
            );
          }
          return (
            <MathInput
              value={state.answer}
              onChange={(value) => dispatch({ type: "ANSWER", value })}
              staticPrefix={question.staticPrefixLatex}
              disabled={locked}
              hideKeyboard={resolved || state.status === "pending_review"}
              collapsible
              layers={question.type === "numeric_entry" ? ["Main"] : question.type === "algebraic_expression" ? ["Main", "ABC", "Functions"] : undefined}
              actions={checkActions}
            />
          );
        })()}

        {state.status === "pending_review" && (
          <p role="status" className="m-0 flex items-center gap-2 text-[14px] text-[var(--muted)]">
            <Clock3 size={16} aria-hidden /> Submitted. We’ll update this question when it is checked.
          </p>
        )}

        {!resolved && state.hintsShown > 0 && (
          <div className="grid gap-2">
            {Array.from({ length: state.hintsShown }).map((_, i) => (
              <div key={i} className="rounded-[10px] border-l-4 border-[var(--developing)] bg-[var(--developing-soft)] px-4 py-3">
                <span className="text-xs font-semibold tracking-wide text-[var(--muted)]">Hint {i + 1} of 2</span>
                <p className="m-0 mt-1 text-[14px] leading-relaxed text-[var(--ink)]">{question.hints[i]}</p>
              </div>
            ))}
          </div>
        )}

        {showSteps && (
          <section aria-label="Worked solution" className="grid gap-3">
            <h2 className="font-display m-0 text-[18px] font-semibold text-[var(--ink)]">Worked solution</h2>
            <ol className="m-0 grid list-none gap-0 p-0">
              {solutionSteps.map((step, index) => (
                <li key={step.stepId} className={cx("grid grid-cols-[28px_1fr] gap-3 py-3", index > 0 && "border-t border-[var(--line)]")}>
                  <span className="grid size-7 place-items-center rounded-full bg-[var(--surface-strong)] text-[13px] font-semibold text-[var(--ink)]">{index + 1}</span>
                  <div className="grid gap-2">
                    <p className="m-0 text-[14px] font-semibold text-[var(--ink)]">{step.reason}</p>
                    {step.beforeLatex && <MathDisplay value={step.beforeLatex} />}
                    {step.annotation && <span className="w-fit rounded-[6px] bg-[var(--surface-soft)] px-2 py-1 text-xs font-medium text-[var(--muted)]">{step.annotation}</span>}
                    {step.afterLatex && <MathDisplay value={step.afterLatex} />}
                  </div>
                </li>
              ))}
            </ol>
            {state.revealedSteps < question.workedSolution.length && (
              <Button variant="secondary" className="h-11! w-fit" onClick={() => dispatch({ type: "SHOW_STEP", total: question.workedSolution.length })}>
                Show next step <ChevronRight size={16} />
              </Button>
            )}
            <details className="border-t border-[var(--line)] pt-3">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-[14px] font-medium text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]">
                <MessageSquareText size={16} aria-hidden /> Still unsure? Leave a note for your teacher
              </summary>
              <div className="grid gap-2 pt-2">
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="What part felt confusing?"
                  aria-label="Note for your teacher"
                  className="min-h-[80px] w-full resize-y rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] p-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="secondary" className="h-11!" onClick={submitComment} loading={commentState === "sending"}><Send size={15} /> Send note</Button>
                  {commentState === "sent" && <span role="status" className="text-[13px] text-[var(--secure-text,var(--ink))]">Saved for your teacher</span>}
                  {commentState === "failed" && <span role="status" className="text-[13px] text-[var(--ink)]">Could not send. Try again.</span>}
                </div>
              </div>
            </details>
          </section>
        )}
      </main>

      {resolved && (
        <div role="status" className={cx("feedback-sheet fs", mode !== "practice" ? "" : state.outcome === "correct" ? "feedback-sheet--correct" : "feedback-sheet--wrong")}>
          <div className="feedback-sheet__inner">
            {mode !== "practice" ? (
              <>
                <h2>Answer saved</h2>
                <p>{state.index + 1 === questions.length ? "That was the last question." : "Your result is shown when you finish."}</p>
              </>
            ) : state.outcome === "correct" ? (
              <>
                <h2 className="flex items-center gap-2"><ResultIcon kind="correct" /> Correct</h2>
                <p>{question.workedSolution[0]?.reason ?? question.hints[0] ?? (state.feedback || "Your answer is equivalent, even if it is written differently.")}</p>
              </>
            ) : (
              <>
                <h2 className="flex flex-wrap items-baseline gap-x-2">
                  <ResultIcon kind="wrong" />
                  <span>Not quite. The answer is</span>
                  {pickedType === "typed" ? <span dangerouslySetInnerHTML={{ __html: answerHtml }} /> : <span>{answerText(question)}</span>}
                </h2>
                <p>{reasonFor(question)}</p>
              </>
            )}
            <div className="grid gap-2" ref={continueRef}>
              {hintsAllowed && !stepsOpen && (
                <Button variant="secondary" className="h-11! w-full" onClick={openSteps}>Show steps</Button>
              )}
              <Button data-continue="" className="h-12! w-full text-base" onClick={next}>
                {state.index + 1 === questions.length ? (mode === "practice" ? "Finish session" : "See results") : "Continue"} <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}
      {confirmExit && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-black/40 p-4 sm:place-items-center" onKeyDown={(e) => { if (e.key === "Escape") setConfirmExit(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="exit-title" className="grid w-full max-w-[420px] gap-3 rounded-[16px] bg-[var(--surface)] p-5 shadow-xl">
            <h2 id="exit-title" className="font-display m-0 text-[18px] font-semibold text-[var(--ink)]">Leave {mode === "practice" ? "practice" : mode}?</h2>
            <p className="m-0 text-[14px] text-[var(--muted)]">Your progress is saved on this device. You can pick up at question {state.index + 1} of {questions.length}.</p>
            <Button autoFocus className="h-12! w-full" onClick={() => setConfirmExit(false)}>Keep going</Button>
            <Button variant="secondary" className="h-12! w-full" onClick={() => { setConfirmExit(false); navigate(exitTo); }}>Leave and save</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function PracticeComplete() {
  const [params] = useSearchParams();
  const mode = parseMode(params.get("mode"));
  const finished = useMemo(() => loadFinished(mode), [mode]);
  if (!finished || finished.results.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-[480px] flex-col items-center justify-center gap-3 px-4 py-10 text-center">
        <h1 className="font-display m-0 text-[24px] font-bold text-[var(--ink)]">No finished session yet</h1>
        <p className="m-0 text-[14px] text-[var(--muted)]">Finish a session and your results show up here.</p>
        <Link to="/app/practice"><Button>Start practice</Button></Link>
      </div>
    );
  }
  const sum = summarise(finished.results);
  const weak = weakestSkill(finished.results);
  const stat = (value: string, label: string) => (
    <div className="grid flex-1 gap-1 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3 py-4">
      <strong className="text-[22px] font-bold text-[var(--ink)]">{value}</strong>
      <span className="text-xs text-[var(--muted)]">{label}</span>
    </div>
  );
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[640px] flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
        <Sparkles size={34} aria-hidden />
      </span>
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--primary)]">{mode === "diagnostic" ? "Starting point set" : "Session complete"}</span>
      <h1 className="font-display m-0 text-[28px] font-bold tracking-tight text-[var(--ink)] sm:text-[36px]">
        {sum.correct} of {sum.total} correct
      </h1>
      <p className="m-0 max-w-[46ch] text-[15px] leading-relaxed text-[var(--muted)]">
        {sum.firstTry} right on the first try.{" "}
        {weak ? `Next up: ${weak.skillTitle}.` : "Nothing to fix from this session."}
      </p>
      <div className="mt-1 flex w-full max-w-[420px] gap-3">
        {stat(String(sum.total), sum.total === 1 ? "question" : "questions")}
        {mode === "practice" && stat(String(sum.hints), sum.hints === 1 ? "hint used" : "hints used")}
        {stat(formatDuration(sum.timeMs), "time on questions")}
      </div>
      {sum.missed.length > 0 && (
        <ul className="m-0 grid w-full max-w-[420px] list-none gap-1 p-0 text-left">
          {sum.missed.map((r) => (
            <li key={r.questionId}>
              <Link to={`/app/topic/${r.skillId}`} className={cx(textLink, "w-full justify-between border-b border-[var(--line)] text-[var(--ink)]")}>
                <span>Review: {r.skillTitle}</span><ChevronRight size={16} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex w-full max-w-[420px] flex-col gap-2">
        {weak ? (
          <Link to={`/app/practice?skill=${weak.skillId}`}><Button className="w-full">Practise: {weak.skillTitle}</Button></Link>
        ) : (
          <Link to="/app/practice"><Button className="w-full">Practise again</Button></Link>
        )}
        <Link to="/app/learn" className={cx(textLink, "justify-center")}>Back to Learn</Link>
      </div>
    </div>
  );
}
