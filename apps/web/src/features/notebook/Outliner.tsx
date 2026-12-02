import katex from "katex";
import { ArrowDown, ArrowLeftRight, ArrowRight, ChevronRight, LineChart, Sparkles, Trash2, Undo2 } from "lucide-react";
import { forwardRef, useCallback, useId, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type TextareaHTMLAttributes } from "react";
import type { AnswerLayout, CardTrigger, OutlineNode } from "@vidya/contracts";
import { Menu, MenuItem, revealOnHover } from "@vidya/ui";
import { suggestAnswer } from "./data";
import { addAfter, indentRow, makeCard, normalise, removeRow, removeSubtree, unCard, visibleOrder } from "./outlineOps";
import { filterSlash, SlashMenu, slashOptionId, type SlashItem } from "./SlashMenu";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Typed at the end of a bullet, these turn it into a flashcard and render as an
 *  arrow. Longest first so `<->` wins over `->`. `--` is our own trigger, not
 *  RemNote's `==`, so a line reading "a -- b" never gets caught mid-arrow. */
const TRIGGERS: [string, CardTrigger][] = [
  ["<->", "both"], ["<>", "both"], ["--", "forward"], ["->", "forward"], ["<-", "reverse"],
  // RemNote's own spellings: `>>` is question-then-answer, `::` is a two-way term.
  [">>", "forward"], ["::", "both"],
];

/** `/` plus up to 20 letters or spaces, and nothing else on the row. */
const SLASH_RE = /^\/([a-z0-9 ]{0,20})$/i;

const ARROW: Record<CardTrigger, typeof ArrowRight> = {
  forward: ArrowRight, reverse: ArrowRight, both: ArrowLeftRight,
};

const LAYOUT_LABEL: Record<AnswerLayout, string> = {
  inline: "Inline answer", children: "List answer", block: "Diagram / block",
};

function InlineMath({ value }: { value: string }) {
  return <span className="block overflow-x-auto" tabIndex={0} role="group" aria-label="Maths" dangerouslySetInnerHTML={{
    __html: katex.renderToString(value, { throwOnError: false, displayMode: false }),
  }} />;
}

/** The row's overflow trigger. Not a real <button>: Menu already wraps this in
 *  one. 44px on touch, quiet until hover or focus on desktop. */
function RowMenuTrigger({ open }: { open: boolean }) {
  return (
    <span className={cx(
      "grid size-11 shrink-0 place-items-center rounded-[6px] text-[var(--faint)] sm:size-7",
      "hover:bg-[var(--surface-strong)] hover:text-[var(--muted)] transition-colors motion-reduce:transition-none",
      revealOnHover, open && "opacity-100 bg-[var(--surface-strong)] text-[var(--muted)]",
    )}>
      <ChevronRight size={14} aria-hidden className="rotate-90" />
    </span>
  );
}

export interface FocusReq { id: string; field: "q" | "a"; seq: number }

/** A textarea that grows with its text, so long questions wrap instead of
 *  being clipped. Enter never inserts a newline (the outliner uses it). */
const AutoText = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function AutoText({ value, ...rest }, ref) {
    const inner = useRef<HTMLTextAreaElement | null>(null);
    const fit = useCallback(() => {
      const el = inner.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }, []);
    useLayoutEffect(fit, [value, fit]);
    // Re-measure when the textarea's own width changes (tutor docking, sidebar, rotation),
    // not just on input, otherwise wrapped text is clipped.
    useEffect(() => {
      const el = inner.current;
      if (el && typeof ResizeObserver !== "undefined") {
        let w = el.clientWidth;
        const ro = new ResizeObserver(() => {
          if (el.clientWidth !== w) { w = el.clientWidth; fit(); }
        });
        ro.observe(el);
        return () => ro.disconnect();
      }
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
    }, [fit]);
    return (
      <textarea
        {...rest} value={value} rows={1}
        ref={(el) => {
          inner.current = el;
          if (typeof ref === "function") ref(el); else if (ref) ref.current = el;
        }}
      />
    );
  },
);

/** True when the caret is on the first/last visual line, so Up/Down should
 *  leave the row rather than move within wrapped text. */
function caretAtEdge(el: HTMLTextAreaElement, edge: "top" | "bottom") {
  const cs = getComputedStyle(el);
  const lh = parseFloat(cs.lineHeight) || 20;
  const lines = Math.round((el.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / lh);
  if (lines <= 1) return true;
  return edge === "top" ? el.selectionStart === 0 : el.selectionEnd === el.value.length;
}

/** IMPORTANT: `nodes` must be the COMPLETE node list for the document. Every
 *  edit maps over it and hands the whole array back, so passing a filtered
 *  subset would write that subset back as the entire document and delete
 *  everything else. That bug shipped once - a tab rendered a one-node slice and
 *  a single keystroke wiped the page. A different document means a different
 *  node array, never a filter over this one. */
export function Outliner({ nodes, onChange, docId, focus, onFocus, onActiveRow, onRowDeleted, firstPlaceholder }: {
  nodes: OutlineNode[];
  onChange: (next: OutlineNode[]) => void;
  docId: string;
  focus: FocusReq | null;
  onFocus: (req: FocusReq) => void;
  onActiveRow: (id: string) => void;
  onRowDeleted: (count: number) => void;
  firstPlaceholder?: string;
}) {
  const [suggestion, setSuggestion] = useState<{ nodeId: string; text: string } | null>(null);
  const [slashIndex, setSlashIndex] = useState(0);
  /** The row text Esc was pressed on: the menu stays shut until that text changes. */
  const [slashDismissed, setSlashDismissed] = useState<{ nodeId: string; text: string } | null>(null);
  const [slashRowId, setSlashRowId] = useState<string | null>(null);
  const slashListId = useId();
  const qRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const aRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const seq = useRef(1000);
  const ask = useCallback((id: string, field: "q" | "a" = "q") => onFocus({ id, field, seq: ++seq.current }), [onFocus]);

  // Focus is requested by id and applied after the render that creates the row.
  useEffect(() => {
    if (!focus) return;
    const el = (focus.field === "a" ? aRefs.current[focus.id] : null) ?? qRefs.current[focus.id];
    if (!el) return;
    el.focus();
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, [focus]);

  const childrenOf = useMemo(() => {
    const map = new Map<string | null, OutlineNode[]>();
    for (const node of nodes) {
      const list = map.get(node.parentId) ?? [];
      list.push(node);
      map.set(node.parentId, list);
    }
    for (const list of map.values()) list.sort((a, b) => a.order - b.order);
    return map;
  }, [nodes]);

  const slashNode = slashRowId ? nodes.find((n) => n.nodeId === slashRowId) ?? null : null;
  const slashMatch = slashNode && !slashNode.cardTrigger ? SLASH_RE.exec(slashNode.text) : null;
  const slashItems = slashMatch ? filterSlash(slashMatch[1] ?? "") : [];
  const slashOpen = Boolean(slashNode && slashMatch && slashItems.length > 0
    && !(slashDismissed && slashDismissed.nodeId === slashNode.nodeId && slashDismissed.text === slashNode.text));
  const slashActive = Math.min(slashIndex, Math.max(slashItems.length - 1, 0));

  const emit = useCallback((next: OutlineNode[]) => onChange(normalise(next)), [onChange]);

  const patch = useCallback((nodeId: string, changes: Partial<OutlineNode>) => {
    emit(nodes.map((n) => (n.nodeId === nodeId ? { ...n, ...changes } : n)));
  }, [nodes, emit]);

  /** The core interaction: typing a trigger at the end of the question converts
   *  the bullet into a card, strips the trigger from the text, and moves the
   *  cursor to the answer - where an AI draft is offered on Tab. */
  const handleText = useCallback((node: OutlineNode, value: string) => {
    if (!node.cardTrigger) {
      const hit = TRIGGERS.find(([token]) => value.endsWith(token));
      if (hit) {
        const [token, trigger] = hit;
        const question = value.slice(0, -token.length).trimEnd();
        patch(node.nodeId, { text: question, cardTrigger: trigger, answerLayout: "inline", answer: "" });
        setSuggestion({ nodeId: node.nodeId, text: suggestAnswer(question) });
        ask(node.nodeId, "a");
        return;
      }
    }
    setSlashRowId(node.cardTrigger ? null : node.nodeId);
    setSlashDismissed(null);
    setSlashIndex(0);
    patch(node.nodeId, { text: value.replace(/\n/g, " ") });
  }, [patch, ask]);

  /** Inserts the chosen item: one onChange, so Ctrl+Z undoes it in one step. */
  const pickSlash = (node: OutlineNode, item: SlashItem) => {
    setSlashRowId(null);
    const cleared = nodes.map((n) => (n.nodeId === node.nodeId ? { ...n, text: "" } : n));
    if (item.id === "heading") {
      let next = cleared;
      for (let guard = 0; guard < 8 && next.find((n) => n.nodeId === node.nodeId)?.parentId; guard++) {
        next = indentRow(next, node.nodeId, -1);
      }
      onChange(next);
      ask(node.nodeId);
      return;
    }
    onChange(makeCard(cleared, node.nodeId, item.id));
    ask(node.nodeId, "q");
  };

  const addSibling = useCallback((node: OutlineNode) => {
    const { nodes: next, id } = addAfter(nodes, node.nodeId, docId);
    onChange(next);
    ask(id);
  }, [nodes, onChange, docId, ask]);

  const moveFocus = (node: OutlineNode, delta: -1 | 1) => {
    const order = visibleOrder(nodes);
    const target = order[order.indexOf(node.nodeId) + delta];
    if (target) ask(target);
  };

  const dropCard = (node: OutlineNode) => { onChange(unCard(nodes, node.nodeId)); ask(node.nodeId); };

  const deleteRow = (node: OutlineNode) => {
    const res = removeSubtree(nodes, node.nodeId);
    onChange(res.nodes);
    onRowDeleted(res.removed);
    ask(res.focus);
  };

  const onQuestionKey = (node: OutlineNode, e: KeyboardEvent<HTMLTextAreaElement>) => {
    const isCard = node.cardTrigger !== null;
    if (slashOpen && slashNode?.nodeId === node.nodeId) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const n = slashItems.length;
        setSlashIndex((slashActive + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        const item = slashItems[slashActive];
        if (item) pickSlash(node, item);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setSlashDismissed({ nodeId: node.nodeId, text: node.text });
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (node.text === "" && !isCard) {
        // An empty row: Enter steps back out of a nested list; at top level it does nothing.
        if (node.parentId) onChange(indentRow(nodes, node.nodeId, -1));
        return;
      }
      addSibling(node);
    } else if (e.key === "Tab") {
      e.preventDefault();
      onChange(indentRow(nodes, node.nodeId, e.shiftKey ? -1 : 1));
      ask(node.nodeId);
    } else if (e.key === "Backspace" && node.text === "" && !(isCard && node.answer)) {
      e.preventDefault();
      if (isCard) { dropCard(node); return; }
      const res = removeRow(nodes, node.nodeId);
      if (res.nodes !== nodes) { onChange(res.nodes); if (res.focus) ask(res.focus); }
    } else if (e.key === "ArrowUp" && caretAtEdge(e.currentTarget, "top")) {
      e.preventDefault(); moveFocus(node, -1);
    } else if (e.key === "ArrowDown" && caretAtEdge(e.currentTarget, "bottom")) {
      e.preventDefault(); moveFocus(node, 1);
    }
  };

  const render = (parentId: string | null, depth: number) =>
    (childrenOf.get(parentId) ?? []).map((node, index) => {
      const kids = childrenOf.get(node.nodeId) ?? [];
      const isCard = node.cardTrigger !== null;
      const Arrow = isCard ? (node.answerLayout === "children" ? ArrowDown : ARROW[node.cardTrigger!]) : null;
      const showSuggestion = suggestion?.nodeId === node.nodeId && !node.answer;
      const isFirst = depth === 0 && index === 0;

      return (
        <li key={node.nodeId}>
          <div
            className="group flex items-start gap-1 rounded-[8px] py-[2px] pr-1 pl-[calc(var(--d)*14px)] hover:bg-[var(--surface-soft)] focus-within:bg-[var(--surface-soft)] sm:pl-[calc(var(--d)*22px)]"
            style={{ "--d": depth } as React.CSSProperties}
          >
            <button
              onClick={() => patch(node.nodeId, { collapsed: !node.collapsed })}
              aria-label={node.collapsed ? "Expand" : "Collapse"}
              aria-expanded={!node.collapsed}
              tabIndex={kids.length ? 0 : -1}
              className={cx(
                "grid shrink-0 place-items-center rounded-[4px] text-[var(--faint)] size-9 sm:mt-[5px] sm:size-5",
                "hover:bg-[var(--surface-strong)] hover:text-[var(--muted)] transition-colors motion-reduce:transition-none",
                kids.length ? "cursor-pointer" : "invisible w-1 sm:w-5",
              )}
            >
              {kids.length > 0 && (
                <ChevronRight size={14} className={cx("transition-transform motion-reduce:transition-none", !node.collapsed && "rotate-90")} />
              )}
            </button>
            <span className="mt-[18px] size-[5px] shrink-0 rounded-full bg-[var(--faint)] sm:mt-[13px]" aria-hidden />

            <div className="flex min-w-0 flex-1 flex-col @min-[520px]:flex-row @min-[520px]:items-start @min-[520px]:gap-2">
              <AutoText
                ref={(el) => { qRefs.current[node.nodeId] = el; }}
                value={node.text}
                placeholder={isFirst && firstPlaceholder ? firstPlaceholder : depth === 0 ? "Heading or idea…" : "Type a point, / for options, or end with >> for a flashcard"}
                onChange={(e) => handleText(node, e.target.value)}
                onFocus={() => onActiveRow(node.nodeId)}
                onBlur={() => setSlashRowId((id) => (id === node.nodeId ? null : id))}
                onKeyDown={(e) => onQuestionKey(node, e)}
                aria-label={isCard ? "Card question" : "Bullet"}
                {...(slashOpen && slashNode?.nodeId === node.nodeId ? {
                  role: "combobox", "aria-expanded": true, "aria-controls": slashListId,
                  "aria-activedescendant": slashItems[slashActive] ? slashOptionId(slashListId, slashItems[slashActive]!.id) : undefined,
                } : {})}
                className={cx(
                  "min-h-11 w-full min-w-0 resize-none overflow-hidden bg-transparent px-1.5 py-2.5 text-[15px] leading-5 text-[var(--ink)] placeholder:text-[var(--faint)] sm:min-h-0 sm:py-[7px] sm:text-[14px]",
                  isCard && node.answerLayout === "inline" && "@min-[520px]:flex-1",
                  depth === 0 && "font-display font-bold",
                )}
              />

              {isCard && node.answerLayout === "inline" && (
                <div className="flex min-w-0 items-start gap-1 @min-[520px]:flex-[1.2]">
                  <span className="mt-[9px] grid size-6 shrink-0 place-items-center text-[var(--primary)] sm:mt-[4px]" role="img" aria-label={`Card, ${node.cardTrigger}`}>
                    {Arrow && <Arrow size={14} aria-hidden />}
                  </span>
                  <span className="relative flex min-w-0 flex-1 items-start">
                    <AutoText
                      ref={(el) => { aRefs.current[node.nodeId] = el; }}
                      value={node.answer ?? ""}
                      placeholder={showSuggestion ? "" : "Answer…"}
                      onChange={(e) => patch(node.nodeId, { answer: e.target.value.replace(/\n/g, " "), aiDrafted: false })}
                      onFocus={() => onActiveRow(node.nodeId)}
                      onKeyDown={(e) => {
                        // Tab accepts the AI draft. It lands marked as AI-written and
                        // stays that way until edited - ADR-003's gate means nothing
                        // AI-authored is silently treated as reviewed.
                        if (e.key === "Tab" && showSuggestion) {
                          e.preventDefault();
                          patch(node.nodeId, { answer: suggestion.text, aiDrafted: true });
                          setSuggestion(null);
                        } else if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault(); addSibling(node);
                        } else if (e.key === "Backspace" && !node.answer) {
                          e.preventDefault(); dropCard(node);
                        }
                      }}
                      aria-label="Card answer"
                      className={cx(
                        "min-h-11 w-full min-w-0 resize-none overflow-hidden rounded-[6px] bg-transparent px-1.5 py-2.5 text-[15px] leading-5 text-[var(--ink)] placeholder:text-[var(--faint)] sm:min-h-0 sm:py-[7px] sm:text-[14px]",
                        node.aiDrafted && "bg-[var(--primary-faint)]",
                      )}
                    />
                    {showSuggestion && (
                      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-1.5 px-1.5 py-2.5 text-[15px] leading-5 text-[var(--faint)] sm:py-[7px] sm:text-[14px]">
                        <kbd className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-soft)] px-1 py-px text-[10px] font-semibold text-[var(--muted)]">Tab</kbd>
                        <span className="line-clamp-2">{suggestion.text}</span>
                      </span>
                    )}
                  </span>
                </div>
              )}
              {isCard && node.answerLayout === "children" && (
                <span className="flex items-center gap-1 px-1.5 pb-1 text-[12px] text-[var(--muted)]">
                  <ArrowDown size={13} aria-hidden className="text-[var(--primary)]" /> Answer is the list below
                </span>
              )}
              {isCard && node.answerLayout === "block" && (
                <span className="flex items-center gap-1 px-1.5 pb-1 text-[12px] text-[var(--muted)]">
                  <LineChart size={13} aria-hidden className="text-[var(--primary)]" /> Answer is a diagram
                </span>
              )}
            </div>

            <span className="flex shrink-0 items-center gap-1 sm:mt-[2px]">
              {isCard && node.aiDrafted && (
                <span
                  title="AI draft — review before it counts"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--primary-faint)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--primary)]"
                >
                  <Sparkles size={10} aria-hidden /> AI
                </span>
              )}
              <Menu label={`Row options: ${node.text || "empty row"}`} align="end" trigger={(open) => <RowMenuTrigger open={open} />}>
                {isCard ? (
                  <>
                    {(["inline", "children"] as const).map((layout) => (
                      <MenuItem key={layout} onClick={() => patch(node.nodeId, { answerLayout: layout })}>
                        {layout === "inline" ? <ArrowRight size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />}
                        {LAYOUT_LABEL[layout]}{node.answerLayout === layout ? " ✓" : ""}
                      </MenuItem>
                    ))}
                    <MenuItem onClick={() => dropCard(node)}><Undo2 size={14} aria-hidden /> Turn back into a bullet</MenuItem>
                  </>
                ) : (
                  <MenuItem onClick={() => { onChange(makeCard(nodes, node.nodeId, "basic")); ask(node.nodeId, "a"); }}>
                    <ArrowRight size={14} aria-hidden /> Make flashcard
                  </MenuItem>
                )}
                <MenuItem danger onClick={() => deleteRow(node)}><Trash2 size={14} aria-hidden /> Delete row</MenuItem>
              </Menu>
            </span>
          </div>

          {isCard && node.answerLayout === "inline" && node.answerLatex && (
            <div className="mt-1 pl-8 text-[15px] text-[var(--ink-soft)] sm:pl-12" style={{ marginLeft: depth * 14 }}>
              <InlineMath value={node.answerLatex} />
            </div>
          )}
          {isCard && node.answerLayout === "block" && (
            <div
              className="mt-1 mr-2 flex items-center gap-2 rounded-[10px] border border-dashed border-[var(--line-strong)] bg-[var(--surface-soft)] px-3 py-2 text-[12.5px] text-[var(--muted)]"
              style={{ marginLeft: depth * 14 + 30 }}
            >
              <LineChart size={15} aria-hidden />
              <p>A diagram or graph answers this card — it will not fit on a line.</p>
            </div>
          )}

          {kids.length > 0 && !node.collapsed && <ul>{render(node.nodeId, depth + 1)}</ul>}
        </li>
      );
    });

  return (
    <>
      <ul className="@container grid gap-px">{render(null, 0)}</ul>
      {slashOpen && slashNode && qRefs.current[slashNode.nodeId] && (
        <SlashMenu
          anchor={qRefs.current[slashNode.nodeId]!} items={slashItems} active={slashActive} listId={slashListId}
          onHover={setSlashIndex} onPick={(item) => pickSlash(slashNode, item)}
        />
      )}
    </>
  );
}
