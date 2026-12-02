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

## Operator directives (added mid-pass — these override anything above)
- **D0 Function over colour.** The priority is that every button and control does the right, obvious thing,
  with clear labels and states. Colour/visual tweaks are secondary — never spend effort recolouring something
  whose behaviour is still wrong or unclear.
- **D14 Teachers is cut.** Remove Teachers from the student sidebar, bottom nav, command palette, Home, Learn,
  Topic and any "book a teacher" CTAs. Student nav becomes four: **Home · Learn · Progress · Schedule**.
  Keep the booking code and routes in the repo (dormant, not linked) so it can return; `/app/teachers*` redirects
  to `/app/learn`. Parent "bookings" nav entry also goes. Teacher *role* pages (`/teacher/*`) stay — those are
  for teachers using the platform, not student booking.
- **D15 Learn is one streamlined place.** Structure:
  1. Header: "Learn" + class/board line. A segmented switch **Syllabus | My notes** (My notes = the notebook index;
     `/app/notebook` stays a working route and is what the "My notes" segment links to/shows).
  2. **Continue** strip: topic name, mastery marker, ONE primary "Continue" button that resumes the right mode,
     plus quiet text links Read · Practise · Review (n due). No nested cards.
  3. **Syllabus**: chapters as an accordion (current chapter open, others collapsed), each topic one row:
     mastery dot · title · meta ("3 due" / "Not started") · chevron. Whole row is the tap target (≥ 56px).
  4. Topic page: title + one primary "Practise" + tabs **Notes · Practice · Cards** (scrolling inside if needed).
     No duplicate actions between hero and tabs.
  Fewer words, fewer boxes; the student should reach a question in ≤ 2 taps from Learn.
- **D16 No fake controls.** A control either does its real job or is removed. Toasts like "inserted at the cursor",
  "not available yet", "not wired up" for an action the user asked for are bugs. Keep a disabled control only when
  it states why ("Hindi — coming soon").
- **D17 Honest persistence.** Until there is a backend, user-created data (notes, handwriting, settings, practice
  progress, theme) persists to `localStorage` under `vidya:*` keys and survives reload. Show a quiet
  "Saved on this device" status — never claim cloud sync.

## Pass 2 — the blend (operator, 1 Dec 2026)
- **D18 Home is the dashboard.** Built from `.claude/skills/study-dashboard` (operator's chosen design): hero
  "Due today", stat row, weekly minutes bars, Next up, Continue, Focus timer (swirl card), Needs attention,
  mastery gauge. This is the ONE expressive screen; study surfaces stay calm. Accent = `--primary`.
  Every number from real app state; the focus timer and finished sessions log real minutes.
- **D19 No motion/react.** Initial JS is 183/200KB. Use the skill's CSS-only port recipe. Route-level
  `React.lazy` code-splitting is allowed to reclaim budget.
- **D20 Glass folders** (`.claude/skills/glass-folder`) for collection tops only: Learn chapters (chapter →
  topics) and Cards decks (deck → cards). A persisted "Folders | List" toggle keeps the dense list.
  One folder per row on phones (width ≤ 328); low-end devices get `art="none"`.
- **D21 One loop: notes → cards → practice.** Cards made anywhere (outline `>>`/`::`/Make flashcard,
  selection in lesson notes) land in one persisted deck (`vidya:cards:v1`) that review reads; review can be
  scoped by topic (`?skill=`), note (`?doc=`) or deck (`?deck=`). Flashcards are secondary in India: no nav
  item — reached from Home "Due today", Learn's Cards tab and topic/note chips — but the flip must be premium
  (R5 §4: 420ms rotateY, perspective 1200px, backface hidden, reduced-motion 120ms fade).
- **D22 Cuts (R5 §3, minus its Home cuts which D18 overrides):** `/app/syllabus` and `/app/tutor` redirect;
  topic tabs render in-page content (no link-tabs); flashcard tool row → one "…" menu, Restart removed;
  notebook Tags facet and toolbar "Add bullet" removed; NewNoteChooser → two buttons; role preview leaves the
  palette (stays in account menu). Cloze cards deferred (needs a contracts change).

## Pass 3 — friendly competition and the in-notes tutor (operator, 1 Dec 2026)
D11 is amended by the operator: gamification is wanted, for retention. It must stay safe for 11–14 year olds
and trustworthy for parents. These rules bind it:
- **D23 Points reward effort, not ability.** "Study points" come from showing up and doing planned work:
  daily check-in (small), daily quests completed, on-time work (a planned study block or due review done on its
  day), finished practice/review sessions. Correctness alone never earns points, so a weaker student can top
  the league. A daily cap stops grinding. No points are ever taken away; no loss copy ("you lost…").
- **D24 Daily quests (3/day, + 1 optional)** are generated from the student's real state — e.g. "Review 10 due
  cards", "Practise <weakest topic>", "15 minutes of focus" — and tick themselves off from real logs. Calm
  checklist, never a timer pressure; quests reset at local midnight with a quiet "Resets in hh:mm" line.
- **D25 League = weekly, small, safe.** ~20 students of the same class, Monday–Sunday. Show the top 10 plus
  you ±2. Names are generated aliases (Adjective + Animal, e.g. "Swift Heron") with a chosen avatar from a fixed
  set — never real names, no free text, no profiles, no messaging, no reactions. Top 3 get a badge; nobody is
  demoted or shamed. A student (or parent) can hide from the league and keep earning points. Until there is a
  backend, peers are demo data and the page says "Demo league".
- **D26 Points → membership discount, non-zero-sum.** The discount comes from the student's OWN monthly points,
  not their rank: tiers 500 → 5%, 1000 → 10%, 1500 → 15% (cap). Shown to the parent on the plan page as
  "applied at next renewal". Levels exist (every 250 points) as a quiet label, not a game screen.
- **D27 Visual language.** VIDYA's tokens and the study-dashboard skill — NOT the neon RPG look of the reference
  screenshot. One accent; mastery colours stay semantic; numbers count up; a quest ticking off gets a short
  check-draw + points count-up, no confetti, no sound.
- **D28 Tutor lives beside the notes.** Ask VIDYA answers where the student is: select text in a note or lesson →
  "Ask" (next to "Make card"); a block's "Explain" action; the drawer opens with that context quoted. Desktop ≥1280:
  a docked, non-modal panel so the note stays readable beside it; phone: bottom sheet. Suggested follow-ups are
  context-aware ("Explain step 2", "Give me a similar question", "Make a card from this"). Answers render KaTeX,
  stream in, and cite the note/lesson they used. With no backend, a local grounded engine answers from the app's
  own notes/lessons/worked solutions and says so; the service sits behind one provider-agnostic interface.

## Pass 4 — real content, real tutor, practice like Dr Frost (operator, 2 Dec 2026)
- **D29 Secrets.** Keys live only in `apps/web/.env.local` (git-ignored) and in Vercel's env settings. Never in
  client code, the bundle, logs, commits or screenshots. The browser calls `/api/tutor` (a Vercel function);
  only the function reads `COHERE_API_KEY` / `OPENROUTER_API_KEY`. Stitch is a design-time tool only
  (`design/polish/tools/stitch.mjs`).
- **D30 Tutor = model + grounding.** The function receives the student's question plus the passages the local
  retriever found (notes/lessons/worked steps) and answers ONLY from them for a Class 6–8 student, citing them;
  no grounding → says so. Cohere primary, OpenRouter fallback (its key is currently expired), local engine if
  both fail. No personal data in the request (no names). Assessment mode still refuses.
- **D31 Content = the Class 6 knowledge base** (`content/class6/KNOWLEDGE_BASE.md`, NCERT Ganita Prakash 2024,
  10 chapters). It is the only source: no invented facts. Each chapter: concise lesson notes, worked examples,
  practice questions with hints + worked solutions, flashcards. Remove placeholder/fixture content it replaces.
- **D32 Visuals teach, never decorate.** Number lines, bar graphs, pictographs as charts, fraction bars, area
  grids, angle diagrams, tables, symmetry grids. No illustrations, mascots, animals, vehicles, scenery.
- **D33 Practice = Dr Frost** (`planning/corpus/drfrost-practice-ui-screenshots.md`): question navigator, one
  question at a time, structured answer input, visual in the question, hint → worked solution, clear
  correct/incorrect state, interactive graph answers (place a point on a number line, read a bar chart).
- **D34 Focus timer leaves Home** → a top-bar button; when running, a clearly visible ticking timer (ring/pill)
  in the header, pause/stop, presets; minutes still logged. Home keeps only cards that lead somewhere useful.
- **D35 Folders:** hover/approach shows the most RECENTLY opened files first (quick access); clicking the folder
  opens a conventional tree (chapter → topics → lessons/notes) instead of only fanning.
- **D36 Flashcards:** a true card flip — question face, tap "Show answer"/the card, it rotates to the answer face.
  Clean, premium, glass-consistent; reduced-motion fallback.

## Pass 5 — motion that explains (operator, 2 Dec 2026)
- **D37 Motion system.** Spec = the "Motion system" board in the Claude Design canvas
  (https://claude.ai/artifact/EjgQBy6iUHSDDoLXkcxse8) — nine motions. Every animation explains a change (where
  something came from, what just happened, work in progress). Transform/opacity only; tokens `--ease`
  cubic-bezier(.2,.8,.2,1) and 120/200/300/450ms; one ambient motion (focus ring). Reduced motion → instant or a
  fade. No motion/react, no new deps; route transitions via the native View Transitions API
  (`document.startViewTransition`) with a CSS fallback. Startup JS stays ≤ 200KB (real measure).

## Out of scope this pass
Content quality (next pass), new dependencies (MathLive etc.), offline packs, backend, monetisation changes.
