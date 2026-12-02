import { ArrowRight, BookOpen, Bot, Check, Copy, Eye, Layers3, Plus, Quote, RotateCcw, Send, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, matchPath, useLocation } from "react-router-dom";
import { Button, IconButton, Toast } from "@vidya/ui";
import { services } from "../../lib/services";
import { setTutorContext, useTutorContext } from "../ai/context";
import { RichText } from "../ai/RichText";
import { suggestionsFor } from "../ai/suggestions";
import type { Citation, TutorAction, TutorContext } from "../ai/types";
import { useNotebookStore } from "../notebook/notebookStore";
import { askCoach, newChat, retryLast, stillStuck, updateAction, useCoachThread, type CoachMessage } from "./coachThread";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";
const DOCK_QUERY = "(min-width: 1440px)";
const DOCK_WIDTH = 400;

function useDocked() {
  return useSyncExternalStore(
    (cb) => { const mq = window.matchMedia(DOCK_QUERY); mq.addEventListener("change", cb); return () => mq.removeEventListener("change", cb); },
    () => window.matchMedia(DOCK_QUERY).matches,
    () => false,
  );
}

/** At >= 1440px the drawer sits beside the page instead of over it: the main column makes room so the
 *  note stays readable and clickable. The Ask button hides while its panel is open. */
const DOCK_CSS = `@media ${DOCK_QUERY} { html[data-tutor-docked] .main-content { padding-right: ${DOCK_WIDTH + 24}px; } html[data-tutor-docked] .ai-fab { display: none; } }
@media (prefers-reduced-motion: no-preference) { html[data-tutor-docked] .main-content { transition: padding-right 200ms ease; } }`;

const SOURCE_LABEL: Record<TutorContext["source"], string> = { note: "From your note", lesson: "From a lesson", question: "From a practice question", topic: "From a topic" };
const KIND_LABEL: Record<Citation["kind"], string> = { "course-note": "Course note", "own-note": "Your note", lesson: "Lesson", question: "Practice question", topic: "Topic", selection: "Your selection" };

function Chip({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx("inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-11", focusRing)}
    >
      {children}
    </button>
  );
}

function ActionRow({ message, action, index, onNavigate, onToast }: { message: CoachMessage; action: TutorAction; index: number; onNavigate: () => void; onToast: (m: string) => void }) {
  const btn = cx("inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-soft)] disabled:cursor-default disabled:opacity-70", focusRing);
  if (action.kind === "card") {
    return (
      <div className="grid gap-2 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-3">
        <div className="text-[12px] font-semibold text-[var(--muted)]">Card</div>
        <div className="text-[13px] text-[var(--ink)]"><strong className="font-semibold">Front.</strong> {action.front}</div>
        <div className="text-[13px] text-[var(--ink)]"><strong className="font-semibold">Back.</strong> {action.back}</div>
        <button
          type="button"
          disabled={action.saved}
          className={cx(btn, "justify-self-start")}
          onClick={() => {
            useNotebookStore.getState().addLessonCard(action.front, action.back);
            updateAction(message.id, index, { saved: true });
            onToast("Saved to From lessons on this device");
          }}
        >
          {action.saved ? <><Check size={14} aria-hidden /> Saved</> : <><Layers3 size={14} aria-hidden /> Save card</>}
        </button>
      </div>
    );
  }
  if (action.kind === "reveal") {
    return action.shown ? (
      <div className="rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-3 text-[13px] text-[var(--ink)]"><strong className="font-semibold">Your notes say:</strong> {action.text}</div>
    ) : (
      <button type="button" className={cx(btn, "justify-self-start")} onClick={() => updateAction(message.id, index, { shown: true })}><Eye size={14} aria-hidden /> Show answer</button>
    );
  }
  if (action.kind === "practice") {
    return <Link to={action.href} onClick={onNavigate} className={cx(btn, "justify-self-start no-underline")}>{action.label}<ArrowRight size={14} aria-hidden /></Link>;
  }
  return (
    <div className="grid gap-2 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-3">
      <strong className="text-[13px] font-semibold text-[var(--ink)]">Want a person to look at this?</strong>
      <p className="text-[13px] leading-relaxed text-[var(--muted)]">Teacher calls can’t be booked in the app yet. Copy this question to ask your teacher or a parent.</p>
      <button type="button" className={cx(btn, "justify-self-start")} onClick={() => { void navigator.clipboard?.writeText(action.question); onToast("Question copied"); }}>
        <Copy size={14} aria-hidden /> Copy question
      </button>
    </div>
  );
}

export function AiCoachDrawer({ open, onClose, prefill = "" }: { open: boolean; onClose: () => void; prefill?: string }) {
  const location = useLocation();
  const docked = useDocked();
  const { messages, stuckCount, streaming, error } = useCoachThread();
  const explicit = useTutorContext();
  const [input, setInput] = useState(prefill);
  const [toast, setToast] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [topicTitle, setTopicTitle] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const threadEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const returnFocus = useRef<HTMLElement | null>(typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null));

  const skillId = matchPath("/app/topic/:skillId", location.pathname)?.params.skillId;
  useEffect(() => {
    setTopicTitle(null);
    if (!skillId) return;
    let cancelled = false;
    void services.repository.getCurriculum().then((curriculum) => {
      const found = curriculum.flatMap((g) => g.chapters.flatMap((c) => c.topics)).find((t) => t.skill.id === skillId);
      if (!cancelled && found) setTopicTitle(found.skill.title);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [skillId]);

  // A quoted selection belongs to the page it came from; drop it when the student moves on.
  useEffect(() => { if (explicit?.pathname && explicit.pathname !== location.pathname) setTutorContext(null); }, [explicit, location.pathname]);

  const path = location.pathname;
  const pageLabel = topicTitle ?? (path.startsWith("/app/practice") ? "This practice question" : path.startsWith("/app/notebook") ? "Your notebook" : path.startsWith("/app/flashcards") ? "Your flashcards" : "Your Maths course");
  const source = explicit?.source ?? (topicTitle ? "topic" : null);
  const chips = suggestionsFor(source, messages.length > 1);

  const live = messages[messages.length - 1];
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    if (streaming) setAnnounce("VIDYA is answering");
    else if (live?.from === "coach" && live.text && live.id !== "welcome") setAnnounce(live.text.replace(/\$+/g, "").slice(0, 400));
  }, [streaming, live?.id, live?.text]);

  // Start the view at the question just asked so a long answer is read from its first line.
  useEffect(() => {
    const asked = threadEnd.current?.parentElement?.querySelectorAll("[data-from='student']");
    const last = asked?.[asked.length - 1];
    if (last && messages.length > 1) last.scrollIntoView({ block: "start" }); else threadEnd.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);
  useEffect(() => { const id = requestAnimationFrame(() => setVisible(true)); return () => cancelAnimationFrame(id); }, []);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    const trigger = returnFocus.current;
    return () => {
      if (trigger && document.contains(trigger)) trigger.focus?.({ preventScroll: true });
      else document.getElementById("main-content")?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => { if (prefill) { setInput(prefill); inputRef.current?.focus({ preventScroll: true }); } }, [prefill]);
  // A new selection while the panel is already open: bring the student to the box.
  useEffect(() => { if (explicit) inputRef.current?.focus({ preventScroll: true }); }, [explicit]);

  // Docked: make room beside the note. Overlay: nothing to do.
  useEffect(() => {
    if (!docked) return;
    document.documentElement.setAttribute("data-tutor-docked", "");
    return () => document.documentElement.removeAttribute("data-tutor-docked");
  }, [docked]);

  // Overlay (below 1440px): tell the notebook so it can fold its file list away and restore it on close.
  useEffect(() => {
    if (docked) return;
    const root = document.documentElement;
    root.dataset.askOverlay = "1"; window.dispatchEvent(new Event("vidya:ask-overlay"));
    return () => { delete root.dataset.askOverlay; window.dispatchEvent(new Event("vidya:ask-overlay")); };
  }, [docked]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const inside = panelRef.current?.contains(document.activeElement);
      if (event.key === "Escape" && (!docked || inside)) { event.stopPropagation(); onClose(); return; }
      // Overlay mode is modal: keep Tab inside the sheet. Docked mode leaves the page interactive.
      if (event.key === "Tab" && !docked && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),textarea,[tabindex]:not([tabindex='-1'])")].filter((el) => el.offsetParent !== null);
        const first = items[0]; const last = items[items.length - 1];
        if (!first || !last) return;
        if (!inside) { event.preventDefault(); first.focus(); }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [docked, onClose]);

  const ask = useCallback((prompt: string) => { if (!prompt.trim() || streaming) return; setInput(""); void askCoach(prompt); }, [streaming]);
  const closeIfOverlay = () => { if (!docked) onClose(); };
  const hasThread = messages.length > 1;

  return (
    <>
      <style>{DOCK_CSS}</style>
      {!docked && (
        <div
          aria-hidden
          onClick={onClose}
          className={cx("fixed inset-0 z-[79] bg-[color-mix(in_srgb,var(--ink)_38%,transparent)] transition-opacity duration-200 motion-reduce:transition-none", open && visible ? "opacity-100" : "opacity-0")}
        />
      )}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal={!docked}
        aria-label="Ask VIDYA"
        aria-hidden={!open}
        style={docked ? { width: DOCK_WIDTH } : undefined}
        className={cx(
          "fixed z-[80] flex flex-col bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow)]",
          // Phone: bottom sheet.
          "inset-x-0 bottom-0 h-[86dvh] rounded-t-[20px] border-t border-[var(--line)] pb-[env(safe-area-inset-bottom)]",
          // Tablet: right panel over the page.
          "sm:inset-y-0 sm:left-auto sm:right-0 sm:h-auto sm:w-[400px] sm:rounded-none sm:border-l sm:border-t-0 sm:pb-0",
          // Wide desktop (>=1440): docked below the top bar, no scrim.
          "min-[1440px]:top-[70px] min-[1440px]:shadow-none",
          open && visible ? "translate-x-0 translate-y-0" : "translate-y-full sm:translate-x-full sm:translate-y-0",
          "transition-transform duration-200 motion-reduce:transition-none",
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-[var(--line-strong)] sm:hidden" aria-hidden />
        <header className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--primary-faint)] text-[var(--primary)]"><Bot size={17} aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <strong className="block truncate text-[14px] font-bold text-[var(--ink)]">Ask VIDYA</strong>
            <span className="text-[12px] text-[var(--muted)]">From your notes</span>
          </div>
          {hasThread && (
            <button type="button" onClick={newChat} disabled={streaming} className={cx("inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[13px] font-semibold text-[var(--ink-soft)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-50", focusRing)}>
              <Plus size={14} aria-hidden /> New chat
            </button>
          )}
          <IconButton label="Close Ask VIDYA" onClick={onClose}><X size={18} aria-hidden /></IconButton>
        </header>

        {explicit ? (
          <div className="border-b border-[var(--line)] bg-[var(--surface-soft)] px-4 py-2.5">
            <div className="flex items-start gap-2">
              <Quote size={15} className="mt-0.5 shrink-0 text-[var(--muted)]" aria-hidden />
              <div className="min-w-0 flex-1">
                <span className="block text-[12px] text-[var(--muted)]">{SOURCE_LABEL[explicit.source]}</span>
                <strong className="block truncate text-[13px] font-semibold text-[var(--ink)]">{explicit.title}</strong>
                {explicit.text && <p className="mt-1 line-clamp-3 border-l-2 border-[var(--line-strong)] pl-2 text-[13px] leading-relaxed text-[var(--ink-soft)]">{explicit.text}</p>}
              </div>
              <IconButton label="Stop asking about this" onClick={() => setTutorContext(null)}><X size={16} aria-hidden /></IconButton>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[var(--surface-soft)] px-4 py-2.5">
            <BookOpen size={15} className="shrink-0 text-[var(--muted)]" aria-hidden />
            <div className="min-w-0 leading-tight">
              <span className="block text-[12px] text-[var(--muted)]">Using this page</span>
              <strong className="block truncate text-[13px] font-semibold text-[var(--ink)]">{pageLabel}</strong>
            </div>
          </div>
        )}

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4" role="log" aria-label="Conversation" aria-busy={streaming}>
          {messages.map((message) => (
            <div key={message.id} data-from={message.from} className={cx("flex gap-2", message.from === "student" && "flex-row-reverse")}>
              <span aria-hidden className={cx("grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold", message.from === "coach" ? "bg-[var(--primary-faint)] text-[var(--primary)]" : "bg-[var(--surface-strong)] text-[var(--ink-soft)]")}>
                {message.from === "coach" ? "V" : "You"}
              </span>
              <div className={cx("grid min-w-0 max-w-[88%] gap-2", message.from === "student" && "justify-items-end")}>
                <span className="sr-only">{message.from === "coach" ? "VIDYA says" : "You asked"}</span>
                <div className={cx("rounded-[14px] px-3 py-2 text-[14px] leading-relaxed", message.from === "coach" ? "bg-[var(--surface-soft)] text-[var(--ink)]" : "bg-[var(--primary)] text-[var(--on-primary)]")}>
                  {message.text
                    ? (message.from === "coach" ? <RichText text={message.text} /> : message.text)
                    : <i className="text-[var(--muted)]">Looking through your notes&hellip;</i>}
                </div>
                {message.from === "coach" && message.grounded === false && (
                  <span className="text-[12px] text-[var(--muted)]">Not found in your notes, so I haven’t guessed.</span>
                )}
                {message.citations && message.citations.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5" aria-label="Sources">
                    {message.citations.map((c) => (
                      <li key={c.id}>
                        <Link
                          to={c.href}
                          onClick={closeIfOverlay}
                          className={cx("inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 text-[12px] font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] pointer-coarse:min-h-11", focusRing)}
                        >
                          <BookOpen size={11} aria-hidden />
                          <span className="max-w-[210px] truncate">{KIND_LABEL[c.kind]} · {c.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {message.actions?.map((action, i) => <ActionRow key={i} message={message} action={action} index={i} onNavigate={closeIfOverlay} onToast={setToast} />)}
              </div>
            </div>
          ))}
          <div ref={threadEnd} />
        </div>
        <div className="sr-only" role="status" aria-live="polite">{announce}</div>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-soft)] px-4 py-2.5 text-[13px] text-[var(--ink)]">
            <span>{error}</span>
            <button type="button" onClick={retryLast} className={cx("inline-flex min-h-11 cursor-pointer items-center font-semibold text-[var(--primary)]", focusRing)}>Try again</button>
          </div>
        )}

        {hasThread && !streaming && (
          <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] px-4 py-1.5 text-[13px]">
            <span className="text-[var(--muted)]">Did that help?</span>
            <button type="button" onClick={stillStuck} className={cx("inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 font-semibold text-[var(--primary-strong)] hover:bg-[var(--primary-faint)]", focusRing)}>
              <RotateCcw size={13} aria-hidden /> I’m still stuck
            </button>
          </div>
        )}

        {stuckCount >= 2 && (
          <div className="mx-4 mb-3 flex gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-3.5">
            <BookOpen size={18} className="mt-0.5 shrink-0 text-[var(--muted)]" aria-hidden />
            <div>
              <strong className="block text-[13px] font-bold text-[var(--ink)]">Try coming at it from the notes.</strong>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">Rereading the worked examples often unlocks it, or skip this one and come back later.</p>
              <Link to="/app/learn" onClick={closeIfOverlay} className={cx("mt-1 inline-flex min-h-11 items-center gap-1 text-[13px] font-semibold text-[var(--primary-strong)]", focusRing)}>
                Open the notes <ArrowRight size={13} aria-hidden />
              </Link>
            </div>
          </div>
        )}

        {!streaming && (
          <div className="flex gap-2 overflow-x-auto border-t border-[var(--line)] px-4 py-2 sm:flex-wrap" role="group" aria-label="Suggested questions">
            {chips.map((chip) => <Chip key={chip} onClick={() => ask(chip)}>{chip}</Chip>)}
          </div>
        )}

        <form className="flex items-end gap-2 border-t border-[var(--line)] p-3" onSubmit={(event) => { event.preventDefault(); ask(input); }}>
          <textarea
            ref={inputRef}
            aria-label="Ask VIDYA a question"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={explicit ? "Ask about this…" : "Ask about a topic or a step…"}
            rows={2}
            className={cx("max-h-24 min-h-[44px] flex-1 resize-none rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[16px] text-[var(--ink)] placeholder:text-[var(--muted)] sm:text-[14px]", focusRing)}
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); ask(input); } }}
          />
          <Button type="submit" disabled={!input.trim() || streaming} loading={streaming} aria-label="Send question"><Send size={15} aria-hidden /></Button>
        </form>
        <footer className="hidden border-t border-[var(--line)] px-4 py-2 text-[12px] leading-relaxed text-[var(--muted)] sm:block">
          Answers come from the notes in this app, not the internet. Check with your teacher if unsure.
        </footer>

        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </aside>
    </>
  );
}
