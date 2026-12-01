import { Layers, MessageCircleQuestion, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@vidya/ui";
import { askVidya } from "../ai/askVidya";
import { reviewHref } from "../flashcards/deck";
import { LESSONS_DOC_ID, useNotebookStore } from "./notebookStore";

/** Make a flashcard from text selected in a lesson. A small "Make card" button
 *  floats above the selection (a bar at the bottom on touch screens), or press
 *  Ctrl/Cmd+Shift+C. The card is saved into the "From lessons" note, which is
 *  an ordinary notebook note, so the review deck picks it up. */

const FIELD =
  "w-full resize-none rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2.5 text-[15px] leading-5 text-[var(--ink)] " +
  "placeholder:text-[var(--faint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]";

function CardSheet({ initialFront, onClose, onSaved }: { initialFront: string; onClose: () => void; onSaved: () => void }) {
  const addLessonCard = useNotebookStore((s) => s.addLessonCard);
  const [front, setFront] = useState(initialFront);
  const [back, setBack] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLTextAreaElement>(null);
  const frontId = useId();
  const backId = useId();
  const titleId = useId();
  const ready = front.trim() !== "" && back.trim() !== "";

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => backRef.current?.focus());
    return () => { cancelAnimationFrame(frame); previous?.focus?.(); };
  }, []);

  // Esc works even before focus has landed inside the dialog.
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const save = () => {
    if (!ready) return;
    addLessonCard(front, back);
    onSaved();
    onClose();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); return; }
    if (e.key === "Tab" && ref.current) {
      const items = Array.from(ref.current.querySelectorAll<HTMLElement>("button, textarea"));
      const first = items[0], last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  return (
    <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-[95] grid items-end bg-black/30 sm:place-items-center sm:p-4">
      <div
        ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}
        className="grid w-full gap-4 rounded-t-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[var(--shadow)] sm:max-w-[460px] sm:rounded-[16px]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="font-display text-lg font-bold text-[var(--ink)]">Make a flashcard</h2>
            <p className="mt-0.5 text-[13px] text-[var(--muted)]">Saved in My notes, under From lessons.</p>
          </div>
          <button onClick={onClose} aria-label="Cancel" className="grid size-11 shrink-0 place-items-center rounded-[8px] text-[var(--muted)] hover:bg-[var(--surface-soft)] cursor-pointer">
            <X size={16} aria-hidden />
          </button>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={frontId} className="text-[13px] font-semibold text-[var(--ink)]">Front (question)</label>
          <textarea id={frontId} rows={3} className={FIELD} value={front} onChange={(e) => setFront(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={backId} className="text-[13px] font-semibold text-[var(--ink)]">Back (answer)</label>
          <textarea id={backId} ref={backRef} rows={2} className={FIELD} value={back} onChange={(e) => setBack(e.target.value)} placeholder="Write the answer in your own words" />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={!ready}>Save card</Button>
        </div>
      </div>
    </div>
  );
}

/** Mount once on a page that shows lesson text. `getDoc` returns the document
 *  whose selection to watch (the page itself, or a same-origin iframe's), and
 *  `getFrame` the iframe when there is one so the button lands in the right place. */
export function MakeCardTool({ getDoc, getFrame, scopeRef, source, title, docId }: {
  /** Context handed to Ask VIDYA with the selected text. */
  source: "note" | "lesson"; title: string; docId?: string;
  getDoc?: () => Document | null; getFrame?: () => HTMLIFrameElement | null;
  /** Limit the selection to this element (page text, not the app chrome). */
  scopeRef?: React.RefObject<HTMLElement | null>;
}) {
  const [sel, setSel] = useState<{ text: string; x: number; y: number } | null>(null);
  const [sheetFront, setSheetFront] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const coarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  const read = useCallback(() => {
    const doc = getDoc?.() ?? document;
    const s = doc.getSelection();
    const text = s?.toString().replace(/\s+/g, " ").trim() ?? "";
    if (!s || s.rangeCount === 0 || !text) return null;
    const range = s.getRangeAt(0);
    if (scopeRef?.current && !scopeRef.current.contains(range.commonAncestorContainer)) return null;
    const r = range.getBoundingClientRect();
    const f = getFrame?.()?.getBoundingClientRect();
    return { text: text.slice(0, 400), x: r.left + r.width / 2 + (f?.left ?? 0), y: r.top + (f?.top ?? 0) };
  }, [getDoc, getFrame, scopeRef]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let retry: number | undefined;
    const attach = () => {
      const doc = getDoc?.() ?? document;
      if (!doc || (getFrame && !doc.body)) { retry = window.setTimeout(attach, 100); return; }
      const update = () => setSel(read());
      const key = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "c") {
          const now = read();
          if (now) { e.preventDefault(); setSheetFront(now.text); }
        }
      };
      doc.addEventListener("selectionchange", update);
      doc.addEventListener("keydown", key);
      if (doc !== document) document.addEventListener("keydown", key);
      cleanup = () => { doc.removeEventListener("selectionchange", update); doc.removeEventListener("keydown", key); document.removeEventListener("keydown", key); };
    };
    attach();
    // A same-origin lesson frame gets a fresh document on every navigation.
    const frame = getFrame?.() ?? null;
    const reattach = () => { cleanup?.(); cleanup = undefined; attach(); };
    frame?.addEventListener("load", reattach);
    return () => { if (retry) window.clearTimeout(retry); frame?.removeEventListener("load", reattach); cleanup?.(); };
  }, [getDoc, getFrame, read]);

  useEffect(() => {
    if (!saved) return;
    const t = window.setTimeout(() => setSaved(false), 6000);
    return () => window.clearTimeout(t);
  }, [saved]);

  const open = () => { if (sel) setSheetFront(sel.text); };
  const ask = () => { if (sel) askVidya({ source, title, text: sel.text, docId }); };
  const barClass = "inline-flex min-h-9 items-center gap-1.5 rounded-[10px] bg-[var(--ink)] px-3 text-[13px] font-semibold text-[var(--bg)] shadow-[var(--shadow)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

  return (
    <>
      {sel && sheetFront === null && (
        <div
          role="toolbar" aria-label="Selected text"
          className={coarse
            ? "fixed inset-x-0 bottom-0 z-[85] flex justify-center gap-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
            : "fixed z-[85] flex -translate-x-1/2 gap-1.5"}
          style={coarse ? undefined : { left: Math.max(100, Math.min(sel.x, window.innerWidth - 100)), top: Math.max(8, sel.y - 44) }}
        >
          <button className={`${barClass} ${coarse ? "!min-h-11" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={open}
            aria-keyshortcuts="Control+Shift+C Meta+Shift+C">
            <Layers size={15} aria-hidden /> Make card
          </button>
          <button className={`${barClass} ${coarse ? "!min-h-11" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={ask}>
            <MessageCircleQuestion size={15} aria-hidden /> Ask
          </button>
        </div>
      )}
      {sheetFront !== null && (
        <CardSheet initialFront={sheetFront} onClose={() => setSheetFront(null)} onSaved={() => setSaved(true)} />
      )}
      {saved && (
        <div role="status" aria-live="polite" className="fixed bottom-24 left-1/2 z-[90] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-[12px] bg-[var(--ink)] px-4 py-2.5 text-[13px] font-medium text-[var(--bg)] shadow-[var(--shadow)] sm:bottom-8">
          <span>Card saved in My notes.</span>
          <Link to={reviewHref({ docId: LESSONS_DOC_ID })} className="min-h-8 px-1 font-semibold underline">Review</Link>
          <button onClick={() => setSaved(false)} aria-label="Dismiss" className="opacity-60 hover:opacity-100 cursor-pointer"><X size={14} /></button>
        </div>
      )}
    </>
  );
}
