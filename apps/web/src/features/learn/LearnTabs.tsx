import { Link } from "react-router-dom";

const ITEMS = [
  { key: "syllabus", label: "Syllabus", to: "/app/learn" },
  { key: "cards", label: "Cards", to: "/app/cards" },
  { key: "notes", label: "My notes", to: "/app/notebook" },
] as const;

/** Header switch shared by Learn (Syllabus), Cards and the notebook index (My notes). */
export function LearnTabs({ active }: { active: "syllabus" | "cards" | "notes" }) {
  return (
    <nav
      aria-label="Learn sections"
      className="inline-flex w-fit gap-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-soft)] p-1"
    >
      {ITEMS.map((item) => {
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            to={item.to}
            aria-current={isActive ? "page" : undefined}
            className={[
              "inline-flex min-h-11 items-center whitespace-nowrap rounded-[9px] px-4 text-[14px] font-semibold transition-colors motion-reduce:transition-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
              isActive
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-[0_0_0_1px_var(--line)]"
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
