# R1 - Competitor UI research (what the leading study products do well)

Author: R1 (Competitor UI researcher). Date: 2026-12-01. For: VIDYA calm/minimal CBSE Class 6-8 maths app.

## Evidence grading (read first)
- **[W]** = found via web search this session (URL given). **[C]** = from the repo corpus `planning/corpus/*` (operator screenshots or scraped pages; primary where noted). **[M]** = from memory, unverified.
- Network limit: WebFetch to linear.app, blog.duolingo.com, support.khanacademy.org failed (host not in the session's allowed domains). I could only use search-result snippets for those, so pixel values and millisecond timings below are **recommendations to test, not measurements of competitors** unless marked [C]/[W]. Third-party "Notion/Duolingo design system" pages (open-design.ai etc.) are unofficial and treated as [M]-grade.

## 1. Per-product findings

### Notion
- **Layout/nav:** Left sidebar tree (about 240px, third-party figure [M]) + one centred content column; content leads, chrome recedes. Corpus: `planning/corpus/notion-product.md` is marketing-only (no UI detail) [C].
- **Type/spacing:** Inter body 16px, line-height about 1.5-1.7, reading width about 720-900px (third-party, conflicting) [W: https://open-design.ai/plugins/design-system-notion/ , https://blakecrosley.com/guides/design/notion]. Large heavy page title, small muted metadata.
- **Colour:** Near-monochrome ink + grey; colour only for user-assigned tags/icons. Already the VIDYA thesis (`design/DESIGN_BRIEF.md`).
- **Focus/distraction:** Hover-reveal row controls (drag handle, "+" , overflow); sidebar collapsible; full-width/"focus" toggles [M].
- **Motion:** Short 100-150ms background/opacity transitions on hover, no bounce [M, third-party 150ms base].
- **Empty states:** Page body is a prompt ("Press / for commands") rather than an illustration [M].
- **Mobile:** Bottom tab bar + bottom editing toolbar [M].

### RemNote  (primary evidence: operator screenshots `remnote-ui-screenshots.md` [C])
- **Nav:** Dark ~200px sidebar; primary items icon+label; **`Flashcards` carries a due-count pill** (the daily-habit entry point).
- **Library:** H1 left aligned; filter chips with live counts (`All 167 / Documents 144...`); date-grouped list; muted breadcrumb under each title.
- **Colour:** Dark default, single violet accent for primary action/active nav; semantic colour sparse.
- **Empty states:** Action chips directly under the title (`Upload PDF`, `Tag`, `Record`) that vanish once content exists; illustrated panel in empty folders.
- **Monetisation:** inline `Pro` / `3 Free` badges on menu items instead of blocking modals.
- **Mobile:** persistent bottom toolbar (`Flashcard`, `Heading`, `Todo`...) with keyboard-dismiss icon.
- **Exam object:** Exam with a date drives the daily schedule (also `rn-exam-scheduler.md`).

### Khan Academy / Khanmigo
- **2025 rebuild:** Khan rebuilt the platform and Khanmigo "from the ground up" after Jan 2025 data review; learner dashboard shows classes, mastery progress and "what to work on next" as structured daily/weekly **Missions** broken into smaller steps instead of a task list; added gems, weekly streaks; **removed** discussions, levels, avatars, badges, Energy Points. Only about 15% of students with Khanmigo access regularly used it [W: https://support.khanacademy.org/hc/articles/46056261189773 , https://blog.khanacademy.org/?p=21419 , https://edtechinnovationhub.com/news/khan-academy-redesigns-classroom-platform-as-ai-tutor-tools-move-further-into-daily-teaching].
- **Takeaways:** a "next step" surface beats a menu; mastery states (not points) are the spine; they pruned gamification clutter (a signal in our favour). Practice UI details (white card, teal/blue primary, hint/check buttons) [M].
- Corpus: `khanacademy.md` is marketing copy only [C].

### Brilliant
- **Pattern:** Short interactive screens, one idea per screen, bottom "Continue" button, manipulate-a-visual-then-answer; Koji tutor, streaks, levels, daily goals [C: `brilliant.md`]. Detailed screen specs not verified (no case study found in search [W]).
- **Feedback:** correct = brief green confirmation + explanation sheet; incorrect = non-punitive "try again" with hint [M].
- **Typography:** large friendly sans, 20-24px prompt text, generous vertical space; mostly dark/neutral canvas with colour in the interactive visual [M].

### Duolingo
- **Lesson shell:** top row = close (X) + thin progress bar; centred single task; fixed bottom action zone; after Check a **bottom sheet slides up: green "Correct" or red "Incorrect" with the right answer + Continue**; an "Explain My Answer" button on wrong answers (made free) [W: https://blog.duolingo.com/explain-my-answer-now-free , https://screensdesign.com/apps/duolingo-language-lessons/?av=4243&id=862&vt=1 , https://uxplanet.org/analyzing-duolingo-from-product-design-perspective-after-400-days-of-non-stop-practice-c4d4809bdb37].
- **Voice:** supportive, never shaming ("Not quite correct. Try again!") [W: https://design.duolingo.com/writing/voice].
- **Motion principles:** "every animation should have a beat/rhythm"; multiple animation passes per celebration [W: https://blog.duolingo.com/streak-milestone-design-animation/ , search snippet only]. Third-party guidance: playful motion only around progress-state changes, not on every control [W: https://open-design.ai/systems/duolingo/ - unofficial].
- **2025:** Hearts replaced by "energy" to reward correct answers rather than punish mistakes [W search result summary]; "core tabs redesign" simplified navigation with the note "simplified, but is it clear?" [W: https://blog.duolingo.com/core-tabs-redesign - snippet only].
- **Warning for us:** streak/league/Duo-guilt notifications are the "gamified toy" the brief rejects; take the lesson shell, not the economy.

### Anki / AnkiDroid
- **Review screen:** question -> "Show answer" -> 4 rating buttons; nothing else on screen. Counts of new/learn/due at top [C: `anki-studying.md`].
- **Late-2025 AnkiDroid study-screen redesign complaints:** new answer buttons look nicer but are harder to scan; text less legible; the "large answer buttons" accessibility option went missing; toolbar/undo confusion; feedback icons too far from the card [W: https://forums.ankiweb.net/t/new-study-screen-official-thread/67394/36 , https://forums.ankiweb.net/t/new-study-screen-official-thread/67394/130].
- **Lesson:** keep rating/answer controls big, high-contrast, thumb-reachable; do not trade legibility for looks.

### Quizlet
- Modes picker (Flashcards, Learn, Test, Match) off a single set page; flip-card centre stage; swipe left/right to mark know/don't know [M]. Corpus page is marketing [C].
- Backlash is about paywalled study modes and ads interrupting study, not visual design [W: https://ca.trustpilot.com/review/www.quizlet.com?page=4 , https://bmgator.org/33901/news/changes-to-quizlet-cause-frustration-among-students/]. Lesson: never interrupt a study flow with an upsell.

### Math Academy
- Task queue, XP ~ 1 XP per minute of focused effort, daily XP goal, review tasks interleaved [C: `mathacademy-how.md`, W: https://mathacademy.com/how-it-works]. UI is deliberately plain.
- Criticisms: XP can become the goal ("go for XP not learning"); a first-time topic mislabelled "review" gave no XP and discouraged the learner [W: https://www.lesswrong.com/posts/HxtYuHpa3jzrWsrdm/my-first-month-with-math-academy-an-experience-report-from-a , https://chadnauseam.com/coding/gamedev/the-game-design-of-math-academy]. Lesson: make the daily target time-based and honest.

### Linear (calm/fast gold standard)
- March 2026 refresh "A calmer interface for a product in motion": principle **"Don't compete for attention you haven't earned"**; not every element gets equal weight - task-relevant parts stay prominent, orientation/navigation recede; **softer borders and subtler separation**; goal = scan faster, stay focused [W: https://linear.app/now/behind-the-latest-design-refresh , https://linear.app/changelog/2026-03-12-ui-refresh - via search snippets; full post unread]. 2024 redesign: rebalanced hierarchy, density [W: https://linear.app/now/how-we-redesigned-the-linear-ui].
- Speed feel: optimistic updates, keyboard-first, ~100-200ms transitions [M].

### Indian edtech (BYJU'S, PW, Cuemath)
- Corpus `byjus.md`, `cuemath.md`, `pwlive.md` are marketing/scrape pages (no verified UI specs) [C]. Web search found no independent UX teardown for any of them [W: search results only gave company claims, e.g. https://www.businessinsider.in/byjus-new-gamified-app-wants-to-make-studying-maths-real-fun-for-students/articleshow/57166026.cms].
- BYJU'S Future School layers points, leaderboards, badges, tiers, referrals [W: https://loyaltyrewardco.com/?p=10724] - the busy end of the spectrum. PW's strength is live class + content density with clear course -> subject -> chapter -> lecture hierarchy [M]. Cuemath: one-to-one tutor framing, short daily practice reminders [W: Cuemath App Store listing https://apps.apple.com/app/id1469210554].
- **Lesson:** Indian edtech competes on dense, noisy, badge-heavy screens; calm is a differentiator. Keep chapter -> topic syllabus order (matches parents' mental model of the textbook).

## 2. Cross-product synthesis (what an engineer can use)

| Dimension | Consensus of the calm products | VIDYA recommendation (tokens to test) |
|---|---|---|
| Type scale | Body 16px/1.5-1.6; page title 28-32px tight tracking; muted meta 13px | body 16/24 (never below 16 for question text on 360px - iOS zoom + legibility); H1 28/34 -0.02em; meta 13/18; question prompt 20/30 |
| Spacing | 4px base; 16px gutters on mobile; 24-32px between sections | 4/8/12/16/24/32/48; 16px gutter at 360 |
| Colour | Ink + 1px border; one accent; semantic green/red only for feedback | already in DESIGN_BRIEF; add feedback tokens as *tints* (bg 8-12% alpha) not saturated fills |
| Motion | 100-200ms, ease-out; no bounce on controls; celebration only at lesson end | 120ms hover/press, 200ms sheet, 320ms max for page-level; all gated by `prefers-reduced-motion` |
| Focus | Hide chrome during a task; show progress as a thin line | hide bottom nav + floating Ask during practice; 2px progress line |
| Mobile | Bottom nav (<=5) browse; bottom action zone in task; sheet for feedback | thumb-zone action bar, 48px min height |
| Empty states | Prompt/chips, not mascots | one line + one action |
| Onboarding | Ask 2-3 things, then start a real question | grade, board, exam date; then first question in under 60s |

## 3. Ranked list: 15 most transferable patterns

Ranking = (benefit to a studying 12-year-old) x (ease on current stack) / risk.

1. **Bottom feedback sheet on Check (Duolingo; Dr Frost banner)**
   - Why: result + correct answer + Continue in one predictable place under the thumb; student never hunts for what happened. Dr Frost's frozen answer + persistent worked solution adds learning value [C: drfrost-practice-ui-screenshots.md].
   - Implement: fixed bottom panel, `translateY(100%)->0` 200ms ease-out (`cubic-bezier(.2,.8,.2,1)`); 16px padding; title 17/24 semibold; Continue button 48px high full width; background = feedback tint token, 1px top border in semantic colour; focus moves to Continue on open; `role="status"` + `aria-live="polite"`. Reduced motion: no slide, instant opacity.
   - Risk: sheet covers the working; keep the question + answer visible above (max sheet 40% height, scroll inside).

2. **Non-punitive wrong-answer feedback with reason (Duolingo voice, Explain My Answer)**
   - Why: 12-year-olds quit after shame; "Not quite - here is why" keeps momentum.
   - Implement: wrong = neutral-warm tint (not alarming red fill), icon + text (never colour alone), one-line reason, optional "Show steps" and "Try a similar one". Copy under 12 words. No shake, no buzzer. Wrong-state icon 20px.
   - Risk: too soft hides that it is wrong; always state "Not quite" plus the correct value.

3. **Thin progress line + exit X, nothing else, during a session (Duolingo, Dr Frost, Brilliant)**
   - Why: shows finish line, removes nav distraction.
   - Implement: 4px bar, track `--border`, fill `--primary`, width animates 300ms ease-out on correct; X top-left 44px hit area; hide bottom nav and Ask VIDYA FAB on practice routes (FAB reappears via an in-card "Ask" text button). Reduced motion: no width animation.
   - Risk: accidental exit loses work; confirm only if progress >0 and autosave answers.

4. **Chrome recedes; task-relevant element wins (Linear refresh)**
   - Why: calm = hierarchy; "don't compete for attention you haven't earned" [W linear.app/now/behind-the-latest-design-refresh].
   - Implement: borders at 1px with `--border` at about 60-70% of current contrast; nav items muted ink until active; one filled button per screen; remove card shadows except floating layers; audit each screen for more than one saturated element.
   - Risk: low-contrast borders fail 3:1 for input boundaries - keep input borders at >=3:1, soften only decorative dividers.

5. **Due/next-up count badge on the study entry point (RemNote)**
   - Why: single daily-habit hook without streak guilt [C].
   - Implement: small neutral pill (12px/16, tabular-nums, `--surface-2` bg, ink text), only shown when n>0; text "12 due" on wide, number-only on bottom-nav (with `aria-label`). Saturated colour not used.
   - Risk: becomes a nag; cap display at "99+" and never use red.

6. **"Next step" card as the home hero instead of a menu (Khan Missions; Math Academy queue)**
   - Why: removes choice paralysis; one tap to the right question [W Khan support article].
   - Implement: single card: topic title 20/28, meta "Ch 3 - Fractions - about 10 min", one primary button "Continue". Below: a quiet list of chapters in syllabus order. Compute "about N min" honestly from question count.
   - Risk: wrong recommendation erodes trust; show "Why this?" one-liner and a "Choose another topic" link.

7. **Syllabus-order library with live-count filter chips and mastery dots (RemNote chips; reject recency list)**
   - Why: matches NCERT/CBSE textbook order parents know; chips make filtering cheap [C: remnote-ui-screenshots.md section 8].
   - Implement: chips 32px high, 13px text, `All 24 - Not started 10 - Needs work 6 - Secure 8`, horizontally scrollable with `scroll-snap`; row = title 16/24, meta 13px, 8px mastery dot using the band tokens; row min-height 56px.
   - Risk: chips with counts can overflow at 360px; allow scroll and fade edge.

8. **Hover/focus-revealed secondary actions (Notion)**
   - Why: quiet resting state.
   - Implement: `opacity-0 group-hover:opacity-100 group-focus-within:opacity-100`, 120ms; on touch devices (`@media (hover:none)`) always visible at 60% opacity or inside an overflow menu - never hover-only on phones.
   - Risk: undiscoverable on mobile; the touch fallback is mandatory.

9. **Large, legible answer controls (lesson from AnkiDroid redesign backlash)**
   - Why: students tap fast; mis-taps and low legibility erode trust [W Anki forum thread].
   - Implement: option buttons min 52px high, 16-18px text, 12px gap, 1px border, selected = 2px primary border + check icon (not colour only); tap target full width; no tiny icons for correctness. Offer larger-text setting later.
   - Risk: taller controls push question below fold at 360x640; use `min-height: 100dvh` flex layout with scrollable content region.

10. **Answer entry as structured maths field with static prefix and docked keyboard layers (Dr Frost)**
    - Why: kills false-negative grading and OS-keyboard fumbling [C: drfrost-practice-ui-screenshots.md].
    - Implement: static `x =` outside input; keyboard layers `123 | abc | fx | symbols` as tabs; key min 44x44, 8px gap; docked bottom, sheet-style; Enter submits; field has visible label.
    - Risk: bundle weight of MathLive; lazy-load only on practice route (coordinator OK needed for dependency/budget).

11. **Question navigator dots (Dr Frost Q1..Q10) collapsed on mobile**
    - Why: shows task shape, lets students skip and return.
    - Implement: 10 segments of the progress line (each segment 2px gap) instead of numbered tabs on 360px; tap a segment to jump; states: done = ink, current = primary, unseen = border.
    - Risk: duplicates the progress bar; use segments *as* the progress bar, not both.

12. **Action chips in empty states + one-line copy (RemNote)**
    - Why: honest empty state that tells the next action; no fake data.
    - Implement: 16px muted text (max 2 lines) + 1-2 chips 36px high; icon optional 20px; no illustrations above 96px; copy via `ux-copy` role, e.g. "No attempts yet. Start with Question 1."
    - Risk: chips get ignored; keep one clear primary.

13. **Calm completion moment, not confetti (Duolingo restraint + Math Academy honesty)**
    - Why: celebration should reflect effort, not inflate it; parents are watching.
    - Implement: end-of-session summary: "8 of 10 correct - 12 min", list of skills moved up a band, single "Done" button. Optional 400ms check-mark draw (SVG stroke) once; no sound; no confetti. Time-based daily goal (minutes), not points.
    - Risk: feels flat to younger students; allow one subtle motion, nothing more.

14. **Inline plan/quota badges, never blocking upsell mid-study (RemNote badges vs Quizlet backlash)**
    - Why: Quizlet's paywalls/ads inside study flow are its main complaint [W Trustpilot, bmgator].
    - Implement: small "Free" / "Plus" text badge (12px) on the menu item; upsell only on library/home, never between questions; no ads.
    - Risk: revenue; revisit with the coordinator.

15. **Short onboarding that ends in a real question (Brilliant, Duolingo)**
    - Why: first-minute success beats a tour.
    - Implement: 3 steps max (class 6/7/8, board/exam date, daily minutes 10/20/30), each one full-screen with a single selection and a bottom Continue; then the first question within 60s; skip allowed; progress persists.
    - Risk: exam-date question can feel heavy; make it optional with "Not sure yet".

## 4. Anti-patterns to avoid (seen in the field)
- Economies layered on learning: XP chasing (Math Academy critique), leaderboards/badges (BYJU'S Future School), guilt notifications. Khan *removed* badges/levels/avatars in 2025.
- Legibility traded for looks on answer buttons (AnkiDroid late 2025).
- Paywall/ads between study steps (Quizlet).
- Hover-only controls on touch.
- Mislabelled progress ("review" for first-time topic, zero credit) - label honestly.

## 5. Gaps / follow-ups
- Could not read primary posts for Linear, Duolingo, Khan Academy support (network). Exact Linear tokens and Duolingo animation timings unverified; the timings above are my recommendations.
- No verifiable UI teardown found for Brilliant, PW, BYJU'S, Cuemath. Worth a one-hour manual walkthrough of the Play Store apps if budget allows.
- Notion figures (240px sidebar, 150ms, 720px width) are third-party and conflicting.

## 6. Source list
- Linear refresh: https://linear.app/now/behind-the-latest-design-refresh ; https://linear.app/changelog/2026-03-12-ui-refresh ; https://linear.app/now/how-we-redesigned-the-linear-ui
- Duolingo: https://blog.duolingo.com/core-tabs-redesign ; https://blog.duolingo.com/streak-milestone-design-animation/ ; https://blog.duolingo.com/explain-my-answer-now-free ; https://design.duolingo.com/writing/voice ; https://uxplanet.org/analyzing-duolingo-from-product-design-perspective-after-400-days-of-non-stop-practice-c4d4809bdb37 ; https://screensdesign.com/apps/duolingo-language-lessons/?av=4243&id=862&vt=1 ; https://open-design.ai/systems/duolingo/ (unofficial)
- Khan: https://support.khanacademy.org/hc/articles/46056261189773 ; https://blog.khanacademy.org/?p=21419 ; https://edtechinnovationhub.com/news/khan-academy-redesigns-classroom-platform-as-ai-tools-move-further-into-daily-teaching
- Anki: https://forums.ankiweb.net/t/new-study-screen-official-thread/67394/36 ; https://forums.ankiweb.net/t/new-study-screen-official-thread/67394/130
- Quizlet: https://ca.trustpilot.com/review/www.quizlet.com?page=4 ; https://bmgator.org/33901/news/changes-to-quizlet-cause-frustration-among-students/
- Math Academy: https://mathacademy.com/how-it-works ; https://www.lesswrong.com/posts/HxtYuHpa3jzrWsrdm/my-first-month-with-math-academy-an-experience-report-from-a ; https://chadnauseam.com/coding/gamedev/the-game-design-of-math-academy
- Notion (third-party): https://open-design.ai/plugins/design-system-notion/ ; https://blakecrosley.com/guides/design/notion
- Indian edtech: https://www.businessinsider.in/byjus-new-gamified-app-wants-to-make-studying-maths-real-fun-for-students/articleshow/57166026.cms ; https://loyaltyrewardco.com/?p=10724 ; https://apps.apple.com/app/id1469210554
- Corpus (primary): `planning/corpus/remnote-ui-screenshots.md`, `drfrost-practice-ui-screenshots.md`, `mathacademy-how.md`, `anki-studying.md`, `brilliant.md`
