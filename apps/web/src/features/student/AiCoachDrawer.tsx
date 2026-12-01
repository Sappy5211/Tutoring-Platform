import { ArrowRight, Bot, BookOpen, Copy, Plus, RotateCcw, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, matchPath, useLocation } from "react-router-dom";
import { Button, IconButton, Toast, revealOnHover } from "@vidya/ui";
import { services } from "../../lib/services";
import { askCoach, newChat, retryLast, stillStuck, useCoachThread } from "./coachThread";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export function AiCoachDrawer({ open, onClose, prefill = "" }: { open: boolean; onClose: () => void; prefill?: string }) {
  const location = useLocation();
  const { messages, stuckCount, streaming, error } = useCoachThread();
  const [input, setInput] = useState(prefill);
  const [toast, setToast] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [topicTitle, setTopicTitle] = useState<string | null>(null);
  const threadEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const returnFocus = useRef<HTMLElement | null>(typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null));

  const topicMatch = matchPath("/app/topic/:skillId", location.pathname);
  const skillId = topicMatch?.params.skillId;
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

  // The label says what VIDYA can actually see: the open topic, or the course as a whole.
  const path = location.pathname;
  const context = topicTitle
    ? topicTitle
    : path.startsWith("/app/practice") ? "This practice question"
    : path.startsWith("/app/notes") ? "This lesson note"
    : path.startsWith("/app/notebook") ? "Your notebook"
    : path.startsWith("/app/flashcards") ? "Your flashcards"
    : "Your Maths course";

  useEffect(() => {
    threadEnd.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  // Mount in the off-screen position, then flip on the next frame so the
  // slide-in transition actually has two states to animate between (the
  // parent only mounts this component once it is already "open").
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Focus the question box on open; hand focus back to whatever opened the drawer on close.
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    const trigger = returnFocus.current;
    return () => { if (trigger && document.contains(trigger)) trigger.focus?.({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    if (prefill) { setInput(prefill); inputRef.current?.focus({ preventScroll: true }); }
  }, [prefill]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ask = (prompt: string) => { if (!prompt.trim() || streaming) return; setInput(""); void askCoach(prompt); };

  const copyMessage = (text: string) => {
    void navigator.clipboard.writeText(text);
    setToast("Copied to clipboard");
  };

  return (
    <aside
      className={cx(
        "fixed inset-y-0 right-0 z-[80] flex w-full flex-col border-l border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)] sm:w-[400px]",
        open && visible ? "translate-x-0" : "translate-x-full",
        "transition-transform duration-200 motion-reduce:transition-none",
      )}
      aria-hidden={!open}
      aria-label="VIDYA AI coach"
    >
      <header className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--primary-faint)] text-[var(--primary)]">
          <Bot size={17} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-[14px] font-bold text-[var(--ink)]">Ask VIDYA</strong>
          <span className="text-[12px] text-[var(--muted)]">Learning coach</span>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={newChat}
            disabled={streaming}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[13px] font-semibold text-[var(--ink-soft)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            <Plus size={14} aria-hidden /> New chat
          </button>
        )}
        <IconButton label="Close AI coach" onClick={onClose}>
          <X size={18} aria-hidden />
        </IconButton>
      </header>

      <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[var(--surface-soft)] px-4 py-2.5">
        <BookOpen size={15} className="shrink-0 text-[var(--muted)]" aria-hidden />
        <div className="min-w-0 leading-tight">
          <span className="block text-[12px] text-[var(--muted)]">Using this page</span>
          <strong className="block truncate text-[13px] font-semibold text-[var(--ink)]">{context}</strong>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={cx("group flex gap-2", message.from === "student" && "flex-row-reverse")}>
            <span
              className={cx(
                "grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold",
                message.from === "coach" ? "bg-[var(--primary-faint)] text-[var(--primary)]" : "bg-[var(--surface-strong)] text-[var(--ink-soft)]",
              )}
              aria-hidden
            >
              {message.from === "coach" ? "V" : "You"}
            </span>
            <div className={cx("grid max-w-[85%] gap-1.5", message.from === "student" && "justify-items-end")}>
              <div
                className={cx(
                  "rounded-[14px] px-3 py-2 text-[13px] leading-relaxed",
                  message.from === "coach" ? "bg-[var(--surface-soft)] text-[var(--ink)]" : "bg-[var(--primary)] text-[var(--bg)]",
                )}
              >
                {message.text || <i className="text-[var(--faint)]">Thinking through a different approach&hellip;</i>}
              </div>
              {message.citation && (
                <a
                  href={`/app/notes#${message.citation.blockId}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[12px] font-medium text-[var(--muted)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                >
                  <BookOpen size={10} aria-hidden />
                  {message.citation.value}
                </a>
              )}
              {message.text && (
                <IconButton
                  label="Copy message"
                  className={cx("size-9", revealOnHover)}
                  onClick={() => copyMessage(message.text)}
                >
                  <Copy size={14} aria-hidden />
                </IconButton>
              )}
            </div>
          </div>
        ))}
        <div ref={threadEnd} />
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-soft)] px-4 py-2.5 text-[13px] text-[var(--ink)]">
          <span>{error}</span>
          <button type="button" onClick={retryLast} className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]">Try again</button>
        </div>
      )}

      {messages.length > 1 && !streaming && (
        <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] px-4 py-2.5 text-[13px]">
          <span className="text-[var(--muted)]">Did that explanation help?</span>
          <button
            onClick={stillStuck}
            className="inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 font-semibold text-[var(--primary)] hover:bg-[var(--primary-faint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
          >
            <RotateCcw size={13} aria-hidden />
            I&rsquo;m still stuck
          </button>
        </div>
      )}

      {stuckCount >= 2 && (
        <div className="mx-4 mb-3 flex gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-3.5">
          <BookOpen size={18} className="mt-0.5 shrink-0 text-[var(--muted)]" aria-hidden />
          <div>
            <strong className="block text-[13px] font-bold text-[var(--ink)]">Try coming at it from the notes.</strong>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
              You&rsquo;ve tried a few approaches. Rereading the worked examples often unlocks it &mdash; or skip this one and come back later.
            </p>
            <Link
              to="/app/learn"
              onClick={onClose}
              className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:text-[var(--primary-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              Open the notes
              <ArrowRight size={13} aria-hidden />
            </Link>
          </div>
        </div>
      )}

      <form
        className="flex items-end gap-2 border-t border-[var(--line)] p-3"
        onSubmit={(event) => {
          event.preventDefault();
          ask(input);
        }}
      >
        <textarea
          ref={inputRef}
          aria-label="Ask VIDYA a question"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about what feels confusing…"
          rows={2}
          className="max-h-24 min-h-[42px] flex-1 resize-none rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              ask(input);
            }
          }}
        />
        <Button type="submit" disabled={!input.trim() || streaming} loading={streaming} aria-label="Send question">
          <Send size={15} aria-hidden />
        </Button>
      </form>
      <footer className="border-t border-[var(--line)] px-4 py-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
        VIDYA tries hints, examples, and smaller steps before suggesting live help.
      </footer>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </aside>
  );
}
