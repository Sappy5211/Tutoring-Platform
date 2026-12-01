# Polish pass — coordinator decisions (binding for every build agent)

Inputs: `research/R1_competitor_ui.md` (what competitors do well), `research/R2_user_complaints.md` (what users
hate), `research/R3_app_audit.md` (our own defects), baseline screenshots in `qa/baseline/`.
Read the relevant R1 pattern number when a decision cites it; you do not need to read all research.

## The one-line thesis
**The question (or note) is the only thing on screen that asks for attention.** Everything else is quiet,
predictable and one tap away. Calm like Linear and Notion; feedback like Duolingo without the pressure.

## Decisions
- **D1 Contrast.** `--muted` and `--faint` must reach ≥ 4.5:1 on `--bg`/`--surface` for any text use (both themes).
  Decorative borders may soften; input borders stay ≥ 3:1.
- **D2 Motion tokens.** `--ease: cubic-bezier(.2,.8,.2,1)`, `--dur-fast: 120ms` (hover, press), `--dur: 200ms`
  (sheets, drawers), `--dur-slow: 300ms` (progress). Every animation has a `prefers-reduced-motion` fallback
  (opacity only or none).
- **D3 Touch.** Interactive targets ≥ 44×44px on touch; primary answer/option controls ≥ 48px.
  Hover-revealed actions use `@media (hover: none)` to show at rest (60% opacity) — never hover-only on phones.
- **D4 Mobile header (< 768px).** Menu · logo · subject switcher · search icon. Nothing else. The header Ask VIDYA
  button and role switcher do not appear on mobile (role switch lives in the account menu / drawer). No header
  overflow at 360px.
- **D5 One Ask entry per screen.** The floating Ask VIDYA button is the global entry. On mobile it is a 48px circle
  (icon only, `aria-label`), sits above the bottom nav with safe-area offset, and never covers primary content
  (pages get bottom padding). Desktop: compact pill. Remove the redundant header Ask button on desktop.
  On topic pages remove the "Ask AI" tab, the hero "Ask VIDYA" button and the "Stuck on one step?" card. The only
  exception: inside a practice question card, a small text "Ask about this question" (it carries context).
- **D6 Focus mode.** On study-session routes — `/app/practice`, `/app/flashcards`, `/app/assessment*`,
  `/app/diagnostic` — the Shell hides header, sidebar, bottom nav and the FAB. The page renders its own session
  bar: X (exit, 44px, top-left), thin 4px progress line (segments = questions, R1 #3/#11), and nothing else
  except an optional "Later". Contract: Shell exports nothing new; it decides by `location.pathname`.
- **D7 Feedback sheet (R1 #1, #2).** Checking an answer opens a bottom sheet: correct → secure tint, "Correct",
  optional one-line why; wrong → warm neutral tint (developing-soft), "Not quite — the answer is …", one-line
  reason, "Show steps". Continue button full width 48px, receives focus, Enter activates. `role="status"`.
  No shake, no sound, no confetti. Question + answer stay visible above (sheet ≤ 40% height, scrolls inside).
- **D8 Maths keypad.** Phone layout 7 8 9 / 4 5 6 / 1 2 3 / 0 . with operators in a right column; 48px keys.
  The keypad never covers the Check action — Check is docked in/above the keypad or the content pads by
  keypad height.
- **D9 No cards in cards.** A card's children are rows or a segmented control, not more bordered cards.
  Read / Practice / Review on Learn becomes one compact row of three (icon + label + meta).
- **D10 Empty space is not a widget.** Empty states are one line + one action, compact height (Home "Upcoming
  exams" must not be a tall empty card).
- **D11 No pressure mechanics.** No mid-study upsell or modal; streak shown as a neutral fact only, never loss
  copy. No new badges, XP, confetti.
- **D12 No horizontal overflow at 360px** on any route. Tab bars scroll horizontally inside themselves
  (`overflow-x:auto`, edge fade) rather than widening the page.
- **D13 Type scale.** Use the scale, not ad-hoc pixel sizes: 12 / 13 / 14 / 16 / 18 / 22 / 28 / 36.
  Kill `text-[11.5px]`, `text-[12.5px]` etc. where you touch code. Uppercase eyebrow labels: 12px, `--muted`,
  tracking-wide, used sparingly (at most one per card).

## Out of scope this pass
Content quality (next pass), new dependencies (MathLive etc.), offline packs, backend, monetisation changes.
