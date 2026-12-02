import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Search, X } from "lucide-react";

/** The conventional tree a folder opens into (D35): chapter -> topics -> lessons, or deck -> cards.
 *  WAI-ARIA tree: one tab stop (roving tabindex), arrows move/expand, Home/End, type-ahead, Enter opens. */
export interface TreeNode {
  id: string;
  label: string;
  meta?: string;
  href?: string;
  children?: TreeNode[];
}

interface Row {
  node: TreeNode;
  level: number;
  parent: string | null;
  expandable: boolean;
  expanded: boolean;
}

function filterTree(nodes: TreeNode[], q: string): TreeNode[] {
  if (!q) return nodes;
  const out: TreeNode[] = [];
  for (const n of nodes) {
    const kids = n.children ? filterTree(n.children, q) : [];
    if (n.label.toLowerCase().includes(q) || kids.length) {
      out.push({ ...n, children: n.label.toLowerCase().includes(q) && !kids.length ? n.children : kids });
    }
  }
  return out;
}

export function FolderTree({ title, nodes, initialOpen, onClose }: { title: string; nodes: TreeNode[]; initialOpen: string[]; onClose: () => void }) {
  const navigate = useNavigate();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(initialOpen));
  const [active, setActive] = useState<string>(initialOpen[initialOpen.length - 1] ?? nodes[0]?.id ?? "");
  // Rows rise in a 40ms stagger only while the sheet opens; later expands and filtering stay still.
  const [entering, setEntering] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setEntering(false), 700); return () => window.clearTimeout(t); }, []);
  const typed = useRef({ text: "", at: 0 });
  const q = query.trim().toLowerCase();
  const tree = useMemo(() => filterTree(nodes, q), [nodes, q]);

  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeNode[], level: number, parent: string | null) => {
      for (const node of list) {
        const expandable = !!node.children?.length;
        const isOpen = expandable && (q ? true : expanded.has(node.id));
        out.push({ node, level, parent, expandable, expanded: isOpen });
        if (isOpen) walk(node.children!, level + 1, node.id);
      }
    };
    walk(tree, 1, null);
    return out;
  }, [tree, expanded, q]);

  const activeId = rows.some((r) => r.node.id === active) ? active : rows[0]?.node.id;

  // modal behaviour: focus in, Escape closes, Tab stays inside, focus returns to the folder
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus());
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>('button, input, [role="treeitem"][tabindex="0"]'));
      const first = items[0], last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", onKey); previous?.focus?.(); };
  }, [onClose]);

  const focusRow = (id: string) => {
    setActive(id);
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"]`)?.focus());
  };
  const toggle = (id: string, open: boolean) =>
    setExpanded((prev) => { const next = new Set(prev); if (open) next.add(id); else next.delete(id); return next; });
  const openRow = (row: Row) => {
    if (row.expandable) toggle(row.node.id, !row.expanded);
    else if (row.node.href) { onClose(); navigate(row.node.href); }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = rows.findIndex((r) => r.node.id === activeId);
    const row = rows[i];
    if (!row) return;
    const go = (j: number) => { const t = rows[Math.max(0, Math.min(rows.length - 1, j))]; if (t) focusRow(t.node.id); };
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); go(i + 1); break;
      case "ArrowUp": e.preventDefault(); go(i - 1); break;
      case "Home": e.preventDefault(); go(0); break;
      case "End": e.preventDefault(); go(rows.length - 1); break;
      case "ArrowRight":
        e.preventDefault();
        if (row.expandable && !row.expanded) toggle(row.node.id, true);
        else if (row.expandable) go(i + 1);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (row.expandable && row.expanded && !q) toggle(row.node.id, false);
        else if (row.parent) focusRow(row.parent);
        break;
      case "Enter": case " ": e.preventDefault(); openRow(row); break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          const t = typed.current;
          t.text = now - t.at > 700 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
          t.at = now;
          const from = t.text.length === 1 ? i + 1 : i;
          const order = [...rows.slice(from), ...rows.slice(0, from)];
          const hit = order.find((r) => r.node.label.toLowerCase().startsWith(t.text));
          if (hit) focusRow(hit.node.id);
        }
    }
  };

  return (
    <div role="presentation" onMouseDown={onClose} className="tree-scrim fixed inset-0 z-[80] flex justify-end bg-black/30">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
        className="tree-sheet flex h-full w-full flex-col border-l border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)] sm:w-[400px]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] py-2 pl-4 pr-2">
          <h2 id={titleId} className="min-w-0 truncate text-[16px] font-bold text-[var(--ink)]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[8px] text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]">
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="border-b border-[var(--line)] p-3">
          <label className="flex min-h-11 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--surface-soft)] px-3 text-[var(--muted)] focus-within:border-[var(--primary)]">
            <Search size={16} aria-hidden />
            <span className="sr-only">Filter this folder</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
            />
          </label>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {rows.length === 0 ? (
            <p className="px-3 py-6 text-[14px] text-[var(--muted)]" role="status">Nothing matches &ldquo;{query}&rdquo;.</p>
          ) : (
            <ul role="tree" aria-label={title} onKeyDown={onKeyDown} className="grid gap-0.5">
              {rows.map((row, idx) => (
                <li key={row.node.id} role="none">
                  <div
                    role="treeitem"
                    data-row={row.node.id}
                    aria-level={row.level}
                    aria-expanded={row.expandable ? row.expanded : undefined}
                    tabIndex={row.node.id === activeId ? 0 : -1}
                    onClick={() => { setActive(row.node.id); openRow(row); }}
                    onFocus={() => setActive(row.node.id)}
                    style={{ paddingLeft: 8 + (row.level - 1) * 18, ...(entering ? { "--i": Math.min(idx, 5) } : {}) } as React.CSSProperties}
                    className={`${entering ? "tree-row--in " : ""}flex min-h-11 cursor-pointer items-center gap-2 rounded-[8px] pr-2 text-left hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]`}
                  >
                    <span className="grid size-5 shrink-0 place-items-center text-[var(--muted)]" aria-hidden>
                      {row.expandable && <ChevronRight size={15} className={`transition-transform motion-reduce:transition-none ${row.expanded ? "rotate-90" : ""}`} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[14px] text-[var(--ink)] ${row.level === 1 ? "font-bold" : "font-medium"}`}>{row.node.label}</span>
                      {row.node.meta && <span className="block truncate text-[12px] text-[var(--muted)]">{row.node.meta}</span>}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
