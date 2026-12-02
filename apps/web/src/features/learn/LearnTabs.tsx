import { Link } from "react-router-dom";
import { useSlidingPill } from "@vidya/ui";

const ITEMS = [
  { key: "syllabus", label: "Syllabus", to: "/app/learn" },
  { key: "cards", label: "Cards", to: "/app/cards" },
  { key: "notes", label: "My notes", to: "/app/notebook" },
] as const;

/** Header switch shared by Learn (Syllabus), Cards and the notebook index (My notes). */
export function LearnTabs({ active }: { active: "syllabus" | "cards" | "notes" }) {
  const { ref, pillEl, ready } = useSlidingPill<HTMLElement>("learn-tabs", active);
  return (
    <nav
      ref={ref}
      aria-label="Learn sections"
      className="m-seg inline-flex w-fit gap-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-1"
    >
      {pillEl}
      {ITEMS.map((item) => {
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            data-pill-item={item.key}
            to={item.to}
            aria-current={isActive ? "page" : undefined}
            className={[
              "relative inline-flex min-h-11 items-center whitespace-nowrap rounded-[9px] px-4 text-[14px] font-semibold transition-colors motion-reduce:transition-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
              isActive
                ? ["text-[var(--ink)]", !ready && "bg-[var(--surface)] shadow-[0_0_0_1px_var(--line)]"].filter(Boolean).join(" ")
                : "text-[var(--muted)] hover:text-[var(--ink)]",
            ].join(" ")}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
