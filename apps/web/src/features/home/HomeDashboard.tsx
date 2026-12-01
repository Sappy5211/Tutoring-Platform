import { BookOpen, CalendarDays, Layers, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import type { DashboardData } from "@vidya/contracts";
import { Button, Card, EmptyState } from "@vidya/ui";
import { useAppStore } from "../../lib/store";

function Tile({ to, icon, title, body }: { to: string; icon: ReactNode; title: string; body: string }) {
  return (
    <Link
      to={to}
      className="rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
    >
      <Card className="flex h-full flex-col gap-3 transition-colors hover:border-[var(--line-strong)] motion-reduce:transition-none">
        <span className="grid size-9 place-items-center rounded-[10px] bg-[var(--surface-strong)] text-[var(--ink-soft)]">{icon}</span>
        <div>
          <h2 className="font-display text-[17px] font-bold tracking-tight text-[var(--ink)]">{title}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{body}</p>
        </div>
      </Card>
    </Link>
  );
}

/** Home. Placeholder shell until daily tasks and earned time land
 *  (planning/PIVOT_FOCUS_APP.md section 9, step 3). */
export function HomeDashboard() {
  const data = useLoaderData() as DashboardData;
  const navigate = useNavigate();
  const noteCount = useAppStore((s) => s.personalNotes.length);
  const first = data.studentName.split(" ")[0] ?? data.studentName;

  return (
    <div className="mx-auto grid max-w-[1000px] gap-6 pb-16">
      <header className="grid gap-1.5">
        <span className="text-[13px] font-medium text-[var(--muted)]">Home</span>
        <h1 className="font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-[34px]">
          Hi {first}, ready to focus?
        </h1>
      </header>

      <Card>
        <EmptyState
          icon={<Sparkles size={26} aria-hidden />}
          title="No tasks for today"
          body="Daily tasks set by a parent, and the screen time they earn, are the next thing to be built. For now, pick up where you left off."
          action={<Button size="sm" onClick={() => navigate("/app/learn")}>Go to Learn</Button>}
        />
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Tile to="/app/notebook" icon={<BookOpen size={18} aria-hidden />} title="Notes"
          body={noteCount ? `${noteCount} of your own, plus course material.` : "Write your own notes or read the course material."} />
        <Tile to="/app/flashcards" icon={<Layers size={18} aria-hidden />} title="Flashcards" body="Review your cards with spaced repetition." />
        <Tile to="/app/calendar" icon={<CalendarDays size={18} aria-hidden />} title="Schedule" body="Your study calendar." />
      </div>
    </div>
  );
}
