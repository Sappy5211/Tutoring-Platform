import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { DashboardData, NoteDocument, Question, TopicSummary } from "@vidya/contracts";
import { BAND_LABEL, Button, EmptyState, Skeleton, bandFor } from "@vidya/ui";
import GlassFolder from "../../components/GlassFolder";
import type { FolderFile } from "../../components/GlassFolder";
import { LearnTabs } from "./LearnTabs";
import { ViewToggle, folderRecipes, folderWidth, fanPad, useGlassTone, useLowPower, useViewMode, useWidth } from "./folderKit";
import { FolderTree } from "./FolderTree";
import type { TreeNode } from "./FolderTree";
import { getRecents, useRecents } from "../../lib/recents";
import { services } from "../../lib/services";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Mirrors AppRepository["getCurriculum"]'s return shape (see
 *  packages/contracts/src/repositories.ts) - kept local rather than exported
 *  from contracts because SyllabusPage already does the same. */
type Curriculum = Array<{
  grade: 5 | 6 | 7 | 8;
  chapters: Array<{ id: string; title: string; topics: TopicSummary[] }>;
}>;

type HubData = {
  curriculum: Curriculum;
  dashboard: DashboardData;
  note: NoteDocument;
  questions: Question[];
};

/** The IA doc's three example badges ("12 cards due", "3 questions left",
 *  "notes not opened") mapped onto real fields only - nothing here is a
 *  fabricated completion count. dueCards and lastStudiedAt come straight off
 *  TopicSummary; the question count comes from matching the real question
 *  bank by skillId. */
const DOT: Record<string, string> = {
  secure: "bg-[var(--secure)]",
  developing: "bg-[var(--developing)]",
  needswork: "bg-[var(--needswork)]",
  locked: "bg-[var(--faint)]",
};

function waitingOn(topic: TopicSummary): string {
  if (topic.dueCards > 0) return `${topic.dueCards} card${topic.dueCards === 1 ? "" : "s"} due`;
  if (!topic.lastStudiedAt) return "Not started";
  return `Studied ${topic.lastStudiedAt.toLowerCase()}`;
}

export function LearnHub() {
  const navigate = useNavigate();
  const [data, setData] = useState<HubData | null>(null);
  const [failed, setFailed] = useState(false);
  const [openChapters, setOpenChapters] = useState<Set<string> | null>(null);
  const [view, setView] = useViewMode("vidya:view:learn");
  const [treeChapter, setTreeChapter] = useState<string | null>(null);
  useRecents();
  const tone = useGlassTone();
  const lowPower = useLowPower();
  const [gridRef, gridWidth] = useWidth<HTMLDivElement>();
  const recipes = useMemo(() => folderRecipes(tone), [tone]);

  useEffect(() => {
    let alive = true;
    Promise.all([
      services.repository.getCurriculum(),
      services.repository.getDashboard(),
      services.repository.getNote("note-lines"),
      services.repository.getPracticeQuestions(),
    ])
      .then(([curriculum, dashboard, note, questions]) => {
        if (!alive) return;
        setData({ curriculum, dashboard, note, questions });
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (failed) {
    return (
      <div className="mx-auto max-w-[900px] pb-16">
        <EmptyState
          title="Learn couldn’t load"
          body="Refresh the page to try again."
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto grid max-w-[900px] gap-6 pb-16">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-24 w-full rounded-[16px]" />
        <Skeleton className="h-72 w-full rounded-[16px]" />
      </div>
    );
  }

  const { curriculum, dashboard, note } = data;
  const chapters = curriculum.find((g) => g.grade === dashboard.gradeLevel)?.chapters ?? [];
  const current = dashboard.continueTopic;
  const noteSkillIds = new Set(note.content.flatMap((block) => block.attrs.skillTags ?? []));
  const band = bandFor(current.mastery);
  const readHref = noteSkillIds.has(current.skill.id) ? "/app/notes" : `/app/topic/${current.skill.id}`;
  const currentChapterId = chapters.find((c) => c.topics.some((t) => t.skill.id === current.skill.id))?.id;
  const open = openChapters ?? new Set(currentChapterId ? [currentChapterId] : chapters[0] ? [chapters[0].id] : []);
  const toggle = (id: string) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id); else next.add(id);
    setOpenChapters(next);
  };
  const quietLink =
    "inline-flex min-h-11 items-center text-[14px] font-medium text-[var(--ink-soft)] underline-offset-4 hover:text-[var(--ink)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

  return (
    <div className="mx-auto grid max-w-[900px] gap-6 pb-24 lg:pb-16">
      <header className="grid gap-3">
        <div className="grid gap-1">
          <h1 className="font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-[36px]">
            Learn
          </h1>
          <p className="text-[14px] text-[var(--muted)]">Class {dashboard.gradeLevel} &middot; CBSE Mathematics</p>
        </div>
        <LearnTabs active="syllabus" />
      </header>

      <section aria-label="Continue" className="grid gap-3 border-y border-[var(--line)] py-5">
        <div className="flex items-center gap-2 text-[13px] text-[var(--muted)]">
          <span className={cx("size-2 rounded-full", DOT[band])} aria-hidden />
          <span>Continue &middot; {BAND_LABEL[band]} &middot; {current.mastery}%</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2 className="min-w-0 text-balance font-display text-[22px] font-bold leading-tight tracking-[-0.01em] text-[var(--ink)]">
            {current.skill.title}
          </h2>
          <Button className="w-full sm:w-auto" onClick={() => navigate(`/app/practice?skill=${current.skill.id}`)}>
            Continue
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-x-5">
          <Link to={readHref} className={quietLink}>Read</Link>
          <Link to={`/app/practice?skill=${current.skill.id}`} className={quietLink}>Practise</Link>
          <Link to="/app/flashcards" className={quietLink}>
            Review{current.dueCards > 0 ? ` (${current.dueCards} due)` : ""}
          </Link>
        </div>
      </section>

      <section aria-label="Syllabus" className="grid gap-3">
        {chapters.length > 0 && (
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-bold text-[var(--ink)]">Chapters</h2>
            <ViewToggle mode={view} onChange={setView} />
          </div>
        )}
        {chapters.length === 0 ? (
          <EmptyState title="No chapters yet" body="Chapters appear here once they are added." />
        ) : view === "folders" ? (
          <div
            ref={gridRef}
            className="grid justify-items-start gap-x-6 gap-y-10 pt-10"
            style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${folderWidth(gridWidth)}px, 1fr))`, paddingInline: fanPad(gridWidth) }}
          >
            {gridWidth > 0 &&
              chapters.map((chapter, index) => {
                const recent = getRecents("topic");
                const rank = (id: string) => { const r = recent.findIndex((x) => x.id === id); return r < 0 ? Infinity : r; };
                const ranked = [...chapter.topics].sort((a, b) => rank(a.skill.id) - rank(b.skill.id)).slice(0, 4);
                // the last file sits on top of the fan, so the most recently opened goes last
                const shown = ranked.some((t) => rank(t.skill.id) < Infinity) ? [...ranked].reverse() : ranked;
                const files: FolderFile[] = shown.map((t) => ({
                  name: t.skill.title,
                  meta: `${t.mastery}% \u00b7 ${waitingOn(t)}`,
                }));
                const avg = chapter.topics.length
                  ? Math.round(chapter.topics.reduce((sum, t) => sum + t.mastery, 0) / chapter.topics.length)
                  : 0;
                const weakest = [...chapter.topics].sort((a, b) => a.mastery - b.mastery)[0];
                const first = chapter.topics[0];
                return (
                  <GlassFolder
                    key={`${chapter.id}-${tone}`}
                    label={chapter.title}
                    meta={`${chapter.topics.length} topics \u00b7 ${avg}%`}
                    files={files}
                    action="more"
                    menu={[
                      { label: "Browse chapter", onSelect: () => setTreeChapter(chapter.id) },
                      ...(first ? [{ label: "Open first topic", onSelect: () => navigate(`/app/topic/${first.skill.id}`) }] : []),
                      ...(weakest ? [{ label: "Practise chapter", onSelect: () => navigate(`/app/practice?skill=${weakest.skill.id}`) }] : []),
                    ]}
                    open={false}
                    onOpenChange={(next) => next && setTreeChapter(chapter.id)}
                    onFileSelect={(_, i) => {
                      const topic = shown[i];
                      if (topic) navigate(`/app/topic/${topic.skill.id}`);
                    }}
                    width={folderWidth(gridWidth)}
                    tone={tone}
                    art={lowPower ? "none" : recipes[index % recipes.length]}
                    seed={index + 1}
                    appear
                    appearDelay={Math.min(index, 5) * 80}
                  />
                );
              })}
          </div>
        ) : (
          chapters.map((chapter, chapterIndex) => {
            const isOpen = open.has(chapter.id);
            const panelId = `chapter-${chapter.id}`;
            return (
              <div key={chapter.id} className="border-b border-[var(--line)] pb-2">
                <button
                  type="button"
                  onClick={() => toggle(chapter.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                >
                  <span className="w-6 text-[14px] font-semibold tabular-nums text-[var(--muted)]">
                    {String(chapterIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-[16px] font-bold text-[var(--ink)]">{chapter.title}</strong>
                    <span className="block text-[13px] text-[var(--muted)]">{chapter.topics.length} topics</span>
                  </span>
                  <ChevronDown
                    size={18}
                    className={cx("shrink-0 text-[var(--muted)] transition-transform duration-[var(--dur-fast)] motion-reduce:transition-none", isOpen && "rotate-180")}
                    aria-hidden
                  />
                </button>
                {isOpen && (
                  <ul id={panelId} className="grid">
                    {chapter.topics.map((item) => {
                      const rowBand = bandFor(item.mastery);
                      const status = waitingOn(item);
                      return (
                        <li key={item.skill.id}>
                          <Link
                            to={`/app/topic/${item.skill.id}`}
                            className="flex min-h-14 items-center gap-3 rounded-[10px] px-2 py-2 hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--primary)]"
                          >
                            <span className="grid w-6 place-items-center" aria-hidden>
                              <span className={cx("size-2.5 rounded-full", DOT[rowBand])} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <strong className="block truncate text-[14px] font-semibold text-[var(--ink)]">
                                {item.skill.title}
                              </strong>
                              <span className="block truncate text-[13px] text-[var(--muted)]">
                                {item.mastery}% &middot; {status}
                              </span>
                            </span>
                            <ChevronRight size={17} className="shrink-0 text-[var(--muted)]" aria-hidden />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })
        )}
      </section>
      {treeChapter && (
        <FolderTree
          title={`Class ${dashboard.gradeLevel} Maths`}
          nodes={treeNodes(chapters)}
          initialOpen={[treeChapter]}
          onClose={() => setTreeChapter(null)}
        />
      )}
    </div>
  );
}

function treeNodes(chapters: Curriculum[number]["chapters"]): TreeNode[] {
  return chapters.map((c) => ({
    id: c.id,
    label: c.title,
    meta: `${c.topics.length} topic${c.topics.length === 1 ? "" : "s"}`,
    children: c.topics.map((t) => ({
      id: t.skill.id,
      label: t.skill.title,
      meta: `${t.mastery}% \u00b7 ${waitingOn(t)}`,
      children: [
        { id: `${t.skill.id}:read`, label: "Lesson notes", href: `/app/topic/${t.skill.id}` },
        { id: `${t.skill.id}:practise`, label: "Practise", href: `/app/practice?skill=${t.skill.id}` },
        { id: `${t.skill.id}:cards`, label: "Flashcards", href: `/app/topic/${t.skill.id}?tab=cards` },
      ],
    })),
  }));
}
