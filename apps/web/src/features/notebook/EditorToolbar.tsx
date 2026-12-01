import { ChevronDown, ListPlus, MoreHorizontal, Redo2, Sparkles, Undo2 } from "lucide-react";
import { Menu, MenuItem } from "@vidya/ui";
import type { CardKind } from "./outlineOps";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Only card shapes the outliner can really store and show. Multiple-choice and
 *  cloze were offered before but had no behaviour, so they are gone. */
const CARD_TYPES: { id: CardKind; label: string; hint: string }[] = [
  { id: "basic", label: "Question → answer", hint: "Answer sits on the same line" },
  { id: "multi_line", label: "Question → list", hint: "Answer is the indented list below" },
  { id: "concept", label: "Two-way", hint: "Term ↔ definition, asked both directions" },
];

const TOOLBAR_BTN = "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[8px] px-2.5 text-[13px] font-medium sm:min-h-9 " +
  "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] transition-colors motion-reduce:transition-none cursor-pointer " +
  "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[var(--muted)]";

export function EditorToolbar({ onAddBullet, onMakeCard, onUndo, onRedo, canUndo, canRedo }: {
  onAddBullet: () => void; onMakeCard: (kind: CardKind) => void;
  onUndo: () => void; onRedo: () => void; canUndo: boolean; canRedo: boolean;
}) {
  return (
    <div role="toolbar" aria-label="Edit note" className="mt-3 flex flex-wrap items-center gap-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-1.5">
      <button className={TOOLBAR_BTN} onClick={onAddBullet}>
        <ListPlus size={16} aria-hidden /> Add bullet
      </button>
      <Menu label="Make flashcard" trigger={(open) => (
        <span className={cx(TOOLBAR_BTN, open && "bg-[var(--surface-soft)] text-[var(--ink)]")}>
          <Sparkles size={16} aria-hidden /> Make flashcard
          <ChevronDown size={11} aria-hidden className={cx("transition-transform motion-reduce:transition-none", open && "rotate-180")} />
        </span>
      )}>
        <div className="px-2.5 pb-1 pt-1.5 text-[12px] font-semibold text-[var(--muted)]">Turn the current line into</div>
        {CARD_TYPES.map((item) => (
          <MenuItem key={item.id} onClick={() => onMakeCard(item.id)}>
            <span className="grid gap-0.5 py-0.5 text-left">
              <strong className="text-[13px] font-semibold text-[var(--ink)]">{item.label}</strong>
              <span className="text-[12px] font-normal text-[var(--muted)]">{item.hint}</span>
            </span>
          </MenuItem>
        ))}
      </Menu>
      <span className="ml-auto flex items-center gap-1">
        <button className={TOOLBAR_BTN} onClick={onUndo} disabled={!canUndo} aria-label="Undo"><Undo2 size={16} aria-hidden /> <span className="hidden sm:inline">Undo</span></button>
        <button className={TOOLBAR_BTN} onClick={onRedo} disabled={!canRedo} aria-label="Redo"><Redo2 size={16} aria-hidden /> <span className="hidden sm:inline">Redo</span></button>
      </span>
    </div>
  );
}

export interface DocMenuItem { id: string; label: string; shortcut?: string; danger?: boolean; disabled?: boolean }

export function DocumentMenu({ items, onPick }: { items: DocMenuItem[]; onPick: (id: string) => void }) {
  return (
    <Menu
      label="Page options"
      align="end"
      trigger={(open) => (
        <span className={cx(
          "grid size-11 place-items-center rounded-[10px] text-[var(--muted)] transition-colors motion-reduce:transition-none sm:size-9",
          "hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]",
          open && "bg-[var(--surface-soft)] text-[var(--ink)]",
        )}>
          <MoreHorizontal size={18} aria-hidden />
        </span>
      )}
    >
      {items.map((item) => (
        <MenuItem key={item.id} danger={item.danger} shortcut={item.shortcut} disabled={item.disabled} onClick={() => onPick(item.id)}>
          {item.label}
        </MenuItem>
      ))}
    </Menu>
  );
}
