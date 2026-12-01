import { useEffect, useSyncExternalStore } from "react";
import { STUDY_LOG_KEY, isoDay, useStudyLog } from "./studyLog";

/**
 * Study points (D23-D26). Points reward EFFORT, never correctness: nothing in this
 * file reads whether an answer was right. They are derived from the persisted study
 * log (`vidya:study-log:v1`) plus check-ins and on-time awards, and recorded once in a
 * small ledger (`vidya:points:v1`) keyed by `date:award-id`, so nothing double-counts
 * and nothing is ever taken away (ledger writes only ever raise a value).
 *
 * Wiring contract:
 *   usePoints()            today / week / month / total, level, daily cap, discount
 *   recordCheckIn()        idempotent daily check-in (+5)
 *   awardOnTime(key)       idempotent +10 for a planned block / due review done on its day
 *   useDailyQuests(ctx?)   3 quests + 1 optional, ticking from real logs
 *   useLeagueAlias()       alias + avatar + hidden flag, persisted (`vidya:league:v1`)
 */

/* ── rules ──────────────────────────────────────────────────────────── */
export const CHECKIN_POINTS = 5;
export const QUEST_POINTS = 10;
export const ONTIME_POINTS = 10;
export const MINUTES_PER_POINT = 5;
export const MINUTES_POINTS_MAX = 12;
/** A daily cap stops grinding. Points beyond it simply do not count. */
export const DAILY_CAP = 60;
export const LEVEL_SIZE = 250;
export const DISCOUNT_TIERS = [
  { points: 500, percent: 5 },
  { points: 1000, percent: 10 },
  { points: 1500, percent: 15 },
] as const;

export const LEDGER_KEY = "vidya:points:v1";
export const LEAGUE_KEY = "vidya:league:v1";

/* ── dates ──────────────────────────────────────────────────────────── */
const parseDay = (s: string) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));

/** Monday (local) of the week containing `d`, as YYYY-MM-DD. */
export function weekStartISO(d: Date = new Date()): string {
  return isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
}
/** 0 = Monday ... 6 = Sunday. */
export const weekdayIndex = (d: Date = new Date()) => (d.getDay() + 6) % 7;

/** Whole minutes until local midnight, for the quiet "Resets in hh:mm" line. */
export function minutesToMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(0, Math.ceil((next.getTime() - now.getTime()) / 60_000));
}
export const formatResets = (mins: number) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/* ── activity + quests ──────────────────────────────────────────────── */
/** Minutes (and answered-question count) per kind for one local day. */
export interface DayActivity { cards: number; practice: number; focus: number; questions: number }
export const emptyActivity = (): DayActivity => ({ cards: 0, practice: 0, focus: 0, questions: 0 });
export const totalMinutes = (a: DayActivity) => a.cards + a.practice + a.focus;

export interface QuestContext {
  /** Cards due today (from the deck), to word the review quest. Optional. */
  dueCards?: number;
  /** Student's weakest topic title, to word the practice quest. Optional. */
  weakestTopic?: string;
}
export interface QuestState {
  id: "cards" | "practice" | "focus" | "bonus";
  title: string;
  hint: string;
  optional: boolean;
  /** Current and target, in `unit`. Progress is effort (time), never accuracy. */
  progress: number;
  target: number;
  unit: "min";
  done: boolean;
  points: number;
}

export function questsFor(a: DayActivity, ctx: QuestContext = {}): QuestState[] {
  const total = totalMinutes(a);
  const due = ctx.dueCards ?? 0;
  const mk = (q: Omit<QuestState, "done" | "points" | "unit" | "progress"> & { value: number }): QuestState => {
    const { value, ...rest } = q;
    const progress = Math.min(rest.target, Math.round(value * 10) / 10);
    return { ...rest, unit: "min", progress, done: value >= rest.target, points: QUEST_POINTS };
  };
  return [
    mk({
      id: "cards", optional: false, target: 3, value: a.cards,
      title: due > 0 ? `Review ${Math.min(due, 10)} due ${Math.min(due, 10) === 1 ? "card" : "cards"}` : "Revisit a few cards",
      hint: due > 0 ? "A few minutes with your cards" : "Nothing is due, a quick revisit still counts",
    }),
    mk({
      id: "practice", optional: false, target: 5, value: a.practice,
      title: ctx.weakestTopic ? `Practise ${ctx.weakestTopic}` : "Practise a few questions",
      hint: "Five minutes of practice. Right or wrong, trying counts",
    }),
    mk({ id: "focus", optional: false, target: 15, value: total, title: "15 minutes of focus", hint: "Any mix of cards, practice and focus time" }),
    mk({ id: "bonus", optional: true, target: 30, value: total, title: "30 minutes in total", hint: "Optional. A little extra if you have time" }),
  ];
}

/** Everything today's activity has earned, by award id. Check-ins are added from the ledger. */
export function awardsFor(a: DayActivity, ctx: QuestContext = {}): Record<string, number> {
  const out: Record<string, number> = {};
  for (const q of questsFor(a, ctx)) if (q.done) out[`q:${q.id}`] = q.points;
  const m = Math.min(MINUTES_POINTS_MAX, Math.floor(totalMinutes(a) / MINUTES_PER_POINT));
  if (m > 0) out.min = m;
  return out;
}

/* ── ledger ─────────────────────────────────────────────────────────── */
/** `"YYYY-MM-DD:award-id"` -> points. Values only ever go up. */
export type Ledger = Record<string, number>;

/** Raise one award to `pts` (never lowers, never double-counts). Returns the same object if unchanged. */
export function addAward(ledger: Ledger, date: string, id: string, pts: number): Ledger {
  const key = `${date}:${id}`;
  if (!(pts > 0) || (ledger[key] ?? 0) >= pts) return ledger;
  return { ...ledger, [key]: pts };
}

export interface DayCap { cap: number; earned: number; counted: number; reached: boolean }
export function capFor(ledger: Ledger, date: string): DayCap {
  let earned = 0;
  const prefix = `${date}:`;
  for (const k in ledger) if (k.startsWith(prefix)) earned += ledger[k] ?? 0;
  const counted = Math.min(DAILY_CAP, earned);
  return { cap: DAILY_CAP, earned, counted, reached: earned >= DAILY_CAP };
}

/** Capped points per day. */
export function dayTotals(ledger: Ledger): Record<string, number> {
  const raw: Record<string, number> = {};
  for (const k in ledger) { const d = k.slice(0, 10); raw[d] = (raw[d] ?? 0) + (ledger[k] ?? 0); }
  for (const d in raw) raw[d] = Math.min(DAILY_CAP, raw[d] ?? 0);
  return raw;
}

export interface Totals { today: number; week: number; month: number; total: number }
export function totalsFor(ledger: Ledger, now: Date = new Date()): Totals {
  const days = dayTotals(ledger);
  const today = isoDay(now);
  const monday = weekStartISO(now);
  const sunday = isoDay(new Date(parseDay(monday).getFullYear(), parseDay(monday).getMonth(), parseDay(monday).getDate() + 6));
  const month = today.slice(0, 7);
  const t: Totals = { today: days[today] ?? 0, week: 0, month: 0, total: 0 };
  for (const d in days) {
    t.total += days[d] ?? 0;
    if (d >= monday && d <= sunday) t.week += days[d] ?? 0;
    if (d.startsWith(month)) t.month += days[d] ?? 0;
  }
  return t;
}

export function levelFor(total: number) {
  const level = Math.floor(total / LEVEL_SIZE) + 1;
  const into = total - (level - 1) * LEVEL_SIZE;
  return { level, into, toNext: LEVEL_SIZE - into, progress: into / LEVEL_SIZE };
}

export function discountFor(monthPoints: number) {
  let percent = 0;
  for (const t of DISCOUNT_TIERS) if (monthPoints >= t.points) percent = t.percent;
  const next = DISCOUNT_TIERS.find((t) => monthPoints < t.points) ?? null;
  return { percent, next, toNext: next ? next.points - monthPoints : 0, max: DISCOUNT_TIERS[DISCOUNT_TIERS.length - 1]!.percent };
}

/* ── persistence (ledger) ───────────────────────────────────────────── */
const safeNum = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);

function loadLedger(): Ledger {
  try {
    const raw = JSON.parse(localStorage.getItem(LEDGER_KEY) ?? "null") as { awards?: Record<string, unknown> } | null;
    const out: Ledger = {};
    if (raw?.awards && typeof raw.awards === "object") {
      for (const [k, v] of Object.entries(raw.awards)) if (/^\d{4}-\d{2}-\d{2}:[\w-]+$/.test(k) && safeNum(v)) out[k] = safeNum(v);
    }
    return out;
  } catch { return {}; }
}

let ledger: Ledger = loadLedger();
const listeners = new Set<() => void>();
function commit(next: Ledger) {
  if (next === ledger) return;
  ledger = next;
  try { localStorage.setItem(LEDGER_KEY, JSON.stringify({ awards: ledger })); } catch { /* private mode: keep in memory */ }
  listeners.forEach((l) => l());
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === LEDGER_KEY) { ledger = loadLedger(); listeners.forEach((l) => l()); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
};
const getLedger = () => ledger;

/** Test helper: drop in-memory state and re-read storage. */
export function _reloadPoints() { ledger = loadLedger(); profile = loadProfile(); listeners.forEach((l) => l()); }

/** Read per-day activity from the study log in localStorage. Degrades to {} if absent or malformed. */
export function readLogActivity(): Record<string, DayActivity> {
  try {
    const raw = JSON.parse(localStorage.getItem(STUDY_LOG_KEY) ?? "null") as { days?: Record<string, Partial<DayActivity>> } | null;
    const out: Record<string, DayActivity> = {};
    if (raw?.days && typeof raw.days === "object") {
      for (const [d, v] of Object.entries(raw.days)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !v) continue;
        out[d] = { cards: safeNum(v.cards), practice: safeNum(v.practice), focus: safeNum(v.focus), questions: safeNum(v.questions) };
      }
    }
    return out;
  } catch { return {}; }
}

/** Fold the study log into the ledger. Safe to call any number of times. */
export function syncFromLog(ctx: QuestContext = {}, today: string = isoDay()) {
  let next = ledger;
  const days = readLogActivity();
  for (const [date, a] of Object.entries(days)) {
    // Dated context only describes today; past days use the plain wording (targets are the same).
    for (const [id, pts] of Object.entries(awardsFor(a, date === today ? ctx : {}))) next = addAward(next, date, id, pts);
  }
  commit(next);
}

/** Daily check-in (+5). Idempotent for the day. */
export function recordCheckIn(now: Date = new Date()) {
  commit(addAward(ledger, isoDay(now), "checkin", CHECKIN_POINTS));
}
/** A planned study block or due review done on its day (+10). `key` must be stable per item, e.g. an event id. */
export function awardOnTime(key: string, now: Date = new Date()) {
  const id = `ontime-${key.replace(/[^\w-]/g, "").slice(0, 40) || "item"}`;
  commit(addAward(ledger, isoDay(now), id, ONTIME_POINTS));
}
export const hasCheckedIn = (l: Ledger, date: string = isoDay()) => (l[`${date}:checkin`] ?? 0) > 0;

/* ── hooks ──────────────────────────────────────────────────────────── */
export interface PointsSummary extends Totals {
  level: number;
  levelInto: number;
  levelToNext: number;
  levelProgress: number;
  cap: DayCap;
  checkedIn: boolean;
  discount: ReturnType<typeof discountFor>;
}

export function usePoints(): PointsSummary {
  const log = useStudyLog(); // re-render + re-sync whenever anything is logged
  const l = useSyncExternalStore(subscribe, getLedger, getLedger);
  useEffect(() => { syncFromLog(); }, [log]);
  const t = totalsFor(l);
  const lv = levelFor(t.total);
  return {
    ...t, level: lv.level, levelInto: lv.into, levelToNext: lv.toNext, levelProgress: lv.progress,
    cap: capFor(l, isoDay()), checkedIn: hasCheckedIn(l), discount: discountFor(t.month),
  };
}

export interface DailyQuests {
  quests: QuestState[];
  /** Points from quests ticked today. */
  earned: number;
  doneCount: number;
  /** Core (non-optional) quests only. */
  coreDone: number;
  coreTotal: number;
  allCoreDone: boolean;
  /** Minutes until local midnight. */
  resetsInMinutes: number;
  /** "hh:mm" */
  resetsIn: string;
}

export function useDailyQuests(ctx: QuestContext = {}): DailyQuests {
  const log = useStudyLog();
  const today = log[log.length - 1]!;
  const a: DayActivity = { cards: today.cards, practice: today.practice, focus: today.focus, questions: today.questions };
  const quests = questsFor(a, ctx);
  const dueKey = ctx.dueCards ?? -1;
  const topicKey = ctx.weakestTopic ?? "";
  useEffect(() => { syncFromLog({ dueCards: dueKey < 0 ? undefined : dueKey, weakestTopic: topicKey || undefined }); }, [log, dueKey, topicKey]);
  // Re-render once a minute so "Resets in hh:mm" stays true (and rolls over at midnight).
  const tick = useSyncExternalStore(minuteSubscribe, minuteSnapshot, minuteSnapshot);
  const mins = minutesToMidnight(new Date(tick));
  const core = quests.filter((q) => !q.optional);
  return {
    quests,
    earned: quests.filter((q) => q.done).length * QUEST_POINTS,
    doneCount: quests.filter((q) => q.done).length,
    coreDone: core.filter((q) => q.done).length,
    coreTotal: core.length,
    allCoreDone: core.every((q) => q.done),
    resetsInMinutes: mins,
    resetsIn: formatResets(mins),
  };
}

let minuteNow = Math.floor(Date.now() / 60_000) * 60_000;
const minuteSnapshot = () => minuteNow;
function minuteSubscribe(cb: () => void) {
  const id = window.setInterval(() => { minuteNow = Math.floor(Date.now() / 60_000) * 60_000; cb(); }, 30_000);
  return () => window.clearInterval(id);
}

/* ── league alias (settings) ────────────────────────────────────────── */
export const ADJECTIVES = ["Swift", "Calm", "Bright", "Brave", "Clever", "Gentle", "Keen", "Lively", "Quiet", "Steady", "Sunny", "Witty", "Bold", "Cheerful", "Curious", "Patient"] as const;
export const ANIMALS = ["Heron", "Otter", "Falcon", "Panda", "Lynx", "Koala", "Dolphin", "Fox", "Owl", "Tiger", "Sparrow", "Gecko", "Hare", "Crane", "Seal", "Yak"] as const;
export const AVATARS = ["circle", "ring", "triangle", "diamond", "square", "hexagon", "star", "drop"] as const;
export type Avatar = (typeof AVATARS)[number];

export interface LeagueProfile { adjective: string; animal: string; avatar: Avatar; hidden: boolean }
export const aliasOf = (p: Pick<LeagueProfile, "adjective" | "animal">) => `${p.adjective} ${p.animal}`;

function loadProfile(): LeagueProfile {
  try {
    const raw = JSON.parse(localStorage.getItem(LEAGUE_KEY) ?? "null") as Partial<LeagueProfile> | null;
    if (raw && (ADJECTIVES as readonly string[]).includes(raw.adjective ?? "") && (ANIMALS as readonly string[]).includes(raw.animal ?? "")) {
      return {
        adjective: raw.adjective!, animal: raw.animal!,
        avatar: (AVATARS as readonly string[]).includes(raw.avatar ?? "") ? (raw.avatar as Avatar) : "circle",
        hidden: raw.hidden === true,
      };
    }
  } catch { /* fall through */ }
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]!;
  return { adjective: pick(ADJECTIVES), animal: pick(ANIMALS), avatar: pick(AVATARS), hidden: false };
}
let profile: LeagueProfile = loadProfile();
const pListeners = new Set<() => void>();
function setProfile(next: LeagueProfile) {
  profile = next;
  try { localStorage.setItem(LEAGUE_KEY, JSON.stringify(profile)); } catch { /* keep in memory */ }
  pListeners.forEach((l) => l());
}
const pSubscribe = (cb: () => void) => { pListeners.add(cb); listeners.add(cb); return () => { pListeners.delete(cb); listeners.delete(cb); }; };
const getProfile = () => profile;

/** The student's league identity. Chosen from fixed lists only: no free text, ever. */
export function useLeagueAlias() {
  const p = useSyncExternalStore(pSubscribe, getProfile, getProfile);
  return {
    profile: p,
    alias: aliasOf(p),
    update: (patch: Partial<LeagueProfile>) => setProfile({ ...p, ...patch }),
    shuffle: () => {
      const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]!;
      setProfile({ ...p, adjective: pick(ADJECTIVES), animal: pick(ANIMALS) });
    },
  };
}

/* ── demo league (D25): deterministic fixture, labelled "Demo league" ─ */
export interface LeagueRow {
  rank: number;
  alias: string;
  avatar: Avatar;
  points: number;
  isMe: boolean;
  /** 1-3 for the top three, otherwise null. A badge, never a penalty for the rest. */
  badge: 1 | 2 | 3 | null;
}
export const LEAGUE_SIZE = 20;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashStr = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** 19 seeded peers for a given week and class; points scale with how far through the week it is. */
export function demoPeers(weekKey: string, grade: number, weekday: number) {
  const rnd = mulberry32(hashStr(`${weekKey}|${grade}`));
  const used = new Set<string>();
  const peers: { alias: string; avatar: Avatar; points: number }[] = [];
  while (peers.length < LEAGUE_SIZE - 1) {
    const alias = `${ADJECTIVES[Math.floor(rnd() * ADJECTIVES.length)]} ${ANIMALS[Math.floor(rnd() * ANIMALS.length)]}`;
    const avatar = AVATARS[Math.floor(rnd() * AVATARS.length)]!;
    const finalPts = 60 + Math.pow(rnd(), 1.15) * 320;
    if (used.has(alias)) continue;
    used.add(alias);
    peers.push({ alias, avatar, points: Math.round((finalPts * (weekday + 1)) / 7) });
  }
  return peers;
}

export interface LeagueInput { weekPoints: number; profile: LeagueProfile; grade: number; now?: Date }
export interface LeagueView {
  /** Everyone, ranked (the student excluded when hidden). */
  all: LeagueRow[];
  /** Top 10 plus the student and two either side. */
  visible: LeagueRow[];
  me: LeagueRow | null;
  /** Peers hidden between the top 10 and the student's neighbours, for an honest "..." divider. */
  gapAfterIndex: number | null;
  demo: true;
}

export function buildLeague({ weekPoints, profile: p, grade, now = new Date() }: LeagueInput): LeagueView {
  const weekKey = weekStartISO(now);
  let alias = aliasOf(p);
  const peers = demoPeers(weekKey, grade, weekdayIndex(now));
  // Never show two rows with the same name: a demo peer that collides with the student's alias
  // takes the first unused combination instead, so the student keeps the name they chose.
  const taken = new Set([alias, ...peers.map((x) => x.alias)]);
  const fresh = () => {
    for (const w of ADJECTIVES) for (const a of ANIMALS) { const n = `${w} ${a}`; if (!taken.has(n)) { taken.add(n); return n; } }
    return `${alias} 2`;
  };
  const rows = peers.map((x) => ({ ...x, alias: x.alias === alias ? fresh() : x.alias, isMe: false }));
  if (!p.hidden) rows.push({ alias, avatar: p.avatar, points: weekPoints, isMe: true });
  rows.sort((a, b) => b.points - a.points || a.alias.localeCompare(b.alias));
  const all: LeagueRow[] = rows.map((r, i) => ({ ...r, rank: i + 1, badge: i < 3 ? ((i + 1) as 1 | 2 | 3) : null }));
  const meIdx = all.findIndex((r) => r.isMe);
  const keep = new Set<number>();
  for (let i = 0; i < Math.min(10, all.length); i++) keep.add(i);
  if (meIdx >= 0) for (let i = Math.max(0, meIdx - 2); i <= Math.min(all.length - 1, meIdx + 2); i++) keep.add(i);
  const visible = all.filter((_, i) => keep.has(i));
  const gapAfterIndex = meIdx > 12 ? 9 : null;
  return { all, visible, me: meIdx >= 0 ? all[meIdx]! : null, gapAfterIndex, demo: true };
}
