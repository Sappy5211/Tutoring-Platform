import { BookOpen, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@vidya/ui";

const OPTIONS = [
  { to: "/app/notebook", Icon: BookOpen, title: "Notes", body: "Write your own notes and read the course material." },
  { to: "/app/flashcards", Icon: Layers, title: "Flashcards", body: "Review what you have learned, scheduled with spaced repetition." },
];

/** Learn hub: the two study tools. Practice, syllabus and mastery were cut in the focus-app pivot. */
export function LearnHub() {
  return (
    <div className="mx-auto grid max-w-[900px] gap-6 pb-16">
      <header className="grid gap-1.5">
        <span className="text-[13px] font-medium text-[var(--muted)]">Learn</span>
        <h1 className="font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-[34px]">
          What are we studying?
        </h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {OPTIONS.map(({ to, Icon, title, body }) => (
          <Link key={to} to={to} className="rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]">
            <Card className="flex h-full flex-col gap-3 transition-colors hover:border-[var(--line-strong)] motion-reduce:transition-none">
              <span className="grid size-9 place-items-center rounded-[10px] bg-[var(--surface-strong)] text-[var(--ink-soft)]"><Icon size={18} aria-hidden /></span>
              <div>
                <h2 className="font-display text-[17px] font-bold tracking-tight text-[var(--ink)]">{title}</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{body}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
