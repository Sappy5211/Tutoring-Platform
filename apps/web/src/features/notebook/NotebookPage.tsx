import {
  ChevronRight, FileText, FolderClosed, FolderOpen, Layers, PanelLeftClose, PanelLeftOpen, PenLine,
  Plus, Sparkles, StickyNote, X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import type { OutlineNode } from "@vidya/contracts";
import { Button, Card, Chip, EmptyState, IconButton } from "@vidya/ui";
import { useAppStore } from "../../lib/store";
import { materialRoute } from "../materials/data";
import { DOCS, FOLDERS } from "./data";
import { DocumentMenu, EditorToolbar, type DocMenuItem } from "./EditorToolbar";
import { NewNoteChooser } from "./NewNoteChooser";
import {
  COURSE_DOC_ID, COURSE_DOC_TITLE, courseNodesFor, listHandwritten, useNotebookStore,
} from "./notebookStore";
import { addAfter, makeCard, type CardKind } from "./outlineOps";
import { cardCount, dueCount, reviewHref, useDeck } from "../flashcards/deck";
import { Outliner, type FocusReq } from "./Outliner";
import { ActionToast, ConfirmDialog, Sheet } from "./Sheet";
import { useOutlineHistory } from "./useOutlineHistory";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
const HINT_KEY = "vidya:notebook:hint-dismissed";

type Tab = "notes" | "cards";

/** Adopts notes created before the notebook had its own storage (onboarding's
 *  first card) so they persist and open like any other note. */
export function useAdoptLegacyNotes() {
  const legacy = useAppStore((s) => s.personalNotes);
  const adopt = useNotebookStore((s) => s.adoptLegacy);
  useEffect(() => {
    const bullets = legacy.filter((n) => n.mode === "bullet");
    if (bullets.length) adopt(bullets);
  }, [legacy, adopt]);
}

const rowClass = "flex min-h-11 w-full items-center gap-2 rounded-[8px] py-1.5 pr-2 text-left text-[14px] cursor-pointer sm:min-h-9 sm:text-[13px]";

function DocRow({ active, onClick, icon, label, indent = 8 }: {
  active: boolean; onClick: () => void; icon: React.ReactNode; label: string; indent?: number;
}) {
  return (
    <button
      onClick={onClick}
      aria-current={active || undefined}
      style={{ paddingLeft: indent }}
      className={cx(rowClass, active ? "bg-[var(--primary-faint)] font-semibold text-[var(--primary)]" : "text-[var(--ink-soft)] hover:bg-[var(--surface-soft)]")}
    >
      {icon}<span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-2 pb-3">
      <h3 className="px-2 pb-1 pt-2 text-[12px] font-semibold text-[var(--muted)]">{title}</h3>
      <ul className="grid gap-px">{children}</ul>
    </div>
  );
}

/** File tree: your notes, handwritten pages, and the course library. */
function NotesTree({ activeDoc, onNavigate }: { activeDoc: string; onNavigate: (to: string) => void }) {
  const notes = useNotebookStore((s) => s.notes);
  const handwritten = useMemo(listHandwritten, []);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set(["f-class-5-maths", "f-large-numbers-place-value"]));
  const toggle = (id: string) => setOpenIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const folders = (parentId: string | null, depth: number): React.ReactNode =>
    FOLDERS.filter((f) => f.parentId === parentId).sort((a, b) => a.order - b.order).map((folder) => {
      const open = openIds.has(folder.folderId);
      return (
        <li key={folder.folderId}>
          <button
            onClick={() => toggle(folder.folderId)} aria-expanded={open} style={{ paddingLeft: 8 + depth * 14 }}
            className={cx(rowClass, "font-medium text-[var(--ink-soft)] hover:bg-[var(--surface-soft)]")}
          >
            <ChevronRight size={12} aria-hidden className={cx("shrink-0 text-[var(--faint)] transition-transform motion-reduce:transition-none", open && "rotate-90")} />
            {open ? <FolderOpen size={14} aria-hidden className="shrink-0 text-[var(--muted)]" /> : <FolderClosed size={14} aria-hidden className="shrink-0 text-[var(--muted)]" />}
            <span className="min-w-0 flex-1 truncate">{folder.title}</span>
          </button>
          {open && (
            <ul>
              {folders(folder.folderId, depth + 1)}
              {DOCS.filter((d) => d.folderId === folder.folderId).map((doc) => (
                <li key={doc.docId}>
                  <DocRow
                    active={doc.docId === activeDoc} onClick={() => onNavigate(materialRoute(doc.docId))}
                    icon={<FileText size={13} aria-hidden className="shrink-0" />} label={doc.title} indent={8 + (depth + 1) * 14}
                  />
                </li>
              ))}
            </ul>
          )}
        </li>
      );
    });

  return (
    <nav aria-label="Notebook files" className="py-1">
      <Section title="My notes">
        {notes.length === 0 && <li className="px-2 py-1.5 text-[13px] text-[var(--muted)]">No notes yet. Use + to start one.</li>}
        {notes.map((n) => (
          <li key={n.docId}>
            <DocRow active={n.docId === activeDoc} onClick={() => onNavigate(`/app/notebook/${n.docId}`)}
              icon={<StickyNote size={13} aria-hidden className="shrink-0" />} label={n.title || "Untitled note"} />
          </li>
        ))}
        {handwritten.map((h) => (
          <li key={h.id}>
            <DocRow active={false} onClick={() => onNavigate(h.url)}
              icon={<PenLine size={13} aria-hidden className="shrink-0" />} label={h.title} />
          </li>
        ))}
      </Section>
      <Section title="Course notes">
        <li>
          <DocRow active={activeDoc === COURSE_DOC_ID} onClick={() => onNavigate(`/app/notebook/${COURSE_DOC_ID}`)}
            icon={<FileText size={13} aria-hidden className="shrink-0" />} label={COURSE_DOC_TITLE} />
        </li>
        {folders(null, 0)}
      </Section>
    </nav>
  );
}

export function NotebookPage() {
  const { docId = "" } = useParams();
  useAdoptLegacyNotes();
  const own = useNotebookStore((s) => s.notes.find((n) => n.docId === docId));
  const courseNodes = useNotebookStore((s) => s.courseNodes);

  const target = materialRoute(docId);
  if (target !== `/app/notebook/${docId}`) return <Navigate replace to={target} />;

  // A freshly adopted legacy note appears one render after mount; treat the
  // own- prefix as "might arrive" only if the store already has it.
  const nodes = own ? own.nodes : courseNodesFor(docId, courseNodes);
  if (!nodes) {
    return (
      <div className="mx-auto w-full max-w-[560px] py-10">
        <EmptyState
          icon={<FileText size={26} aria-hidden />}
          title="This note isn't here"
          body="It may have been deleted, or it was made on another device. Notes are saved on the device you wrote them on."
          action={<Link to="/app/notebook" className="text-[14px] font-semibold text-[var(--primary)] hover:underline">Back to my notes</Link>}
        />
      </div>
    );
  }
  return <Editor key={docId} docId={docId} nodes={nodes} title={own ? own.title : COURSE_DOC_TITLE} isOwn={Boolean(own)} />;
}

function Editor({ docId, nodes, title, isOwn }: { docId: string; nodes: OutlineNode[]; title: string; isOwn: boolean }) {
  const navigate = useNavigate();
  const saveNodes = useNotebookStore((s) => s.saveNodes);
  const renameNote = useNotebookStore((s) => s.renameNote);
  const deleteNote = useNotebookStore((s) => s.deleteNote);
  const saveError = useNotebookStore((s) => s.saveError);

  const [tab, setTab] = useState<Tab>("notes");
  const [treeOpen, setTreeOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [focus, setFocus] = useState<FocusReq | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [undoToast, setUndoToast] = useState<string | null>(null);
  const [hintGone, setHintGone] = useState(() => {
    try { return localStorage.getItem(HINT_KEY) === "1"; } catch { return false; }
  });

  const save = useCallback((next: OutlineNode[]) => saveNodes(docId, next), [saveNodes, docId]);
  const { commit, undo, redo, canUndo, canRedo } = useOutlineHistory(nodes, save);

  const cards = useMemo(() => nodes.filter((n) => n.cardTrigger !== null), [nodes]);
  const aiPending = cards.filter((c) => c.aiDrafted).length;
  const askFocus = (id: string, field: "q" | "a" = "q") => setFocus({ id, field, seq: Date.now() });
  const currentId = activeId && nodes.some((n) => n.nodeId === activeId) ? activeId : null;

  // Subscribing to the deck re-renders the chip when cards are rated or added.
  useDeck();
  const deckCards = cardCount({ docId });
  const due = deckCards > 0 ? dueCount({ docId }) : 0;
  const makeCardNow = (kind: CardKind) => {
    let base = nodes;
    let id = currentId;
    if (!id) { const r = addAfter(nodes, null, docId); base = r.nodes; id = r.id; }
    commit(makeCard(base, id, kind));
    askFocus(id, kind === "multi_line" ? "q" : "a");
  };
  const doUndo = () => { if (undo()) setUndoToast(null); };

  const dismissHint = () => {
    setHintGone(true);
    try { localStorage.setItem(HINT_KEY, "1"); } catch { /* per-viewer convenience only */ }
  };

  const menuItems: DocMenuItem[] = [
    { id: "undo", label: "Undo", shortcut: "Ctrl Z", disabled: !canUndo },
    { id: "tutor", label: "Ask VIDYA about this page" },
    ...(cards.length > 0 ? [{ id: "cards", label: "Review flashcards" }] : []),
    ...(isOwn ? [{ id: "delete", label: "Delete note", danger: true }] : []),
  ];
  const onMenu = (id: string) => {
    if (id === "undo") doUndo();
    else if (id === "tutor") window.dispatchEvent(new Event("vidya:open-ai"));
    else if (id === "cards") navigate(reviewHref({ docId }));
    else if (id === "delete") setConfirmDelete(true);
  };

  const TABS: { id: Tab; label: string; icon: typeof StickyNote }[] = [
    { id: "notes", label: "Notes", icon: FileText },
    { id: "cards", label: `Flashcards (${cards.length})`, icon: Layers },
  ];

  const go = (to: string) => { setSheetOpen(false); navigate(to); };

  return (
    <div className="flex min-w-0 gap-6">
      <aside aria-label="Notebook files" className={cx(
        "hidden shrink-0 overflow-hidden border-r border-[var(--line)] transition-[width] duration-200 motion-reduce:transition-none lg:block",
        treeOpen ? "w-[248px]" : "w-0 border-transparent",
      )}>
        <div className="flex w-[248px] items-center gap-1 border-b border-[var(--line)] px-2 py-2">
          <IconButton label={treeOpen ? "Collapse file list" : "Expand file list"} onClick={() => setTreeOpen((v) => !v)}>
            {treeOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
          </IconButton>
          <strong className="flex-1 truncate text-[13px] font-semibold text-[var(--ink)]">Notebook</strong>
          <IconButton label="New note" onClick={() => setChooserOpen(true)}><Plus size={16} /></IconButton>
        </div>
        <div className="w-[248px]"><NotesTree activeDoc={docId} onNavigate={go} /></div>
      </aside>
      {/* The collapsed rail needs a way back: the toggle lives in the header too. */}

      <section className="min-w-0 flex-1">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 pb-2 text-[13px]">
          <span className="flex min-w-0 items-center gap-2">
            <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setSheetOpen(true)}>
              <FolderOpen size={15} aria-hidden /> Notes
            </Button>
            {!treeOpen && (
              <IconButton label="Expand file list" className="hidden lg:grid" onClick={() => setTreeOpen(true)}><PanelLeftOpen size={16} /></IconButton>
            )}
            <Link to="/app/notebook" className="text-[var(--muted)] hover:text-[var(--ink)]">My notes</Link>
          </span>
          <span role="status" className={saveError ? "text-[var(--needswork-ink)]" : "text-[var(--muted)]"}>
            {saveError ? "Couldn't save on this device. Storage may be full or blocked." : "Saved on this device"}
          </span>
        </nav>

        <header className="flex flex-wrap items-start justify-between gap-3 pb-4">
          <div className="min-w-0 flex-1">
            {isOwn ? (
              <input
                value={title}
                onChange={(e) => renameNote(docId, e.target.value)}
                placeholder="Untitled note"
                aria-label="Note title"
                className="w-full min-w-0 rounded-[8px] border border-transparent bg-transparent px-1 py-1 font-display text-[26px] font-bold tracking-tight text-[var(--ink)] hover:bg-[var(--surface-soft)] focus-visible:bg-[var(--surface-soft)] focus-visible:outline-none"
              />
            ) : (
              <h1 className="font-display text-[26px] font-bold tracking-tight text-[var(--ink)] text-balance">{title}</h1>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {deckCards > 0 && (
              <Link
                to={reviewHref({ docId })}
                aria-label={`${deckCards} ${deckCards === 1 ? "card" : "cards"}, ${due} due. Review this note's cards`}
                className="inline-flex min-h-11 items-center rounded-[10px] px-1 sm:min-h-8 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]"
              >
                <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[12px] font-semibold tabular-nums text-[var(--ink-soft)] hover:bg-[var(--surface-strong)]">
                  {deckCards} {deckCards === 1 ? "card" : "cards"} · {due} due
                </span>
              </Link>
            )}
            {aiPending > 0 && (
              <Chip tone="neutral"><Sparkles size={11} aria-hidden /> {aiPending} AI draft{aiPending === 1 ? "" : "s"} to review</Chip>
            )}
            <DocumentMenu items={menuItems} onPick={onMenu} />
          </div>
        </header>

        <div role="tablist" aria-label="Notebook view" className="flex items-center gap-1 overflow-x-auto border-b border-[var(--line)]">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={cx(
                "flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-[13px] font-semibold cursor-pointer transition-colors motion-reduce:transition-none",
                tab === id ? "border-[var(--ink)] text-[var(--ink)]" : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]",
              )}
            >
              <Icon size={15} aria-hidden />{label}
            </button>
          ))}
        </div>

        {tab === "notes" && (
          <>
            {!hintGone && cards.length === 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-[10px] bg-[var(--surface-soft)] px-3 py-2 text-[13px] text-[var(--ink-soft)]">
                <span className="min-w-0 flex-1">
                  Tip: type <kbd className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-1 text-[12px] font-semibold">/</kbd> for options, or end a line with <kbd className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-1 text-[12px] font-semibold">&gt;&gt;</kbd> to make it a flashcard.
                </span>
                <button onClick={dismissHint} aria-label="Dismiss tip" className="grid size-8 shrink-0 place-items-center rounded-[6px] text-[var(--muted)] hover:bg-[var(--surface-strong)] cursor-pointer">
                  <X size={14} aria-hidden />
                </button>
              </p>
            )}
            <Card
              className="mt-4 p-3 sm:p-5"
              onKeyDown={(e) => {
                const mod = e.metaKey || e.ctrlKey;
                if (!mod) return;
                const k = e.key.toLowerCase();
                if (k === "z" && !e.shiftKey) { e.preventDefault(); doUndo(); }
                else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); redo(); }
              }}
            >
              <Outliner
                nodes={nodes} onChange={commit} docId={docId}
                focus={focus} onFocus={setFocus} onActiveRow={setActiveId}
                onRowDeleted={(n) => setUndoToast(n > 1 ? `Deleted ${n} rows` : "Row deleted")}
                firstPlaceholder="Start typing, / for options, or end a line with >> for a flashcard"
              />
            </Card>
            <EditorToolbar
              onMakeCard={makeCardNow}
              onUndo={doUndo} onRedo={redo} canUndo={canUndo} canRedo={canRedo}
            />
          </>
        )}

        {tab === "cards" && (
          <Card className="mt-4 grid gap-1 p-3">
            {cards.length === 0 ? (
              <p className="p-3 text-[14px] text-[var(--muted)]">
                No flashcards on this page yet. End a line with <kbd className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-soft)] px-1 text-[12px] font-semibold">&gt;&gt;</kbd> to make one.
              </p>
            ) : cards.map((card) => (
              <article key={card.nodeId} className="flex items-start gap-3 rounded-[10px] px-3 py-2.5 hover:bg-[var(--surface-soft)]">
                <div className="min-w-0 flex-1">
                  <strong className="block break-words text-[14px] font-semibold text-[var(--ink)]">{card.text || "Untitled card"}</strong>
                  <span className="block break-words text-[13px] text-[var(--muted)]">
                    {card.answerLayout === "children" ? "Answer is the list below it"
                      : card.answerLayout === "block" ? "Answer is a diagram" : card.answer || "No answer yet"}
                  </span>
                </div>
                {card.aiDrafted && <Chip tone="neutral"><Sparkles size={11} aria-hidden /> AI draft</Chip>}
              </article>
            ))}
            <Link to={reviewHref({ docId })} className="inline-flex min-h-11 items-center justify-self-start px-3 text-[13px] font-semibold text-[var(--primary)] hover:underline">
              Review these cards →
            </Link>
          </Card>
        )}
      </section>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Notebook">
        <div className="px-3 pt-3">
          <Button size="sm" onClick={() => { setSheetOpen(false); setChooserOpen(true); }}><Plus size={15} aria-hidden /> New note</Button>
        </div>
        <NotesTree activeDoc={docId} onNavigate={go} />
      </Sheet>
      <NewNoteChooser open={chooserOpen} onClose={() => setChooserOpen(false)} />
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${title || "Untitled note"}”?`}
        body="The note and its flashcards leave your notebook. You can undo this right after."
        confirmLabel="Delete note" cancelLabel="Keep note"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => { setConfirmDelete(false); deleteNote(docId); navigate("/app/notebook"); }}
      />
      {undoToast && <ActionToast message={undoToast} actionLabel="Undo" onAction={doUndo} onClose={() => setUndoToast(null)} />}
    </div>
  );
}
