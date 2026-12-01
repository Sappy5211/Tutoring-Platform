import { useEffect, useRef, useState } from "react";
import { recordCheckIn, useDailyQuests, usePoints, type QuestContext } from "../../lib/points";
import { useCountUp } from "./useCountUp";
import "./league.css";

/** Calm checklist of today's quests (D24). Embeddable: `<QuestsCard dueCards={n} weakestTopic="Fractions" />`. */
export function QuestsCard({ dueCards, weakestTopic, className = "" }: QuestContext & { className?: string }) {
  const q = useDailyQuests({ dueCards, weakestTopic });
  const pts = usePoints();
  const earned = useCountUp(pts.today);
  // Only quests that tick over while this card is on screen get the check-draw; ones already done just show done.
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    const done = new Set(q.quests.filter((x) => x.done).map((x) => x.id));
    if (seen.current) {
      const added = q.quests.filter((x) => x.done && !seen.current!.has(x.id));
      if (added.length) {
        setFresh(added.map((x) => x.id));
        setAnnounce(`${added.map((x) => x.title).join(", ")} done. ${added.length * 10} points.`);
      }
    }
    seen.current = done;
  }, [q.quests]);

  return (
    <section className={`lg-root lg-card ${className}`} aria-labelledby="lg-quests-h">
      <header className="lg-head">
        <div>
          <h2 id="lg-quests-h" className="lg-h2">Today's quests</h2>
          <p className="lg-note">{q.coreDone} of {q.coreTotal} done · Resets in {q.resetsIn}</p>
        </div>
        <p className="lg-points" aria-label={`${pts.today} points today`}>
          <span className="lg-points-n">{earned}</span>
          <span className="lg-points-u">pts today</span>
        </p>
      </header>

      <ul className="lg-quests">
        {q.quests.map((x) => (
          <li key={x.id} className={`lg-quest${x.done ? " is-done" : ""}`}>
            <span className={`lg-tick${fresh.includes(x.id) ? " is-fresh" : ""}`} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24"><circle className="lg-tick-ring" cx="12" cy="12" r="10" /><path className="lg-tick-check" d="M7 12.5 10.5 16 17 8.5" /></svg>
            </span>
            <div className="lg-quest-body">
              <p className="lg-quest-title">
                {x.title}{x.optional && <span className="lg-tag">Optional</span>}
                <span className="lg-sr">{x.done ? ", done" : `, ${Math.round(x.progress)} of ${x.target} minutes`}</span>
              </p>
              <p className="lg-note">{x.done ? "Done" : x.hint}</p>
              {!x.done && (
                <div className="lg-bar" role="presentation"><span style={{ width: `${(x.progress / x.target) * 100}%` }} /></div>
              )}
            </div>
            <p className="lg-quest-pts">+{x.points}</p>
          </li>
        ))}
      </ul>

      <div className="lg-foot">
        {pts.checkedIn ? (
          <p className="lg-note lg-foot-note">Checked in today. Thanks for showing up.</p>
        ) : (
          <button type="button" className="lg-btn lg-btn--primary" onClick={() => recordCheckIn()}>Check in · +5 points</button>
        )}
        {pts.cap.reached && <p className="lg-note lg-foot-note">That's the daily points limit. More tomorrow.</p>}
      </div>
      <p className="lg-sr" role="status" aria-live="polite">{announce}</p>
    </section>
  );
}
