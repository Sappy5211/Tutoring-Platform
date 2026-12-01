---
name: study-dashboard
description: The operator's preferred dashboard design ("Fernly" style) — hero stat card, count-up numbers, weekly bars with a sliding tooltip, semicircle gauge, rolling-digit timer, swirl card, staggered card entrances, all mixed from one accent in light and dark. Use when building or restyling a progress/home dashboard. Includes a verbatim kit (motion/react) and a CSS-only port recipe for bundle-constrained apps.
---

# Study dashboard

The operator chose this design for the product's Home dashboard and wants it reused. The reference kit
is `dashboard-kit.tsx` (verbatim from the supplied component: tokens, easings, variants, `useCountUp`,
`Card`, `StatCard`, `BarsCard`, `Digit`, `Gauge`, `Seg`, `Switch`). Fernly-specific pages (team kanban,
calendar, settings, "full template" lock pages, sidebar, phone tab bar) were not kept — they don't
belong in a study app.

## The design language
- **One accent, every shade mixed from it** (`--fy-a` → 950/800/700/600/400/100 via `color-mix`).
  Light and dark both defined. Cards are `--card` on a `--muted`/`--background` field, 20px radius,
  soft `--fy-shadow`. No borders on cards.
- **One hero card** (`.fy-hero`, accent gradient + radial glow) — the single most important number.
- **One dark "swirl" card** (`.fy-swirl`) — the timer/focus tool. Everything else is light.
- **Hatched fill** (`.fy-hatch`) = planned / not yet happened. Never fake data with a solid bar.
- **Numbers count up** (1.4s, ease-out, 0.4s delay on first mount); **rolling digits** for a live timer.
- **Bars rise** from below in sequence (1s, `E_P4`, 70ms stagger); a tooltip with a stem slides
  between bars on hover/focus/tap.
- **Gauge** = semicircle, three segments drawn in sequence (1.3s `E_INOUT`), hatched remainder.
- **Entrance**: cards stagger in (70ms, 0.85s, y 36→0, scale .985→1); list rows slide in from x 18.
- **Hover lift** −4px on stat cards; the arrow button rotates 45° on hover.
- Easings: `E_OUT [.22,1,.36,1]`, `E_P4 [.16,1,.3,1]`, `E_IN [.4,0,1,1]`, `E_INOUT [.65,0,.35,1]`.
- Reduced motion: count-ups jump to the value; CSS transitions collapse to 0.01ms.

## Layout (grid areas)
Phone (2 cols): `s1 s2 / s3 s4 / an an / re re / pr pr / tm tm / pg pg / tr tr`.
Tablet ≥768: `s1 s2 / s3 s4 / an an / re pr / tm tm / pg tr`.
Desktop ≥1280 (12 cols): stats in a row of four; `an` (bars, 6 cols) + `re` (reminder, 3) + side
column `sd` (3) holding `pr` (list) over `tr` (timer); then `tm` (5) + `pg` (gauge, 4).

## Mapping to a study app (VIDYA)
| Fernly slot | Study meaning |
|---|---|
| s1 hero "Total projects" | **Due today** (cards + questions) → starts the session |
| s2–s4 stats | Topics secure · Questions this week · Day streak (neutral fact, no guilt) |
| an "Project analytics" | **This week**: minutes studied per day vs daily goal; future days hatched |
| re "Reminders" + Start meeting | **Next up**: exam/study block from the calendar + "Start session" |
| pr "Projects" list | **Continue**: recent topics with due counts |
| tr "Time tracker" (swirl) | **Focus timer**: start/pause/stop; stopping logs minutes into today's bar |
| tm "Team collaboration" | **Needs attention**: weakest topics with band pill |
| pg "Project progress" gauge | **Overall mastery**: Secure / Developing / Needs work |
Every number must come from real app state (or the same fixture every other screen uses). A stat
whose data does not exist yet is left out, not invented.

## CSS-only port (when motion/react is too heavy)
motion/react adds ~35–45KB gz. If the initial bundle can't afford it, keep the look and timings and
replace the mechanics:
- Count-up: `requestAnimationFrame` loop with `1 - (1 - t)^4` easing; honour `prefers-reduced-motion`.
- Card stagger: CSS `@keyframes rise { from {opacity:0; transform:translateY(36px) scale(.985)} }`
  with `animation-delay: calc(var(--i) * 70ms + 120ms)`, `animation-fill-mode: both`.
- Bars: `transform: translateY(101%)` → `0` keyframe with per-bar delay; tooltip position via the same
  `getBoundingClientRect` logic and a CSS `transition: transform .45s cubic-bezier(.22,1,.36,1)`.
- Gauge: SVG `stroke-dasharray` + `stroke-dashoffset` with CSS transitions on mount (set from 0 in a
  `useEffect` after first paint).
- Rolling digits: a 0–9 column with `transform: translateY(-d*10%)` and a CSS transition.
- Segmented pill / switch knob: CSS `transform` transitions instead of `layoutId`.
