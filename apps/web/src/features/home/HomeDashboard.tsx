import { ArrowUpRight, ChevronRight, Pause, Play, Square } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import type { DashboardData, Exam, LearningCalendarEvent, TopicSummary } from "@vidya/contracts";
import { Skeleton, bandFor } from "@vidya/ui";
import type { Band } from "@vidya/ui";
import { FIXTURE_TODAY } from "@vidya/fixtures";
import { services } from "../../lib/services";
import { logStudy, useStudyWeek } from "../../lib/studyLog";
import { useDueCount } from "../flashcards/deck";
import { QuestsCard } from "../league/QuestsCard";
import { useDueToday } from "./dueToday";
import { useFocusTimer } from "./focusTimer";
import "./home.css";

/* ── helpers ────────────────────────────────────────────────────────── */
const parseDateOnly = (value: string) => new Date(value.length <= 10 ? `${value}T00:00:00` : value);
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (from: Date, to: Date) => Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
const greetingFor = (hour: number) => (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
const fmtMin = (m: number) => (m < 1 && m > 0 ? "<1" : String(Math.round(m)));
const idx = (i: number) => ({ "--i": i }) as CSSProperties;

type Curriculum = Awaited<ReturnType<typeof services.repository.getCurriculum>>;
type Supplemental = { exams: Exam[]; events: LearningCalendarEvent[]; curriculum: Curriculum };

const useReducedMotion = () => {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setR(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
};

/* ── count-up: rAF, 1 - (1 - t)^4, 1.4s, 0.4s delay on first mount ── */
function useCountUp(to: number, { duration = 1400, delay = 400 }: { duration?: number; delay?: number } = {}) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) { cur.current = to; setV(to); return; }
    const from = cur.current;
    const wait = first.current ? delay : 0;
    first.current = false;
    let raf = 0;
    let t0 = 0;
    const timer = window.setTimeout(function start() {
      const step = (now: number) => {
        t0 ||= now;
        const t = Math.min(1, (now - t0) / duration);
        cur.current = from + (to - from) * (1 - Math.pow(1 - t, 4));
        setV(cur.current);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, wait);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [to, reduce, duration, delay]);
  return v;
}
const CountUp = ({ value, suffix = "" }: { value: number; suffix?: string }) => <>{Math.round(useCountUp(value))}{suffix}</>;

/* ── stat card ──────────────────────────────────────────────────────── */
function StatCard({ title, value, note, area, to, hero, i, loading }: {
  title: string; value: number; note: string; area: string; to: string; hero?: boolean; i: number; loading?: boolean;
}) {
  return (
    <article className={`hd-card hd-stat ${hero ? "hd-hero" : ""}`} style={{ ...idx(i), gridArea: area }}>
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="hd-h2">{title}</h2>
        <Link to={to} aria-label={`Open ${title}`} className="hd-arrow hd-focus"><ArrowUpRight size={20} aria-hidden /></Link>
      </div>
      <p className="hd-value">{loading ? <Skeleton className="h-10 w-16" /> : <CountUp value={value} />}</p>
      <p className="hd-note">{note}</p>
    </article>
  );
}

/* ── weekly bars with sliding tooltip ───────────────────────────────── */
const DAY_SHORT = ["M", "T", "W", "T", "F", "S", "S"];
function WeekCard({ goal }: { goal: number }) {
  const week = useStudyWeek();
  const cardRef = useRef<HTMLElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const todayIdx = Math.max(0, week.findIndex((d) => d.isToday));
  const [sel, setSel] = useState(todayIdx);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();
  const total = week.reduce((t, d) => t + d.minutes, 0);

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current, b = barRefs.current[sel], t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect(), br = b.getBoundingClientRect();
      setPos({ x: br.left + br.width / 2 - cr.left - t.offsetWidth / 2, y: br.top - cr.top - t.offsetHeight - 12 });
    };
    place();
    const c = cardRef.current;
    if (!c || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready, total]);
  useEffect(() => { const t = window.setTimeout(() => setReady(true), 950); return () => window.clearTimeout(t); }, []);

  const label = (d: (typeof week)[number]) => {
    const name = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short" }).format(parseDateOnly(d.date));
    return d.future ? `${name}, ${goal} minute goal` : `${name}, ${fmtMin(d.minutes)} of ${goal} minutes`;
  };
  const tip = (d: (typeof week)[number]) => (d.future ? `Goal ${goal} min` : `${fmtMin(d.minutes)} min`);

  return (
    <section ref={cardRef} className="hd-card flex flex-col" style={{ ...idx(4), gridArea: "an" }} aria-labelledby={`${id}-h`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id={`${id}-h`} className="hd-h2 hd-h2--lg">This week</h2>
        <p className="hd-note">{Math.round(total)} min studied · goal {goal} min a day</p>
      </div>
      <ol className="hd-bars">
        {week.map((d, i) => {
          const pct = d.future ? 100 : Math.min(100, (d.minutes / goal) * 100);
          const kind = d.future ? "plan" : d.minutes <= 0 ? "none" : d.isToday ? "dark" : d.minutes >= goal ? "mid" : "light";
          return (
            <li key={d.date} className="hd-bar-li">
              <button
                ref={(el) => { barRefs.current[i] = el; }}
                type="button"
                aria-label={label(d)}
                aria-pressed={sel === i}
                onPointerEnter={() => setSel(i)}
                onFocus={() => setSel(i)}
                onClick={() => setSel(i)}
                style={{ height: `${Math.max(pct, 4)}%` }}
                className={`hd-bar hd-bar--${kind} hd-focus`}
              >
                <span className="hd-bar-fill" style={idx(i)} />
              </button>
              <span aria-hidden className="hd-day" data-on={sel === i}>{DAY_SHORT[i]}</span>
            </li>
          );
        })}
      </ol>
      <div ref={tipRef} aria-hidden className="hd-tip" data-ready={ready} style={{ "--x": `${pos.x}px`, "--y": `${pos.y}px` } as CSSProperties}>
        {week[sel] ? tip(week[sel]!) : ""}
      </div>
    </section>
  );
}

/* ── rolling digits ─────────────────────────────────────────────────── */
function Digit({ d }: { d: number }) {
  return (
    <span className="hd-digit" aria-hidden>
      <span style={{ transform: `translateY(${-d * 10}%)` }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <i key={n}>{n}</i>)}
      </span>
    </span>
  );
}

/* ── focus timer ────────────────────────────────────────────────────── */
function FocusCard() {
  const t = useFocusTimer();
  const [msg, setMsg] = useState("");
  const secs = Math.floor(t.elapsedMs / 1000);
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  const groups = [...(h > 0 ? [h] : []), m, s].map((v) => String(v).padStart(2, "0"));
  const spoken = `${h ? `${h} hours ` : ""}${m} minutes ${s} seconds`;
  const stop = () => {
    const mins = t.stop();
    if (mins >= 0.5) { logStudy(mins, "focus"); setMsg(`Logged ${fmtMin(mins)} min of focus to today.`); }
    else setMsg("Under 30 seconds, so nothing was logged.");
  };
  const status = t.running ? "Focusing" : t.elapsedMs > 0 ? "Paused" : "Ready";
  return (
    <section className="hd-card hd-swirl flex flex-col" style={{ ...idx(6), gridArea: "tr" }} aria-labelledby="hd-focus-h">
      <h2 id="hd-focus-h" className="hd-h2 hd-h2--lg">Focus timer</h2>
      <p className="hd-note mt-0.5">{status}. Stop to log your minutes.</p>
      <div role="timer" aria-label={`Focus time ${spoken}`} className="hd-clock mt-5">
        {groups.map((g, gi) => (
          <span key={gi} className="inline-flex items-center">
            {gi > 0 && <span className="hd-colon" aria-hidden data-run={t.running}>:</span>}
            <Digit d={Number(g[0])} /><Digit d={Number(g[1])} />
          </span>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {t.running ? (
          <button type="button" className="hd-sbtn hd-focus" onClick={() => { t.pause(); setMsg(""); }}><Pause size={16} aria-hidden fill="currentColor" />Pause</button>
        ) : (
          <button type="button" className="hd-sbtn hd-focus" onClick={() => { t.start(); setMsg(""); }}><Play size={16} aria-hidden fill="currentColor" />{t.elapsedMs > 0 ? "Resume" : "Start"}</button>
        )}
        <button type="button" className="hd-sbtn hd-sbtn--line hd-focus" onClick={stop} disabled={t.elapsedMs <= 0}><Square size={14} aria-hidden fill="currentColor" />Stop and log</button>
      </div>
      <p role="status" className="hd-note mt-3 min-h-[1.25rem]">{msg}</p>
    </section>
  );
}

/* ── gauge (stroke-dasharray transitions from 0 after first paint) ─── */
function Gauge({ segs, pct, caption }: { segs: { k: string; len: number; stroke: string }[]; pct: number; caption: string }) {
  const raw = useId();
  const pid = `hd-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [on, setOn] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); return () => cancelAnimationFrame(r); }, []);
  const shown = useCountUp(pct, { duration: 1300, delay: 500 });
  const D = "M32 120a98 98 0 0 1 196 0";
  let at = 0;
  const placed = segs.map((s) => { const p = { ...s, off: -at }; at += s.len; return p; });
  return (
    <div className="hd-gauge">
      <svg viewBox="0 0 260 142" aria-hidden>
        <defs>
          <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" style={{ fill: "var(--surface)" }} />
            <path d="M-2 2l4-4M0 8l8-8M6 10l4-4" style={{ stroke: "var(--hd-hatch)", strokeWidth: 2 }} />
          </pattern>
        </defs>
        <path d={D} pathLength={100} fill="none" strokeWidth={44} strokeLinecap="round" style={{ stroke: "var(--surface-soft)" }} />
        {[...placed].reverse().map((s, i) => (
          <path
            key={s.k} className="seg" d={D} pathLength={100} fill="none" strokeWidth={44} strokeLinecap="round"
            style={{
              stroke: s.stroke === "hatch" ? `url(#${pid})` : s.stroke,
              strokeDasharray: on ? `${s.len} 100` : "0 100", strokeDashoffset: on ? s.off : 0,
              opacity: on && s.len >= 0.5 ? 1 : 0, transitionDelay: `${0.45 + (placed.length - 1 - i) * 0.08}s`,
            }}
          />
        ))}
      </svg>
      <p className="hd-gauge-c">
        <span className="hd-gauge-n">{Math.round(shown)}%</span>
        <span className="mt-1 text-[13px] text-[var(--muted)]">{caption}</span>
      </p>
    </div>
  );
}

const Pill = ({ band }: { band: Band }) => (
  <span className="hd-pill" data-band={band}>{band === "secure" ? "Secure" : band === "developing" ? "Developing" : band === "needswork" ? "Needs work" : "Not started"}</span>
);

function ListCard({ title, area, i, children, id, grow }: { title: string; area: string; i: number; children: ReactNode; id: string; grow?: boolean }) {
  return (
    <section className={`hd-card flex flex-col ${grow ? "hd-grow" : ""}`} style={{ ...idx(i), gridArea: area }} aria-labelledby={id}>
      <h2 id={id} className="hd-h2 hd-h2--lg">{title}</h2>
      {children}
    </section>
  );
}

/* ── page ───────────────────────────────────────────────────────────── */
export function HomeDashboard() {
  const data = useLoaderData() as DashboardData;
  const navigate = useNavigate();
  const week = useStudyWeek();
  const { due, sampleOnly } = useDueToday();
  const dueCards = useDueCount();
  const [supp, setSupp] = useState<Supplemental | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([services.repository.getExams(), services.repository.getCalendarEvents(), services.repository.getCurriculum()])
      .then(([exams, events, curriculum]) => { if (alive) setSupp({ exams, events, curriculum }); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, []);

  const topics: TopicSummary[] = supp ? supp.curriculum.flatMap((g) => g.chapters).flatMap((c) => c.topics) : [];
  const counts: Record<Band, number> = { secure: 0, developing: 0, needswork: 0, locked: 0 };
  for (const t of topics) counts[bandFor(t.mastery)] += 1;
  const started = topics.filter((t) => t.mastery > 0);
  const attention = [...started].filter((t) => bandFor(t.mastery) !== "secure").sort((a, b) => a.mastery - b.mastery).slice(0, 3);

  /* Next up: nearest exam or study block on/after FIXTURE_TODAY (same source as Calendar) */
  const today = parseDateOnly(FIXTURE_TODAY);
  const nextUp = (() => {
    if (!supp) return null;
    const rows = [
      ...supp.exams.map((e) => ({ id: e.examId, title: e.title, date: parseDateOnly(e.examDate), kind: "Exam", time: undefined as string | undefined })),
      ...supp.events.filter((e) => e.kind === "exam" || e.kind === "study").map((e) => ({ id: e.id, title: e.title, date: parseDateOnly(e.date), kind: e.kind === "exam" ? "Exam" : "Study block", time: e.time })),
    ].filter((r) => daysBetween(today, r.date) >= 0).sort((a, b) => a.date.getTime() - b.date.getTime());
    const seen = new Set<string>();
    return rows.filter((r) => (seen.has(r.title.toLowerCase()) ? false : (seen.add(r.title.toLowerCase()), true))).slice(0, 2);
  })();

  const goal = Math.max(1, data.dailyGoalMinutes);
  const questionsWeek = week.reduce((t, d) => t + d.questions, 0);
  const total = counts.secure + counts.developing + counts.needswork + counts.locked;
  const share = (n: number) => (total ? (n / total) * 100 : 0);
  const first = data.studentName.split(" ")[0] ?? data.studentName;
  const loading = !supp && !failed;
  const continueRows = [data.continueTopic, ...data.recommendations].slice(0, 4);

  return (
    <div className="hd-root mx-auto grid max-w-[1280px] gap-5 pb-24 lg:pb-16">
      <header>
        <h1 className="font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-[36px]">
          {greetingFor(new Date().getHours())}, {first}.
        </h1>
      </header>

      <div className="hd-grid">
        <StatCard i={0} area="s1" hero title="Due today" value={due} to={due > 0 ? "/app/flashcards" : "/app/learn"}
          note={due > 0 ? (sampleOnly ? "sample cards to try" : "cards ready to review") : "Nothing due. Pick a topic to practise."} />
        <StatCard i={1} area="s2" title="Topics secure" value={counts.secure} to="/app/progress" loading={loading}
          note={loading ? "" : `of ${total} topics`} />
        <StatCard i={2} area="s3" title="Questions this week" value={questionsWeek} to="/app/practice"
          note={questionsWeek > 0 ? "answered since Monday" : "Practise to start counting"} />
        <StatCard i={3} area="s4" title="Day streak" value={data.streakDays} to="/app/progress" note="days studied in a row" />

        <div style={{ ...idx(4), gridArea: "qu" }} className="hd-quests">
          <QuestsCard dueCards={dueCards} weakestTopic={attention[0]?.skill.title} />
        </div>

        <WeekCard goal={goal} />

        <ListCard id="hd-next-h" title="Next up" area="re" i={5}>
          {loading ? <Skeleton className="mt-4 h-14 w-full" /> : !nextUp || nextUp.length === 0 ? (
            <p className="hd-note mt-3">Nothing scheduled. Add an exam date in Schedule.</p>
          ) : (
            <ul className="hd-list">
              {nextUp.map((r, n) => {
                const d = daysBetween(today, r.date);
                return (
                  <li key={r.id} className="hd-row" style={idx(n)}>
                    <div className="min-w-0 flex-1">
                      <p className="hd-trunc m-0 text-[15px] font-semibold">{r.title}</p>
                      <p className="hd-note">
                        {r.kind} · {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(r.date)}{r.time ? ` · ${r.time}` : ""} · {d === 0 ? "today" : `${d} day${d === 1 ? "" : "s"} left`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <button type="button" className="hd-btn hd-btn--primary hd-focus" onClick={() => navigate("/app/practice")}>
              <Play size={16} aria-hidden fill="currentColor" />Start session
            </button>
            <Link to="/app/calendar" className="hd-btn hd-btn--ghost hd-focus">Schedule</Link>
          </div>
        </ListCard>

        <div className="hd-side">
          <ListCard id="hd-cont-h" title="Continue" area="pr" i={5} grow>
            <ul className="hd-list">
              {continueRows.map((t, n) => (
                <li key={t.skill.id}>
                  <Link to={`/app/topic/${t.skill.id}`} className="hd-row hd-focus" style={idx(n)}>
                    <div className="min-w-0 flex-1">
                      <p className="hd-trunc m-0 text-[15px] font-semibold">{t.skill.title}</p>
                      <p className="hd-note">{t.dueCards > 0 ? `${t.dueCards} due` : `${t.mastery}% mastery`}</p>
                    </div>
                    <ChevronRight size={18} aria-hidden className="flex-none text-[var(--muted)]" />
                  </Link>
                </li>
              ))}
            </ul>
          </ListCard>
          <FocusCard />
        </div>

        <ListCard id="hd-attn-h" title="Needs attention" area="tm" i={7}>
          {loading ? <Skeleton className="mt-4 h-24 w-full" /> : attention.length === 0 ? (
            <p className="hd-note mt-3">{started.length === 0 ? "Practise a topic and your weakest ones show up here." : "Everything you have started is secure."}</p>
          ) : (
            <ul className="hd-list">
              {attention.map((t, n) => (
                <li key={t.skill.id}>
                  <Link to={`/app/topic/${t.skill.id}`} className="hd-row hd-focus" style={idx(n)}>
                    <div className="min-w-0 flex-1">
                      <p className="hd-trunc m-0 text-[15px] font-semibold">{t.skill.title}</p>
                      <p className="hd-note">{t.mastery}% mastery</p>
                    </div>
                    <Pill band={bandFor(t.mastery)} />
                    <ChevronRight size={18} aria-hidden className="flex-none text-[var(--muted)]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ListCard>

        <section className="hd-card flex flex-col" style={{ ...idx(8), gridArea: "pg" }} aria-labelledby="hd-mast-h">
          <h2 id="hd-mast-h" className="hd-h2 hd-h2--lg">Overall mastery</h2>
          <Gauge
            pct={data.averageMastery}
            caption="average mastery"
            segs={[
              { k: "secure", len: share(counts.secure), stroke: "var(--hd-700)" },
              { k: "developing", len: share(counts.developing), stroke: "var(--hd-strong)" },
              { k: "rest", len: share(counts.needswork + counts.locked), stroke: "hatch" },
            ]}
          />
          <ul className="hd-legend" aria-label="Topics by mastery band">
            <li><span className="hd-sw" style={{ background: "var(--hd-700)" }} aria-hidden />Secure {counts.secure}</li>
            <li><span className="hd-sw" style={{ background: "var(--hd-strong)" }} aria-hidden />Developing {counts.developing}</li>
            <li><span className="hd-sw hd-sw--hatch" aria-hidden />Needs work or new {counts.needswork + counts.locked}</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
