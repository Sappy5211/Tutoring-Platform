import { ArrowRight, Trophy } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Link, useLoaderData, useLocation } from "react-router-dom";
import type { SurfaceData } from "@vidya/contracts";
import { Button, Chip, EmptyState, ProgressBar, Toast, type Band } from "@vidya/ui";
import { useAppStore } from "../lib/store";
import { RewardsCard } from "./league/RewardsCard";
import { loadFinished } from "./practice/session";
import { summarise, weakestSkill } from "./practice/reducer";

/* Shared page for routes without a bespoke design. Every string comes from the
   typed SurfaceData fixture. /app/settings swaps the list for real controls. */

function statusBand(status: string): Band | undefined {
  const s = status.toLowerCase();
  if (s.includes("needs") || s.includes("overdue") || s.includes("failed")) return "needswork";
  if (s.includes("review") || s.includes("processing") || s.includes("pending")) return "developing";
  if (["secure", "verified", "on track", "active", "confirmed", "available", "published", "ready", "mix passes", "included"].some((k) => s.includes(k))) return "secure";
  return undefined;
}

function formatMs(ms: number) { const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.round(s / 60)}m`; }
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";
const MODE_KEY = "vidya:theme-mode";
const NOTIFY_KEY = "vidya:notifications";

function readStore(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function writeStore(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch { /* storage blocked: choice still applies this session */ }
}

/** Radio group drawn as a segmented control. Native radios stay in the DOM for keyboard and screen readers. */
function Segmented<T extends string>({ legend, name, value, options, onChange }: {
  legend: string; name: string; value: T;
  options: { value: T; label: string; disabled?: boolean; hint?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="inline-flex w-full flex-wrap gap-1 rounded-[12px] bg-[var(--surface-soft)] p-1 sm:w-auto">
        {options.map((o) => (
          <label key={o.value}
            className={`relative flex min-h-11 flex-1 flex-wrap items-center justify-center gap-x-1.5 rounded-[9px] px-4 text-[14px] font-medium sm:flex-none ${
              o.disabled ? "cursor-not-allowed text-[var(--muted)] opacity-70" : "cursor-pointer text-[var(--ink-soft)] hover:text-[var(--ink)]"
            } has-[:checked]:bg-[var(--surface)] has-[:checked]:font-semibold has-[:checked]:text-[var(--ink)] has-[:checked]:shadow-[0_0_0_1px_var(--line-strong)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--primary)]`}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.disabled}
              onChange={() => onChange(o.value)} className="absolute inset-0 size-full cursor-[inherit] opacity-0" />
            <span>{o.label}</span>
            {o.hint && <span className="whitespace-nowrap text-[12px] font-normal text-[var(--muted)]">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SettingRow({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <h2 className="text-[16px] font-semibold text-[var(--ink)]">{title}</h2>
        <p className="mt-0.5 text-[14px] text-[var(--muted)]">{hint}</p>
      </div>
      <div className="min-w-0 sm:shrink-0">{children}</div>
    </div>
  );
}

type ThemeMode = "system" | "light" | "dark";

function SettingsControls({ notify }: { notify: (m: string) => void }) {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const gradeLevel = useAppStore((s) => s.gradeLevel);
  const setGradeLevel = useAppStore((s) => s.setGradeLevel);
  const gradeId = useId();
  const [mode, setMode] = useState<ThemeMode>(() => {
    const stored = readStore(MODE_KEY);
    return stored === "system" ? "system" : stored === "light" || stored === "dark" ? stored : "system";
  });
  const [notifications, setNotifications] = useState(() => readStore(NOTIFY_KEY) !== "off");
  const [language, setLanguage] = useState<"en" | "hi">("en");

  const systemTheme = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  // While in System mode, follow the device live.
  useEffect(() => {
    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setTheme(mq.matches ? "dark" : "light");
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [mode, setTheme]);

  // The header moon button changes theme directly; treat that as an explicit choice.
  const shownMode: ThemeMode = mode === "system" && theme !== systemTheme() ? theme : mode;

  const chooseMode = (next: ThemeMode) => {
    setMode(next);
    writeStore(MODE_KEY, next);
    if (next !== "system") setTheme(next);
  };

  return (
    <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
      <SettingRow title="Appearance" hint="System follows your device setting.">
        <Segmented legend="Appearance" name="appearance" value={shownMode} onChange={chooseMode}
          options={[{ value: "system", label: "System" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
      </SettingRow>
      <SettingRow title="Language" hint="Hindi is coming soon.">
        <Segmented legend="Language" name="language" value={language}
          onChange={(v) => { setLanguage(v); }}
          options={[{ value: "en", label: "English" }, { value: "hi", label: "Hindi", disabled: true, hint: "Soon" }]} />
      </SettingRow>
      <SettingRow title="Class" hint="CBSE Mathematics. Sets your chapters and level.">
        <div className="relative">
          <label htmlFor={gradeId} className="sr-only">Class</label>
          <select id={gradeId} value={gradeLevel}
            onChange={(e) => { const g = Number(e.target.value); setGradeLevel(g); notify(`Class ${g} selected.`); }}
            className={`min-h-11 w-full min-w-[9rem] cursor-pointer rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[14px] text-[var(--ink)] ${FOCUS}`}>
            {[6, 7, 8].map((g) => <option key={g} value={g}>Class {g}</option>)}
          </select>
        </div>
      </SettingRow>
      <SettingRow title="Study reminders" hint="A gentle nudge for your planned study time. You can turn it off any time.">
        <button type="button" role="switch" aria-checked={notifications} aria-label="Study reminders"
          onClick={() => {
            const next = !notifications;
            setNotifications(next); writeStore(NOTIFY_KEY, next ? "on" : "off");
            notify(next ? "Reminders on." : "Reminders off.");
          }}
          className={`relative inline-flex h-11 w-[68px] cursor-pointer items-center rounded-full ${FOCUS}`}>
          <span aria-hidden className={`h-7 w-[52px] rounded-full border transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none ${notifications ? "border-[var(--ink)] bg-[var(--ink)]" : "border-[var(--line-strong)] bg-[var(--surface-strong)]"}`} />
          <span aria-hidden className={`absolute left-[3px] top-1/2 size-[22px] -translate-y-1/2 rounded-full bg-[var(--surface)] shadow-sm transition-transform duration-[var(--dur-fast)] motion-reduce:transition-none ${notifications ? "translate-x-[26px]" : "translate-x-[3px]"}`} />
        </button>
      </SettingRow>
    </div>
  );
}

export function SurfacePage() {
  const raw = useLoaderData() as SurfaceData;
  const { pathname } = useLocation();
  // Teacher calls are not offered to students or parents (D14): hide those rows.
  const hideTeacher = pathname.startsWith("/app/") || pathname.startsWith("/parent/");
  const isCall = (text: string) => /teacher call|next call/i.test(text);
  let data: SurfaceData = hideTeacher
    ? { ...raw, metrics: raw.metrics.filter((m) => !isCall(m.label)), items: raw.items.filter((i) => !isCall(i.title)) }
    : raw;
  const [toast, setToast] = useState<string | null>(null);
  const notify = (message: string) => setToast(message);
  const isSettings = pathname === "/app/settings";
  const isProgress = pathname === "/app/progress";
  const isUpgrade = pathname === "/app/upgrade" || pathname === "/parent/plan";

  // Progress: the useful next step is to practise the weakest skill.
  const weakest = isProgress
    ? [...data.items].filter((i) => i.progress !== undefined).sort((a, b) => a.progress! - b.progress!)[0]
    : undefined;
  const isReview = pathname === "/app/assessment/review";
  const finished = isReview ? loadFinished("assessment") : null;
  // Assessment results are the real last attempt on this device, never a fixed score.
  let reviewHrefs: Record<string, string> = {};
  let actionTo: string | undefined;
  let actionLabel = data.primaryAction;
  if (pathname === "/app/assessment") actionTo = "/app/practice?mode=assessment";
  if (pathname === "/app/diagnostic") actionTo = "/app/practice?mode=diagnostic";
  if (isReview) {
    if (finished && finished.results.length) {
      const sum = summarise(finished.results);
      const weak = weakestSkill(finished.results);
      data = {
        ...data,
        metrics: [
          { label: "Score", value: `${sum.correct}/${sum.total}`, tone: sum.correct === sum.total ? "success" : undefined },
          { label: "Accuracy", value: `${Math.round((sum.correct / sum.total) * 100)}%` },
          { label: "Time", value: formatMs(sum.timeMs) },
        ],
        items: finished.results.map((r, i) => {
          reviewHrefs[`r${i}`] = `/app/topic/${r.skillId}`;
          return { id: `r${i}`, title: `Question ${i + 1}`, meta: r.skillTitle, status: r.correct ? "Secure" : "Review", progress: r.correct ? 100 : 45 };
        }),
        primaryAction: weak ? "Practise weak skills" : "Back to Learn",
      };
      actionTo = weak ? `/app/practice?skill=${weak.skillId}` : "/app/learn";
      actionLabel = data.primaryAction;
    } else {
      data = { ...data, metrics: [], items: [], description: "Take the assessment and your results show up here.", primaryAction: "Start assessment" };
      actionTo = "/app/assessment";
      actionLabel = "Start assessment";
    }
  }
  const hasAction = !isSettings && Boolean(actionLabel);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <span className="text-[13px] font-medium text-[var(--muted)]">{data.eyebrow}</span>
          <h1 className="mt-1 text-balance font-display text-[28px] font-bold leading-tight text-[var(--ink)]">{data.title}</h1>
          <p className="mt-2 max-w-[60ch] text-[14px] text-[var(--muted)]">{data.description}</p>
        </div>
        {isProgress && (
          <Link to="/app/league" className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[12px] border border-[var(--line-strong)] px-3.5 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-soft)] ${FOCUS}`}>
            <Trophy size={16} aria-hidden />League
          </Link>
        )}
        {hasAction && (weakest ? (
          <Link to="/app/practice" className="shrink-0">
            <Button className="w-full sm:w-auto">
              Practise: {weakest.title}
              <ArrowRight size={17} aria-hidden />
            </Button>
          </Link>
        ) : actionTo ? (
          <Link to={actionTo} className="shrink-0">
            <Button className="w-full sm:w-auto">
              {actionLabel}
              <ArrowRight size={17} aria-hidden />
            </Button>
          </Link>
        ) : null)}
      </header>

      {data.metrics.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-3">
          {data.metrics.map((metric) => (
            <div key={metric.label} className="flex min-w-0 flex-col gap-1 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-4">
              <span className="text-[13px] text-[var(--muted)]">{metric.label}</span>
              <strong className="font-display text-[22px] font-bold tabular-nums text-[var(--ink)]">{metric.value}</strong>
              {metric.detail && <small className="text-[12px] text-[var(--muted)]">{metric.detail}</small>}
            </div>
          ))}
        </div>
      )}

      {isSettings ? (
        <SettingsControls notify={notify} />
      ) : data.items.length ? (
        <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {data.items.map((item) => {
            const band = item.status ? statusBand(item.status) : undefined;
            // One unit per column: a bar means a percentage, so show that percentage.
            const value = item.progress !== undefined ? `${item.progress}%` : item.value;
            return (
              <li key={item.id} className="py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="min-w-0 text-[15px] font-semibold text-[var(--ink)]">
                    {reviewHrefs[item.id] ? <Link to={reviewHrefs[item.id]!} className={`underline-offset-4 hover:underline ${FOCUS}`}>{item.title}</Link> : item.title}
                  </h3>
                  {value && <strong className="shrink-0 text-[14px] font-semibold tabular-nums text-[var(--ink)]">{value}</strong>}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="min-w-0 text-[14px] text-[var(--muted)]">{item.meta}</p>
                  {item.status && <Chip band={band}>{item.status}</Chip>}
                </div>
                {item.progress !== undefined && (
                  <div className="mt-2.5">
                    <ProgressBar value={item.progress} label={`${item.title} progress`} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="Nothing needs attention" body="Check back after your next study session." />
      )}

      {isUpgrade && <RewardsCard />}

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
