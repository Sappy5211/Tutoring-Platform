import { EyeOff } from "lucide-react";
import { Fragment, useId } from "react";
import {
  ADJECTIVES, ANIMALS, AVATARS, buildLeague, usePoints, useLeagueAlias, weekStartISO,
} from "../../lib/points";
import { useAppStore } from "../../lib/store";
import { AvatarMark } from "./Avatar";
import { QuestsCard } from "./QuestsCard";
import { RewardsCard } from "./RewardsCard";
import "./league.css";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const ORDINAL = ["", "1st", "2nd", "3rd"];

/** Weekly league (D25): ~20 same-class aliases, top 10 + you +/-2. Demo data until a backend exists. */
export default function LeaguePage() {
  const pts = usePoints();
  const { profile, alias, update, shuffle } = useLeagueAlias();
  const grade = useAppStore((s) => s.gradeLevel);
  const now = new Date();
  const view = buildLeague({ weekPoints: pts.week, profile, grade, now });
  const monday = new Date(weekStartISO(now) + "T00:00:00");
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const ids = { adj: useId(), animal: useId() };

  return (
    <div className="lg-root lg-page">
      <header className="lg-page-head">
        <p className="lg-eyebrow">Class {grade} · {fmt(monday)} to {fmt(sunday)}</p>
        <h1 className="lg-h1">League <span className="lg-pill">Demo league</span></h1>
        <p className="lg-lede">
          Points come from showing up and doing your planned work, so anyone can reach the top.
          Everyone here is a made-up name. There are no messages and no profiles.
        </p>
      </header>

      <div className="lg-layout">
        <section className="lg-card lg-board" aria-labelledby="lg-board-h">
          <header className="lg-head">
            <div>
              <h2 id="lg-board-h" className="lg-h2">This week</h2>
              <p className="lg-note">Resets every Monday. Nobody moves down a league.</p>
            </div>
            {view.me && <p className="lg-points"><span className="lg-points-n">{view.me.rank}</span><span className="lg-points-u">of {view.all.length}</span></p>}
          </header>

          {profile.hidden && (
            <p className="lg-callout"><EyeOff size={16} aria-hidden="true" /> You're hidden from the league. You still earn points and rewards.</p>
          )}

          <ol className="lg-rows" aria-label="League table, top 10 and your neighbours">
            {view.visible.map((r, i) => (
              <Fragment key={r.rank}>
                {view.gapAfterIndex === i - 1 && <li className="lg-gap" aria-hidden="true">· · ·</li>}
                <li className={`lg-row m-stagger${r.isMe ? " is-me" : ""}`} style={{ "--i": i } as React.CSSProperties} aria-current={r.isMe ? "true" : undefined}>
                  <span className={`lg-rank${r.badge ? ` lg-rank--b${r.badge}` : ""}`}>
                    <span className="lg-sr">Rank </span>{r.rank}
                    {r.badge && <span className="lg-sr">, top 3 badge {ORDINAL[r.badge]}</span>}
                  </span>
                  <AvatarMark id={r.avatar} size={36} />
                  <span className="lg-name">{r.alias}{r.isMe && <span className="lg-tag">You</span>}</span>
                  <span className="lg-score">{r.points}<span className="lg-sr"> points</span></span>
                </li>
              </Fragment>
            ))}
          </ol>
          <p className="lg-note lg-foot-note">Demo league: the other 19 names are sample data until leagues go live.</p>
        </section>

        <div className="lg-side">
          <QuestsCard />
          <RewardsCard />

          <section className="lg-card" aria-labelledby="lg-me-h">
            <h2 id="lg-me-h" className="lg-h2">Your league name</h2>
            <p className="lg-note">You appear as <strong>{alias}</strong>. Pick from the lists. Your real name is never shown.</p>
            <div className="lg-fields">
              <label htmlFor={ids.adj} className="lg-label">Word</label>
              <select id={ids.adj} className="lg-select" value={profile.adjective} onChange={(e) => update({ adjective: e.target.value })}>
                {ADJECTIVES.map((a) => <option key={a}>{a}</option>)}
              </select>
              <label htmlFor={ids.animal} className="lg-label">Animal</label>
              <select id={ids.animal} className="lg-select" value={profile.animal} onChange={(e) => update({ animal: e.target.value })}>
                {ANIMALS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <button type="button" className="lg-btn lg-btn--ghost" onClick={shuffle}>Surprise me</button>

            <fieldset className="lg-avatars">
              <legend className="lg-label">Avatar</legend>
              <div className="lg-avatar-grid">
                {AVATARS.map((a) => (
                  <label key={a} className={`lg-avatar-opt${profile.avatar === a ? " is-on" : ""}`}>
                    <input type="radio" name="lg-avatar" value={a} checked={profile.avatar === a} onChange={() => update({ avatar: a })} />
                    <AvatarMark id={a} size={40} label={a} />
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="lg-switch">
              <input type="checkbox" role="switch" checked={profile.hidden} onChange={(e) => update({ hidden: e.target.checked })} />
              <span className="lg-switch-ui" aria-hidden="true" />
              <span>
                <b>Hide me from the league</b>
                <span className="lg-note">A parent can switch this on too. You keep earning points.</span>
              </span>
            </label>
          </section>
        </div>
      </div>
    </div>
  );
}
