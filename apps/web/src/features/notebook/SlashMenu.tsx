import { ArrowDown, ArrowLeftRight, ArrowRight, Heading1 } from "lucide-react";
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

/** The `/` menu. Only things the outliner can really store and show (D16):
 *  the three card shapes and a heading. Rendering is separate from the key
 *  handling, which stays in the Outliner so focus never leaves the textarea
 *  (the menu is a listbox the textarea points at with aria-activedescendant). */

export type SlashId = "basic" | "multi_line" | "concept" | "heading";

export interface SlashItem { id: SlashId; label: string; hint: string; keywords: string; icon: typeof ArrowRight }

export const SLASH_ITEMS: SlashItem[] = [
  { id: "basic", label: "Question → answer", hint: "Answer sits on the same line", keywords: "card question answer flashcard basic", icon: ArrowRight },
  { id: "multi_line", label: "Question → list", hint: "Answer is the indented list below", keywords: "card list steps flashcard multi", icon: ArrowDown },
  { id: "concept", label: "Two-way", hint: "Term ↔ definition, asked both ways", keywords: "card two way both concept definition flashcard", icon: ArrowLeftRight },
  { id: "heading", label: "Heading", hint: "A bold top-level line", keywords: "heading title section top", icon: Heading1 },
];

export function filterSlash(query: string): SlashItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return SLASH_ITEMS;
  return SLASH_ITEMS.filter((i) => i.label.toLowerCase().includes(q) || i.keywords.includes(q));
}

export const slashOptionId = (listId: string, id: SlashId) => `${listId}-${id}`;

export function SlashMenu({ anchor, items, active, listId, onPick, onHover }: {
  anchor: HTMLElement; items: SlashItem[]; active: number; listId: string;
  onPick: (item: SlashItem) => void; onHover: (index: number) => void;
}) {
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const vv = window.visualViewport;
      const vw = vv?.width ?? window.innerWidth;
      const vh = vv?.height ?? window.innerHeight;
      const top0 = vv?.offsetTop ?? 0;
      const width = Math.min(280, vw - 32);
      const height = Math.min(items.length, 6) * 48 + 8;
      const left = Math.max(16, Math.min(r.left, vw - width - 16));
      const below = r.bottom + 4;
      const top = below + height <= top0 + vh - 8 ? below : Math.max(top0 + 8, r.top - height - 4);
      setPos({ left, top, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [anchor, items.length]);

  if (!pos) return null;
  return createPortal(
    <div
      id={listId} role="listbox" aria-label="Insert"
      style={{ left: pos.left, top: pos.top, width: pos.width }}
      className="vidya-slash fixed z-[90] max-h-[296px] overflow-y-auto rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[var(--shadow)]"
      onMouseDown={(e) => e.preventDefault()}
    >
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id} id={slashOptionId(listId, item.id)} role="option" aria-selected={i === active}
            onMouseEnter={() => onHover(i)} onClick={() => onPick(item)}
            className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 sm:min-h-9 ${i === active ? "bg-[var(--surface-strong)]" : ""}`}
          >
            <Icon size={15} aria-hidden className="shrink-0 text-[var(--muted)]" />
            <span className="grid min-w-0">
              <span className="truncate text-[14px] font-medium text-[var(--ink)]">{item.label}</span>
              <span className="truncate text-[12px] text-[var(--muted)]">{item.hint}</span>
            </span>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
