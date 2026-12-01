import { FileText, PenLine } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@vidya/ui";
import { useNotebookStore } from "./notebookStore";

/** Two buttons, no preview step: typed notes (which can hold flashcards) or a
 *  handwritten page. Shared by every place a note can be created. */

export type NoteMode = "bullet" | "blank";

const BLANK_TARGET = "/app/notebook/new/handwritten";

const CHOICE =
  "flex min-h-14 w-full items-center gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-left " +
  "transition-colors motion-reduce:transition-none cursor-pointer hover:border-[var(--line-strong)] hover:bg-[var(--surface-soft)] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

export function NewNoteChooser({ open, onClose, contextLabel }: {
  open: boolean; onClose: () => void;
  /** e.g. "book" or "chapter" - lets the folder page keep its own framing. */
  contextLabel?: string;
}) {
  const navigate = useNavigate();
  const createNote = useNotebookStore((state) => state.createNote);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // Focus moves in on open and goes back to whatever opened the dialog.
  useEffect(() => {
    if (!open) { previousFocusRef.current?.focus?.(); return; }
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => firstRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const commit = (mode: NoteMode) => {
    onClose();
    navigate(mode === "bullet" ? `/app/notebook/${createNote()}` : BLANK_TARGET);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key === "Tab") {
      const focusables = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  if (!open) return null;

  return (
    <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-[80] grid place-items-center bg-black/30 p-4">
      <div
        ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        onMouseDown={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}
        className="grid w-full max-w-[400px] gap-4 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow)] outline-none"
      >
        <h2 id={titleId} className="font-display text-lg font-bold text-[var(--ink)]">New page{contextLabel ? ` in this ${contextLabel}` : ""}</h2>
        <div className="grid gap-2">
          <button ref={firstRef} type="button" className={CHOICE} onClick={() => commit("bullet")}>
            <FileText size={18} aria-hidden className="shrink-0 text-[var(--ink-soft)]" />
            <span className="grid gap-0.5">
              <strong className="text-[15px] font-semibold text-[var(--ink)]">Notes</strong>
              <span className="text-[13px] text-[var(--muted)]">Type points and turn them into flashcards.</span>
            </span>
          </button>
          <button type="button" className={CHOICE} onClick={() => commit("blank")}>
            <PenLine size={18} aria-hidden className="shrink-0 text-[var(--ink-soft)]" />
            <span className="grid gap-0.5">
              <strong className="text-[15px] font-semibold text-[var(--ink)]">Handwritten</strong>
              <span className="text-[13px] text-[var(--muted)]">A blank page for diagrams and working.</span>
            </span>
          </button>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="justify-self-start">Cancel</Button>
      </div>
    </div>
  );
}
