import { ArrowRight, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, Field, Input, Toast } from "@vidya/ui";
import { HandwritingCanvas, type Point, type Stroke } from "./HandwritingCanvas";

const DEFAULT_TITLE = "Untitled page";
const storageKey = (id: string) => `vidya:handwritten:${id}`;

interface PageCard { question: string; answer: string }
interface SavedPage { title: string; strokes: Stroke[]; cards: PageCard[] }
type SaveStatus = "saved" | "failed";

const isPoint = (value: unknown): value is Point =>
  typeof value === "object" && value !== null && typeof (value as Point).x === "number" && typeof (value as Point).y === "number";
const isStroke = (value: unknown): value is Stroke =>
  typeof value === "object" && value !== null
  && Array.isArray((value as Stroke).points) && (value as Stroke).points.every(isPoint);
const isCard = (value: unknown): value is PageCard =>
  typeof value === "object" && value !== null && typeof (value as PageCard).question === "string" && typeof (value as PageCard).answer === "string";

/** Reads one page from this device. Any failure (blocked storage, corrupt JSON)
 *  falls back to a blank page rather than crashing the editor. */
function readPage(id: string): SavedPage | null {
  try {
    const raw = window.localStorage.getItem(storageKey(id));
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SavedPage> | null;
    if (!data || typeof data !== "object") return null;
    return {
      title: typeof data.title === "string" && data.title.trim() ? data.title : DEFAULT_TITLE,
      strokes: Array.isArray(data.strokes) ? data.strokes.filter(isStroke) : [],
      cards: Array.isArray(data.cards) ? data.cards.filter(isCard) : [],
    };
  } catch {
    return null;
  }
}

function writePage(id: string, page: SavedPage): boolean {
  try {
    window.localStorage.setItem(storageKey(id), JSON.stringify(page));
    return true;
  } catch {
    return false;
  }
}

const newPageId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** `/app/notebook/new/handwritten?p=<id>` — each page id has its own saved record. */
export function HandwrittenPage() {
  const [params, setParams] = useSearchParams();
  const [fallbackId] = useState(newPageId);
  const pageId = params.get("p") || fallbackId;

  useEffect(() => {
    if (!params.get("p")) setParams({ p: pageId }, { replace: true });
  }, [params, pageId, setParams]);

  return <HandwrittenEditor key={pageId} pageId={pageId} />;
}

function HandwrittenEditor({ pageId }: { pageId: string }) {
  const [page, setPage] = useState<SavedPage>(() => readPage(pageId) ?? { title: DEFAULT_TITLE, strokes: [], cards: [] });
  const [initialStrokes] = useState<Stroke[]>(() => page.strokes);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [card, setCard] = useState<PageCard | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Autosave every change to this page (D17). The first run also records a
  // brand-new page id, so the page exists on the next visit.
  useEffect(() => {
    setStatus(writePage(pageId, page) ? "saved" : "failed");
  }, [page, pageId]);

  const canSaveCard = Boolean(card && (card.question.trim() || card.answer.trim()));

  const saveCard = () => {
    if (!card || !canSaveCard) return;
    const entry = { question: card.question.trim(), answer: card.answer.trim() };
    setPage((current) => ({ ...current, cards: [...current.cards, entry] }));
    setCard({ question: "", answer: "" });
    setToast("Card saved to this page");
  };

  return (
    <div className="mx-auto w-full max-w-[860px] pb-16">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 pt-2 pb-4 text-[13px]">
        <Link to="/app/notebook" className="text-[var(--muted)] hover:text-[var(--ink)]">Notebook</Link>
        <span className={status === "saved" ? "text-[var(--muted)]" : "text-[var(--danger)]"} role="status">
          {status === "saved" ? "Saved on this device" : "Could not save on this device"}
        </span>
      </nav>

      <header className="flex flex-wrap items-center gap-4 pb-6">
        <input
          value={page.title}
          onChange={(e) => setPage((current) => ({ ...current, title: e.target.value }))}
          aria-label="Page name"
          className="min-w-0 flex-1 rounded-[8px] border border-transparent bg-transparent px-1 py-1 font-display text-[26px] font-bold tracking-tight text-[var(--ink)] text-balance hover:bg-[var(--surface-soft)] focus-visible:bg-[var(--surface-soft)] focus-visible:outline-none"
        />
        {/* The arrow works here too: you write the question by hand, then
            attach a card to the page rather than to a line of text. */}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setCard(card ? null : { question: "", answer: "" })}
          aria-pressed={Boolean(card)}
        >
          <ArrowRight size={15} aria-hidden /> {card ? "Remove card" : "Add card"}
        </Button>
      </header>

      <HandwritingCanvas
        initialStrokes={initialStrokes}
        onChange={(strokes) => setPage((current) => ({ ...current, strokes }))}
      />

      {card && (
        <div className="mt-4 grid gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--primary-faint)] px-2.5 py-1 text-[12px] font-semibold text-[var(--primary)]">
            <ArrowRight size={12} aria-hidden /> Card on this page
          </span>
          <Field label="Question" hint="Leave blank if it is in your handwriting above.">
            {(id) => (
              <Input
                id={id}
                value={card.question}
                onChange={(e) => setCard({ ...card, question: e.target.value })}
                placeholder="Question…"
              />
            )}
          </Field>
          <Field label="Answer" hint="Type at least a question or an answer to save.">
            {(id) => (
              <Input
                id={id}
                value={card.answer}
                onChange={(e) => setCard({ ...card, answer: e.target.value })}
                placeholder="Answer…"
              />
            )}
          </Field>
          <Button size="sm" className="justify-self-start" onClick={saveCard} disabled={!canSaveCard}>
            <Check size={15} aria-hidden /> Save card
          </Button>
        </div>
      )}

      {page.cards.length > 0 && (
        <section aria-label="Saved cards on this page" className="mt-4">
          <h2 className="text-[13px] font-semibold text-[var(--muted)]">Cards on this page ({page.cards.length})</h2>
          <ul className="mt-2 grid gap-1.5">
            {page.cards.map((entry, index) => (
              <li key={index} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-[14px] text-[var(--ink)]">
                <span className="font-semibold">{entry.question || "Handwritten question"}</span>
                <span className="text-[var(--muted)]"> — {entry.answer || "No typed answer"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
