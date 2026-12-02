import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { _reloadPoints, recordCheckIn } from "../../lib/points";
import { STUDY_LOG_KEY, isoDay, logStudy } from "../../lib/studyLog";
import LeaguePage from "./LeaguePage";
import { QuestsCard } from "./QuestsCard";
import { RewardsCard } from "./RewardsCard";

afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  _reloadPoints();
  window.matchMedia = ((q: string) => ({ matches: q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});

describe("league UI", () => {
  it("renders the demo league with aliases, no real-name or messaging affordances", () => {
    render(<MemoryRouter><LeaguePage /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /League/ })).toBeInTheDocument();
    expect(screen.getAllByText("Demo league").length).toBeGreaterThan(0);
    expect(screen.getByRole("list", { name: /League table/ }).children.length).toBeGreaterThanOrEqual(10);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByText(/message|react|follow/i, { selector: "button" })).toBeNull();
  });
  it("hiding removes you from the table and says points still count", () => {
    render(<MemoryRouter><LeaguePage /></MemoryRouter>);
    expect(document.querySelector(".lg-row.is-me")).not.toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: /Hide me/ }));
    expect(document.querySelector(".lg-row.is-me")).toBeNull();
    expect(screen.getByText(/still earn points/)).toBeInTheDocument();
  });
});

describe("quests + rewards", () => {
  it("has no manual check-in button (the shell checks in once a day) and ticks quests from the real log", () => {
    render(<QuestsCard />);
    expect(screen.queryByRole("button", { name: /Check in/ })).toBeNull();
    act(() => { recordCheckIn(); recordCheckIn(); });
    expect(screen.getByText(/Checked in today/)).toBeInTheDocument();
    act(() => { logStudy(16, "focus"); });
    expect(screen.getByText(/1 of 3 done/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("vidya:points:v1")!).awards[`${isoDay()}:checkin`]).toBe(5);
  });
  it("shows the reward line for monthly points", () => {
    const d = isoDay();
    localStorage.setItem("vidya:points:v1", JSON.stringify({ awards: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`${d.slice(0, 8)}${String(i + 1).padStart(2, "0")}:ontime-a`, 60])) }));
    _reloadPoints();
    render(<RewardsCard />);
    expect(screen.getByText(/5% off your next month's membership/)).toBeInTheDocument();
    expect(screen.getByText(/Applied at next renewal/)).toBeInTheDocument();
    void STUDY_LOG_KEY;
  });
});
