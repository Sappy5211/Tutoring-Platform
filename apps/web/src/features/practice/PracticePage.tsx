import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import {
  ArrowRight, BookOpen, Bot, Check, ChevronRight, Clock3, Lightbulb,
  MessageSquareText, Send, Sparkles, X,
} from "lucide-react";
import katex from "katex";
import { MathInput, sourceToLatex } from "@vidya/math-input";
import type { AttemptEvent, Question } from "@vidya/contracts";
import { Button, IconButton } from "@vidya/ui";
import { services } from "../../lib/services";
import { initialPracticeState, maxAttemptsFor, practiceReducer } from "./reducer";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const textLink = "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-1 text-[14px] text-[var(--muted)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

function MathDisplay({ value }: { value: string }) {
  return (
    <span
      className="math-render block overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: katex.renderToString(value, { throwOnError: false, displayMode: true }) }}
    />
  );
}

export function PracticePage() {
  const questions = useLoaderData() as Question[];
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(practiceReducer, undefined, initialPracticeState);
  const [comment, setComment] = useState("");
  const [commentState, setCommentState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const question = questions[state.index % questions.length]!;
  const maxAttempts = maxAttemptsFor(question);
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
    services.grading.grade(question, state.answer).then(async (result) => {
      if (!active) return;
      window.clearTimeout(delayed); window.clearTimeout(timeout);
      const isFirst = state.attemptNumber === 1;
      const tooFast = Date.now() - state.startedAt < 2500;
      const masteryEvidence = !isFirst || tooFast ? "excluded" : result.isCorrect && !state.hintBeforeFirstAttempt ? "positive" : "negative";
      const event: AttemptEvent = { eventId: crypto.randomUUID(), studentId: "student-1", itemType: "practice_question", questionId: question.questionId, skillIds: [question.skillId], isCorrect: result.isCorrect, gradingMethod: result.gradingMethod, rawAnswer: state.answer, timeToAnswerMs: Date.now() - state.startedAt, hintsUsed: state.hintsShown, maxHintLevelReached: state.hintsShown, hintBeforeFirstAttempt: state.hintBeforeFirstAttempt, solutionViewed: false, solutionStepsRevealed: 0, attemptNumber: state.attemptNumber, masteryEvidence, exclusionReason: !isFirst ? "subsequent_attempt" : tooFast ? "too_fast" : undefined, selectionPolicy: "graph_frontier", selectionPropensity: 1 / questions.length, policyVersion: "mock-frontier-v1", clientTs: new Date().toISOString(), serverTs: new Date().toISOString() };
      await services.repository.saveAttempt(event);
      dispatch({ type: "GRADE", result, maxAttempts });
    }).catch(() => dispatch({ type: "FAIL" }));
    return () => { active = false; window.clearTimeout(delayed); window.clearTimeout(timeout); };
  }, [state.status]);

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
    if (state.index + 1 >= questions.length) navigate("/app/practice/complete");
    else { setComment(""); setCommentState("idle"); setStepsOpen(false); dispatch({ type: "NEXT" }); }
  };

  const answerLatex = useMemo(() => (question.staticPrefixLatex ?? "") + sourceToLatex(question.answerExpression), [question]);
  const answerHtml = useMemo(() => katex.renderToString(answerLatex, { throwOnError: false }), [answerLatex]);

  const sessionDone = (index: number) => index < state.index || (index === state.index && resolved);
  const showSteps = stepsOpen && resolved;

  return (
    <div className="practice-page">
      <header className="session-bar">
        <div className="session-bar__inner">
          <IconButton label="Exit practice" onClick={() => navigate("/app/home")} className="size-11! flex-shrink-0">
            <X size={20} />
          </IconButton>
          <ol className="session-progress" aria-label={`Question ${state.index + 1} of ${questions.length}`}>
            {questions.map((item, index) => (
              <li key={item.questionId} data-state={sessionDone(index) ? "done" : index === state.index ? "current" : "todo"} />
            ))}
          </ol>
          <Button variant="ghost" size="sm" className="h-11! flex-shrink-0 text-[var(--muted)]" onClick={() => navigate("/app/home")}>
            Later
          </Button>
        </div>
      </header>

      <main className="practice-stage">
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 min-w-0 truncate text-[13px] text-[var(--muted)]">
            {question.skillTitle}{state.attemptNumber > 1 && !resolved ? ` · Attempt ${Math.min(state.attemptNumber, maxAttempts)} of ${maxAttempts}` : ""}
          </p>
          <button type="button" onClick={() => navigate(`/app/topic/${question.skillId}`)} className={textLink}>
            <BookOpen size={15} aria-hidden /> Read notes
          </button>
        </div>

        <div className="question-prompt">
          <p>{question.prompt}</p>
          {question.promptLatex && <div className="mt-3"><MathDisplay value={question.promptLatex} /></div>}
        </div>

        {!resolved && (
          <button type="button" onClick={() => window.dispatchEvent(new Event("vidya:open-ai"))} className={cx(textLink, "-mt-3 self-start")}>
            <Bot size={15} aria-hidden /> Ask VIDYA about this question
          </button>
        )}

        <MathInput
          value={state.answer}
          onChange={(value) => dispatch({ type: "ANSWER", value })}
          staticPrefix={question.staticPrefixLatex}
          disabled={isChecking || resolved || state.status === "pending_review"}
          hideKeyboard={resolved || state.status === "pending_review"}
          actions={!resolved && state.status !== "pending_review" ? (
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
                  <p className="m-0 min-w-0 text-[14px] text-[var(--ink)]"><strong className="font-semibold">Not quite.</strong> {state.feedback}</p>
                  {state.hintsShown < 2 && (
                    <button type="button" onClick={() => dispatch({ type: "SHOW_HINT" })} className={cx(textLink, "flex-shrink-0 font-semibold text-[var(--ink)]")}>
                      <Lightbulb size={15} aria-hidden /> Hint {state.hintsShown + 1}
                    </button>
                  )}
                </div>
              )}
              <Button className="h-12! w-full text-base" onClick={() => dispatch({ type: "SUBMIT" })} loading={isChecking} disabled={!state.answer.trim()}>
                {state.status === "grading_delayed" ? "Still checking…" : "Check answer"}
              </Button>
            </div>
          ) : undefined}
        />

        {state.status === "pending_review" && (
          <p role="status" className="m-0 flex items-center gap-2 text-[14px] text-[var(--muted)]">
            <Clock3 size={16} aria-hidden /> Submitted for checking. We will update this question when the result is ready.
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
        <div role="status" className={cx("feedback-sheet", state.outcome === "correct" ? "feedback-sheet--correct" : "feedback-sheet--wrong")}>
          <div className="feedback-sheet__inner">
            {state.outcome === "correct" ? (
              <>
                <h2 className="flex items-center gap-2"><Check size={20} aria-hidden className="text-[var(--secure)]" /> Correct</h2>
                <p>{state.feedback || "Your answer is equivalent, even if it is written differently."}</p>
              </>
            ) : (
              <>
                <h2 className="flex flex-wrap items-baseline gap-x-2">
                  <span>Not quite. The answer is</span>
                  <span dangerouslySetInnerHTML={{ __html: answerHtml }} />
                </h2>
                <p>{state.feedback || "Compare each step with your attempt."}</p>
              </>
            )}
            <div className="grid gap-2" ref={continueRef}>
              {!stepsOpen && (
                <Button variant="secondary" className="h-11! w-full" onClick={openSteps}>Show steps</Button>
              )}
              <Button data-continue="" className="h-12! w-full text-base" onClick={next}>
                {state.index + 1 === questions.length ? "Finish session" : "Continue"} <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PracticeComplete() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[640px] flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
        <Sparkles size={34} aria-hidden />
      </span>
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--primary)]">Session complete</span>
      <h1 className="font-display m-0 text-[32px] font-bold tracking-tight text-[var(--ink)] sm:text-[40px]">
        You stayed with the method.
      </h1>
      <p className="m-0 max-w-[46ch] text-[15px] leading-relaxed text-[var(--muted)]">
        Three questions reviewed. The useful part is that you now know exactly what to practise next.
      </p>
      <div className="mt-1 flex w-full max-w-[420px] gap-3">
        <div className="grid flex-1 gap-1 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3 py-4">
          <strong className="text-[22px] font-bold text-[var(--ink)]">3</strong>
          <span className="text-xs text-[var(--muted)]">questions</span>
        </div>
        <div className="grid flex-1 gap-1 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3 py-4">
          <strong className="text-[22px] font-bold text-[var(--ink)]">1</strong>
          <span className="text-xs text-[var(--muted)]">hint used</span>
        </div>
        <div className="grid flex-1 gap-1 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-3 py-4">
          <strong className="text-[22px] font-bold text-[var(--ink)]">12m</strong>
          <span className="text-xs text-[var(--muted)]">focused time</span>
        </div>
      </div>
      <Button onClick={() => navigate("/app/home")} className="mt-2">Back to today’s plan</Button>
    </div>
  );
}
