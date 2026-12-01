import { beforeEach, describe, expect, it } from "vitest";
import {
  ADJECTIVES, ANIMALS, DAILY_CAP, LEDGER_KEY, _reloadPoints, addAward, awardOnTime, awardsFor, buildLeague, capFor,
  demoPeers, discountFor, emptyActivity, formatResets, levelFor, minutesToMidnight, questsFor, readLogActivity,
  recordCheckIn, syncFromLog, totalsFor, weekStartISO, type Ledger, type LeagueProfile,
} from "./points";
import { STUDY_LOG_KEY, isoDay } from "./studyLog";

const profile: LeagueProfile = { adjective: "Calm", animal: "Otter", avatar: "ring", hidden: false };
const act = (o: Partial<ReturnType<typeof emptyActivity>>) => ({ ...emptyActivity(), ...o });

beforeEach(() => { localStorage.clear(); _reloadPoints(); });

describe("effort, not correctness", () => {
  it("has no input that carries correctness: questions answered wrongly earn the same", () => {
    // Activity only knows minutes and a question COUNT; there is no right/wrong field to read.
    expect(Object.keys(emptyActivity()).sort()).toEqual(["cards", "focus", "practice", "questions"]);
    expect(awardsFor(act({ practice: 6, questions: 1 }))).toEqual(awardsFor(act({ practice: 6, questions: 30 })));
  });
  it("showing up earns: 15 minutes ticks the focus quest", () => {
    const q = questsFor(act({ focus: 15 }));
    expect(q.find((x) => x.id === "focus")?.done).toBe(true);
    expect(q.find((x) => x.id === "bonus")?.done).toBe(false);
  });
  it("generates quests from state and marks the 4th optional", () => {
    const q = questsFor(act({}), { dueCards: 14, weakestTopic: "Fractions" });
    expect(q).toHaveLength(4);
    expect(q.filter((x) => x.optional)).toHaveLength(1);
    expect(q[0]!.title).toBe("Review 10 due cards");
    expect(q[1]!.title).toBe("Practise Fractions");
    expect(q.every((x) => !x.done)).toBe(true);
  });
});

describe("ledger", () => {
  it("never double counts and never lowers", () => {
    let l: Ledger = {};
    l = addAward(l, "2026-12-01", "checkin", 5);
    const same = addAward(l, "2026-12-01", "checkin", 5);
    expect(same).toBe(l);
    expect(addAward(l, "2026-12-01", "checkin", 2)).toBe(l);
    expect(Object.keys(l)).toHaveLength(1);
  });
  it("check-in and on-time awards are idempotent per day / key", () => {
    recordCheckIn(); recordCheckIn(); awardOnTime("block-1"); awardOnTime("block-1"); awardOnTime("block-2");
    const t = totalsFor(JSON.parse(localStorage.getItem(LEDGER_KEY)!).awards);
    expect(t.today).toBe(5 + 10 + 10);
  });
  it("syncing the study log repeatedly gives the same points", () => {
    localStorage.setItem(STUDY_LOG_KEY, JSON.stringify({ days: { [isoDay()]: { practice: 6, cards: 4, focus: 6, questions: 8 } } }));
    syncFromLog(); const a = localStorage.getItem(LEDGER_KEY); syncFromLog();
    expect(localStorage.getItem(LEDGER_KEY)).toBe(a);
    const t = totalsFor(JSON.parse(a!).awards);
    // cards + practice + focus quests (30) + 16 min -> 3 minute points
    expect(t.today).toBe(33);
  });
  it("degrades to nothing when the log is missing or corrupt", () => {
    expect(readLogActivity()).toEqual({});
    localStorage.setItem(STUDY_LOG_KEY, "{nope");
    expect(readLogActivity()).toEqual({});
    expect(() => syncFromLog()).not.toThrow();
  });
});

describe("daily cap, tiers, levels, weeks", () => {
  it("caps a day at DAILY_CAP without removing anything", () => {
    let l: Ledger = {};
    for (let i = 0; i < 10; i++) l = addAward(l, "2026-12-01", `ontime-${i}`, 10);
    expect(capFor(l, "2026-12-01")).toMatchObject({ earned: 100, counted: DAILY_CAP, reached: true });
    expect(totalsFor(l, new Date(2026, 11, 1)).today).toBe(DAILY_CAP);
  });
  it("discount tiers come from own monthly points: 500/1000/1500, capped at 15", () => {
    expect(discountFor(0).percent).toBe(0);
    expect(discountFor(499).percent).toBe(0);
    expect(discountFor(500).percent).toBe(5);
    expect(discountFor(1000).percent).toBe(10);
    expect(discountFor(1500).percent).toBe(15);
    expect(discountFor(9999)).toMatchObject({ percent: 15, next: null });
    expect(discountFor(620)).toMatchObject({ percent: 5, toNext: 380 });
  });
  it("levels step every 250 points", () => {
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(249).level).toBe(1);
    expect(levelFor(250)).toMatchObject({ level: 2, into: 0, toNext: 250 });
  });
  it("week runs Monday to Sunday and resets on Monday; months are calendar months", () => {
    expect(weekStartISO(new Date(2026, 11, 6))).toBe("2026-11-30"); // Sunday 6 Dec
    expect(weekStartISO(new Date(2026, 11, 7))).toBe("2026-12-07"); // Monday
    const l: Ledger = { "2026-11-30:checkin": 5, "2026-12-06:checkin": 5, "2026-12-07:checkin": 5, "2026-11-20:checkin": 5 };
    const sun = totalsFor(l, new Date(2026, 11, 6));
    expect(sun.week).toBe(10);
    expect(sun.month).toBe(10);
    expect(totalsFor(l, new Date(2026, 11, 7)).week).toBe(5);
    expect(sun.total).toBe(20);
  });
  it("quest reset clock", () => {
    expect(minutesToMidnight(new Date(2026, 11, 1, 22, 30))).toBe(90);
    expect(formatResets(90)).toBe("01:30");
  });
});

describe("league", () => {
  const now = new Date(2026, 11, 3); // Thursday
  it("peers are deterministic, unique aliases from fixed lists", () => {
    const a = demoPeers("2026-11-30", 7, 3);
    expect(a).toEqual(demoPeers("2026-11-30", 7, 3));
    expect(new Set(a.map((p) => p.alias)).size).toBe(19);
    for (const p of a) {
      const [adj, animal] = p.alias.split(" ");
      expect(ADJECTIVES).toContain(adj);
      expect(ANIMALS).toContain(animal);
    }
  });
  it("shows the top 10 plus you and two either side, badges for the top 3 only", () => {
    const v = buildLeague({ weekPoints: 0, profile, grade: 7, now });
    expect(v.all).toHaveLength(20);
    expect(v.me?.rank).toBe(20);
    expect(v.visible.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 18, 19, 20]);
    expect(v.gapAfterIndex).toBe(9);
    expect(v.all.filter((r) => r.badge).map((r) => r.rank)).toEqual([1, 2, 3]);
  });
  it("never shows two rows with the same name, and the student keeps their chosen alias", () => {
    const peer = demoPeers(weekStartISO(now), 7, 3)[0]!;
    const [adjective, animal] = peer.alias.split(" ");
    const clash = { ...profile, adjective, animal } as typeof profile;
    const v = buildLeague({ weekPoints: 0, profile: clash, grade: 7, now });
    expect(new Set(v.all.map((r) => r.alias)).size).toBe(v.all.length);
    expect(v.me?.alias).toBe(peer.alias);
  });
  it("a weaker but steady student can top the league", () => {
    const v = buildLeague({ weekPoints: 9999, profile, grade: 7, now });
    expect(v.me?.rank).toBe(1);
    expect(v.me?.badge).toBe(1);
  });
  it("hiding removes you from the list but points are untouched", () => {
    const v = buildLeague({ weekPoints: 500, profile: { ...profile, hidden: true }, grade: 7, now });
    expect(v.me).toBeNull();
    expect(v.all).toHaveLength(19);
  });
});
