import { useEffect, useState } from "react";
import { Link, useLoaderData, useNavigate, useSearchParams } from "react-router-dom";
import { BookOpen, Bot, Layers3, Sparkles } from "lucide-react";
import katex from "katex";
import type { NoteBlock, TopicSummary } from "@vidya/contracts";
import { BAND_LABEL, Button, bandFor } from "@vidya/ui";
import { services } from "../../lib/services";
import { recordRecent } from "../../lib/recents";
import { askVidya } from "../ai/askVidya";
import { reviewHref, useDueCount } from "../flashcards/deck";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** The published note's blocks that teach this topic, or null once loaded and none exist. */
function useTopicBlocks(skillId: string) {
  const [blocks, setBlocks] = useState<NoteBlock[] | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setBlocks(undefined);
    services.repository
      .getNote("note-lines")
      .then((note) => {
        if (!alive) return;
        const own = note.content.filter((b) => b.attrs.skillTags?.includes(skillId));
        setBlocks(own.length ? own : null);
      })
      .catch(() => alive && setBlocks(null));
    return () => {
      alive = false;
    };
  }, [skillId]);
  return blocks;
}

function Block({ block }: { block: NoteBlock }) {
  if (block.type === "heading")
    return <h3 className="text-[18px] font-bold tracking-[-0.01em] text-[var(--ink)]">{block.text}</h3>;
  if (block.type === "math")
    return (
      <div
        className="overflow-x-auto py-1 text-[var(--ink)]"
        dangerouslySetInnerHTML={{ __html: katex.renderToString(block.latex ?? "", { throwOnError: false, displayMode: true }) }}
      />
    );
  if (block.type === "callout")
    return (
      <aside className="flex items-start gap-3 rounded-[12px] bg-[var(--primary-faint)] p-4 text-[14px] text-[var(--ink)]">
        <Sparkles size={17} className="mt-0.5 shrink-0 text-[var(--primary)]" aria-hidden />
        {block.text}
      </aside>
    );
  if (block.type === "worked_example")
    return (
      <details className="rounded-[12px] border border-[var(--line)] p-4 open:bg-[var(--surface-soft)]">
        <summary className="min-h-6 cursor-pointer text-[14px] font-semibold text-[var(--ink)]">Worked example</summary>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-soft)]">{block.text}</p>
      </details>
    );
  return <p className="text-[14px] leading-relaxed text-[var(--ink-soft)]">{block.text}</p>;
}

type Tab = "notes" | "cards";
const TABS: Array<{ id: Tab; label: string; icon: typeof BookOpen }> = [
  { id: "notes", label: "Notes", icon: BookOpen },
  { id: "cards", label: "Cards", icon: Layers3 },
];

export function TopicPage() {
  const topic = useLoaderData() as TopicSummary;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("tab") === "cards" ? "cards" : "notes";
  const band = bandFor(topic.mastery);
  const grade = topic.skill.id.match(/^g(\d)/)?.[1];
  const blocks = useTopicBlocks(topic.skill.id);
  useEffect(() => {
    recordRecent({ kind: "topic", id: topic.skill.id, title: topic.skill.title, href: `/app/topic/${topic.skill.id}` });
  }, [topic.skill.id, topic.skill.title]);
  const due = useDueCount({ skillId: topic.skill.id });
  const choose = (next: Tab) => {
    const copy = new URLSearchParams(params);
    if (next === "notes") copy.delete("tab"); else copy.set("tab", next);
    setParams(copy, { replace: true });
  };
  const tabClass =
    "inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[9px] px-4 text-[14px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

  return (
    <div className="mx-auto grid max-w-[900px] gap-6 pb-24 lg:pb-16">
      <header className="grid gap-3">
        <Link
          to="/app/learn"
          className="inline-flex min-h-11 w-fit items-center text-[14px] font-medium text-[var(--muted)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          &larr; Learn
        </Link>
        <h1 className="text-balance font-display text-[28px] font-bold leading-[1.08] tracking-[-0.02em] text-[var(--ink)] sm:text-[36px]">
          {topic.skill.title}
        </h1>
        <p className="text-[14px] text-[var(--muted)]">
          {grade ? `Class ${grade} · ` : ""}
          {BAND_LABEL[band]} &middot; {topic.mastery}%
        </p>
        <Button className="w-full sm:w-fit" onClick={() => navigate(`/app/practice?skill=${topic.skill.id}`)}>
          Practise
        </Button>
      </header>

      <div role="tablist" aria-label="Topic sections" className="flex w-full gap-1 overflow-x-auto rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-1 sm:w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`topic-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="topic-panel"
            onClick={() => choose(id)}
            className={cx(tabClass, tab === id ? "bg-[var(--surface)] text-[var(--ink)] shadow-[0_0_0_1px_var(--line)]" : "text-[var(--muted)] hover:text-[var(--ink)]")}
          >
            <Icon size={15} aria-hidden />
            {label}
            {id === "cards" && due > 0 && <span className="text-[13px] font-medium text-[var(--muted)]">{due}</span>}
          </button>
        ))}
      </div>

      <section id="topic-panel" role="tabpanel" aria-labelledby={`topic-tab-${tab}`} className="grid gap-4">
        {tab === "notes" ? (
          <>
            <p className="text-[14px] leading-relaxed text-[var(--muted)]">{topic.skill.description}</p>
            <button
              type="button"
              onClick={() => askVidya({
                source: "topic", title: topic.skill.title, text: topic.skill.description, skillId: topic.skill.id,
                prompt: `Explain ${topic.skill.title} simply.`,
              })}
              className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-[10px] px-2 text-[14px] font-semibold text-[var(--primary-strong)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <Bot size={16} aria-hidden /> Ask about this topic
            </button>
            {blocks === undefined ? (
              <p className="text-[14px] text-[var(--muted)]" role="status">Loading the note&hellip;</p>
            ) : blocks === null ? (
              <p className="text-[14px] text-[var(--muted)]">
                The written note for this topic isn&rsquo;t published yet. You can still{" "}
                <Link to={`/app/practice?skill=${topic.skill.id}`} className="font-semibold text-[var(--primary-strong)] underline underline-offset-4">practise it</Link>{" "}
                or <Link to="/app/notebook" className="font-semibold text-[var(--primary-strong)] underline underline-offset-4">write your own note</Link>.
              </p>
            ) : (
              <article className="grid gap-4 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-8">
                {blocks.map((block) => <Block key={block.attrs.blockId} block={block} />)}
              </article>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-[12px] border border-[var(--line)] p-4">
            <p className="text-[16px] font-semibold text-[var(--ink)]">
              {due > 0 ? `${due} card${due === 1 ? "" : "s"} due` : "No cards due for this topic"}
            </p>
            {due > 0 ? (
              <Button className="w-full sm:w-auto" onClick={() => navigate(reviewHref({ skillId: topic.skill.id }))}>
                Review
              </Button>
            ) : (
              <p className="text-[14px] text-[var(--muted)]">Make cards from this topic&rsquo;s notes and they&rsquo;ll show up here.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
