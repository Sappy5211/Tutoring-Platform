import { DISCOUNT_TIERS, usePoints } from "../../lib/points";
import { useCountUp } from "./useCountUp";
import "./league.css";

/** Monthly points -> membership discount (D26), for the student and the parent's plan page. */
export function RewardsCard({ className = "" }: { className?: string }) {
  const p = usePoints();
  const month = useCountUp(p.month);
  const top = DISCOUNT_TIERS[DISCOUNT_TIERS.length - 1]!.points;
  const d = p.discount;
  return (
    <section className={`lg-root lg-card lg-card--hero ${className}`} aria-labelledby="lg-rewards-h">
      <header className="lg-head">
        <div>
          <h2 id="lg-rewards-h" className="lg-h2">Membership reward</h2>
          <p className="lg-note lg-on-hero">Your own points this month. Rank doesn't change it.</p>
        </div>
        <p className="lg-level">Level {p.level}</p>
      </header>

      <p className="lg-big" aria-label={`${p.month} points this month`}>{month}<span className="lg-big-u"> pts</span></p>

      <div className="lg-tiers" role="img" aria-label={`${p.month} of ${top} points. Tiers at ${DISCOUNT_TIERS.map((t) => `${t.points} points for ${t.percent} percent`).join(", ")}.`}>
        <div className="lg-tiers-track"><span style={{ width: `${Math.min(100, (p.month / top) * 100)}%` }} /></div>
        {DISCOUNT_TIERS.map((t) => (
          <span key={t.points} className={`lg-tier${p.month >= t.points ? " is-hit" : ""}`} style={{ left: `${(t.points / top) * 100}%` }}>
            <b>{t.percent}%</b><i>{t.points}</i>
          </span>
        ))}
      </div>

      <p className="lg-reward-line">
        {d.percent > 0 ? `${d.percent}% off your next month's membership` : "Earn 500 points this month for 5% off"}
      </p>
      <p className="lg-note lg-on-hero">
        {d.percent > 0 ? "Applied at next renewal. " : ""}
        {d.next ? `${d.toNext} more points for ${d.next.percent}%.` : `That's the biggest reward, ${d.max}%. Keep going if you like.`}
      </p>
      <p className="lg-note lg-on-hero lg-level-note">Level {p.level + 1} in {p.levelToNext} points.</p>
    </section>
  );
}
