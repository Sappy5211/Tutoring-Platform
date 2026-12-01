import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "@vidya/ui";

/** Modal helpers for the notebook: a side sheet (file tree on phones), a
 *  confirm dialog, and a toast that carries an Undo action. */

function useModal(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => {
      ref.current?.querySelector<HTMLElement>("[data-autofocus], button, a, input")?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const items = Array.from(ref.current.querySelectorAll<HTMLElement>("button, a[href], input, [tabindex]:not([tabindex='-1'])"));
      if (!items.length) return;
      const first = items[0]!, lastEl = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", onKey); previous?.focus?.(); };
  }, [open, onClose]);
  return ref;
}

export function Sheet({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  const ref = useModal(open, onClose);
  const titleId = useId();
  if (!open) return null;
  return (
    <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-[80] bg-black/30">
      <div
        ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
        className="flex h-full w-[min(320px,88vw)] flex-col border-r border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-2">
          <h2 id={titleId} className="text-[14px] font-semibold text-[var(--ink)]">{title}</h2>
          <button
            onClick={onClose} aria-label="Close"
            className="grid size-11 place-items-center rounded-[8px] text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel, onConfirm, onCancel }: {
  open: boolean; title: string; body: string; confirmLabel: string; cancelLabel: string;
  onConfirm: () => void; onCancel: () => void;
}) {
  const ref = useModal(open, onCancel);
  const titleId = useId();
  if (!open) return null;
  return (
    <div role="presentation" onMouseDown={onCancel} className="fixed inset-0 z-[80] grid place-items-center bg-black/30 p-4">
      <div
        ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
        className="grid w-full max-w-[400px] gap-4 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow)]"
      >
        <div>
          <h2 id={titleId} className="font-display text-lg font-bold text-[var(--ink)]">{title}</h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">{body}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" size="sm" data-autofocus onClick={onCancel}>{cancelLabel}</Button>
          <Button size="sm" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function ActionToast({ message, actionLabel, onAction, onClose }: {
  message: string; actionLabel: string; onAction: () => void; onClose: () => void;
}) {
  useEffect(() => {
    const t = window.setTimeout(onClose, 6000);
    return () => window.clearTimeout(t);
  }, [onClose, message]);
  return (
    <div role="status" aria-live="polite"
      className="fixed bottom-24 left-1/2 z-[90] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-[12px] bg-[var(--ink)] px-4 py-2.5 text-[13px] font-medium text-[var(--bg)] shadow-[var(--shadow)] sm:bottom-8">
      <span className="min-w-0">{message}</span>
      <button onClick={() => { onAction(); onClose(); }} className="shrink-0 min-h-8 px-1 font-semibold underline cursor-pointer">{actionLabel}</button>
      <button onClick={onClose} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer"><X size={14} /></button>
    </div>
  );
}
