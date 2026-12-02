import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Button, EmptyState } from "@vidya/ui";
import GlassFolder from "../../components/GlassFolder";
import { listDecks, reviewHref, useDecks, useDueCount } from "../flashcards/deck";
import { FolderTree } from "./FolderTree";
import { recordRecent } from "../../lib/recents";
import { LearnTabs } from "./LearnTabs";
import { ViewToggle, folderRecipes, folderWidth, fanPad, useGlassTone, useLowPower, useViewMode, useWidth } from "./folderKit";

/** Where a deck's cards live, so "Browse" opens the real source instead of a dead end. */
function sourceHref(deck: ReturnType<typeof listDecks>[number]): { href: string; label: string } | null {
  if (deck.kind === "topic" && deck.skillId) return { href: `/app/topic/${deck.skillId}?tab=cards`, label: "Browse in topic" };
  if (deck.kind === "note" && deck.docId) return { href: `/app/notebook/${deck.docId}`, label: "Browse in note" };
  return null;
}

const dueText = (n: number) => (n > 0 ? `${n} due` : "None due");

export function CardsPage() {
  const navigate = useNavigate();
  const decks = useDecks();
  const totalDue = useDueCount();
  const [view, setView] = useViewMode("vidya:view:cards");
  const [treeDeck, setTreeDeck] = useState<string | null>(null);
  const tone = useGlassTone();
  const lowPower = useLowPower();
  const [gridRef, gridWidth] = useWidth<HTMLDivElement>();
  const recipes = useMemo(() => folderRecipes(tone), [tone]);

  return (
    <div className="mx-auto grid max-w-[900px] gap-6 pb-24 lg:pb-16">
      <header className="grid gap-3">
        <div className="grid gap-1">
          <h1 className="font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-[36px]">
            Learn
          </h1>
          <p className="text-[14px] text-[var(--muted)]">Cards from your notes and topics</p>
        </div>
        <LearnTabs active="cards" />
      </header>

      <section aria-label="Due today" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-y border-[var(--line)] py-5">
        <div>
          <p className="text-[18px] font-bold text-[var(--ink)]">{totalDue > 0 ? `${totalDue} card${totalDue === 1 ? "" : "s"} due` : "Nothing due right now"}</p>
          <p className="text-[14px] text-[var(--muted)]">
            {totalDue > 0 ? "A short review keeps them fresh." : "New cards appear here when you make them in a note."}
          </p>
        </div>
        {totalDue > 0 && (
          <Button className="w-full sm:w-auto" onClick={() => navigate(reviewHref({}))}>
            Review now
          </Button>
        )}
      </section>

      <section aria-label="Decks" className="grid gap-3">
        {decks.length === 0 ? (
          <EmptyState
            title="No cards yet"
            body="Type >> or :: in a note, or choose Make flashcard, and the card lands here."
            action={<Link to="/app/notebook" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-[var(--primary-strong)] underline-offset-4 hover:underline">Go to my notes</Link>}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[18px] font-bold text-[var(--ink)]">Decks</h2>
              <ViewToggle mode={view} onChange={setView} />
            </div>
            {view === "folders" ? (
              <div
                ref={gridRef}
                className="grid justify-items-start gap-x-6 gap-y-10 pt-10"
                style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${folderWidth(gridWidth)}px, 1fr))`, paddingInline: fanPad(gridWidth) }}
              >
                {gridWidth > 0 &&
                  decks.map((deck, index) => {
                    const source = sourceHref(deck);
                    return (
                      <GlassFolder
                        key={`${deck.id}-${tone}`}
                        label={deck.label}
                        meta={`${deck.cardCount} card${deck.cardCount === 1 ? "" : "s"} · ${dueText(deck.dueCount)}`}
                        files={deck.preview.slice(0, 5).map((front) => ({ name: front }))}
                        action="more"
                        menu={[
                          { label: "Browse deck", onSelect: () => setTreeDeck(deck.id) },
                          { label: "Review now", onSelect: () => navigate(reviewHref({ deckId: deck.id })) },
                          ...(source ? [{ label: source.label, onSelect: () => navigate(source.href) }] : []),
                        ]}
                        open={false}
                        onOpenChange={(next) => next && setTreeDeck(deck.id)}
                        onFileSelect={() => { recordRecent({ kind: "deck", id: deck.id, title: deck.label, href: reviewHref({ deckId: deck.id }) }); navigate(reviewHref({ deckId: deck.id })); }}
                        width={folderWidth(gridWidth)}
                        tone={tone}
                        art={lowPower ? "none" : recipes[(index + 1) % recipes.length]}
                        seed={index + 11}
                        appear
                        appearDelay={Math.min(index, 5) * 80}
                      />
                    );
                  })}
              </div>
            ) : (
              <ul className="grid">
                {decks.map((deck, deckIndex) => (
                  <li key={deck.id} className="m-stagger border-b border-[var(--line)]" style={{ "--i": deckIndex } as React.CSSProperties}>
                    <Link
                      to={reviewHref({ deckId: deck.id })}
                      className="flex min-h-14 items-center gap-3 rounded-[10px] px-2 py-2 hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                    >
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-[14px] font-semibold text-[var(--ink)]">{deck.label}</strong>
                        <span className="block truncate text-[13px] text-[var(--muted)]">
                          {deck.cardCount} card{deck.cardCount === 1 ? "" : "s"} &middot; {dueText(deck.dueCount)}
                        </span>
                      </span>
                      <span className="text-[13px] font-semibold text-[var(--primary-strong)]">Review</span>
                      <ChevronRight size={17} className="shrink-0 text-[var(--muted)]" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
      {treeDeck && (
        <FolderTree
          title="Decks"
          nodes={decks.map((d) => ({
            id: d.id,
            label: d.label,
            meta: `${d.cardCount} card${d.cardCount === 1 ? "" : "s"} \u00b7 ${dueText(d.dueCount)}`,
            children: [
              { id: `${d.id}:review`, label: d.dueCount > 0 ? `Review ${d.dueCount} due` : "Review deck", href: reviewHref({ deckId: d.id }) },
              ...d.preview.map((front, i) => ({ id: `${d.id}:c${i}`, label: front, href: reviewHref({ deckId: d.id }) })),
            ],
          }))}
          initialOpen={[treeDeck]}
          onClose={() => setTreeDeck(null)}
        />
      )}
    </div>
  );
}
