# Build packets — wave 1

Read order for every build agent: `TEAM_BRIEF.md` → `SYNTHESIS.md` → your packet below → the files you own.
Several agents edit concurrently. **Edit only files/selectors you own.** If an Edit fails because the file
changed, re-read and retry — another agent edited a different region.

## Shared file rule: `apps/web/src/styles.css`
- The `@theme`, `:root`, `[data-theme="dark"]` token blocks and the base element rules (top ~80 lines):
  **P1 only.** Others consume tokens; if you need a new token, use the nearest existing one and note it.
- Every other rule block belongs to the packet that owns the component using that selector:
  P2: `.app-shell`, `.topbar*`, `.role-switcher*`, `.sidebar*`, `.main-content`, `.bottom-nav*`, `.mobile-menu*`,
  `.ai-fab*`, `.ai-drawer*`, `.ask-vidya-trigger`, `.avatar`, `.signal-dot`.
  P3: `.practice-*`, `.question-*`, `.skill-row*`, `.math-*`, `.answer-actions`, `.neutral-feedback`,
  `.feedback-strip*`, `.hint-*`, `.worked-solution*`, `.solution-step*`, `.teacher-comment*`, `.retry-panel`,
  `.resolution`, `.review*` (flashcards).
  P4/P5 (wave 2): whatever selectors their components use.
- Prefer Tailwind utilities in TSX for new UI; edit existing CSS rules where the component already uses them.

## Focus-mode contract (P2 ↔ P3)
- P2: Shell adds class `is-focus` to the `.app-shell` root when `location.pathname` starts with
  `/app/practice`, `/app/flashcards`, `/app/assessment` or `/app/diagnostic`. CSS under `.app-shell.is-focus`
  hides `.topbar`, `.sidebar`, `.bottom-nav`, `.ai-fab` and sets `.main-content` padding to 0 at all widths.
  The AI drawer must still open (via `window.dispatchEvent(new Event("vidya:open-ai"))` which Shell already
  listens for) so P3's in-card "Ask about this question" keeps working.
- P3: practice/flashcards pages stop relying on the old shell offsets (negative margins, `top: 70px`) and render
  their own session bar at top 0 per SYNTHESIS D6. Remove the old `body:has(.practice-page)` hacks you own.

---
## P1 — Design system (tokens + shared kit) · Sonnet · skills: `anthropic-skills:ui-ux-pro-max`, `design:design-system`
Owns: `apps/web/src/styles.css` token/base blocks (see rule), `packages/ui/src/index.tsx`.
Do: D1 (fix `--muted`, `--faint`, any text tokens failing 4.5:1, both themes — compute ratios and list them in
your report), D2 motion tokens (add CSS vars and use them in kit components), D3 kit components: Button/IconButton
min sizes on touch, `revealOnHover` gets the `@media (hover:none)` fallback, focus-visible ring consistent.
Check: the `.rounded-[6px]` pill/badge component in the kit (axe flags it most) — fix its contrast. Normalise kit
type sizes to D13. Do not restyle pages. Also define `--warning`, `--warning-soft`, `--success`, `--success-soft`
if referenced but undefined (grep `var(--` in styles.css and TSX for undefined vars; report them).
Verify: typecheck + unit tests; run `node design/polish/tools/shoot.cjs design/polish/qa/p1 /app/home /app/learn`
and confirm axe color-contrast count dropped (compare with `design/polish/qa/baseline/report.json`).

## P2 — App chrome (Shell, header, nav, Ask VIDYA) · Sonnet · skills: `anthropic-skills:ui-ux-pro-max`
Owns: `apps/web/src/app/Shell.tsx`, `apps/web/src/app/SubjectSwitcher.tsx`,
`apps/web/src/features/student/AiCoachDrawer.tsx`, and the P2 selectors in styles.css.
Do: D4 mobile header (no overflow at 360 — currently the Ask VIDYA button and role switcher spill off-screen),
D5 FAB (48px circle on mobile above bottom nav with `env(safe-area-inset-bottom)`, compact pill on desktop;
remove the desktop header Ask button; main content gets bottom padding so the FAB never covers the last row),
D6 focus-mode contract above. Sidebar: active state should be quiet (ink text + soft neutral bg, not green fill)
per near-monochrome; keep primary for the single primary action only. Remove the "Mock workspace · all systems
safe" footer from student view (noise) unless a test depends on it — check `apps/web/e2e`.
Keep e2e-visible names working: the button named "Ask VIDYA" used in `e2e/personas.spec.ts` (the in-practice
one is P3's), "Switch to dark theme".
Verify: typecheck + tests; shoot `/app/home /app/learn /app/practice /parent/overview` at 360 and 1280; overflow 0.

## P3 — Study session (practice, flashcards, maths keypad) · Sonnet · skills: `anthropic-skills:ui-ux-pro-max`
Owns: `apps/web/src/features/practice/PracticePage.tsx`, `apps/web/src/features/practice/reducer.ts` (only if
needed; keep `reducer.test.ts` green), `apps/web/src/features/flashcards/FlashcardReview.tsx`,
`packages/math-input/src/index.tsx`, and the P3 selectors in styles.css.
Do: D6 session bar (X exit top-left 44px; segmented 4px progress line replacing the numbered question tabs —
current question 1 renders as a solid black square with no number, that is a bug); D7 feedback bottom sheet;
D8 keypad layout and Check never covered; in-card "Ask about this question" (keep accessible name containing
"Ask VIDYA" so `e2e/personas.spec.ts` still finds `getByRole("button", { name: "Ask VIDYA" }).last()` — read the
spec and keep it passing); D11 no upsell mid-session. Flashcards: same session bar; rating buttons ≥ 48px, a
calm reveal, keyboard 1–4 shortcuts if not already there.
Verify: typecheck + `corepack pnpm --filter @vidya/web test`; shoot `/app/practice /app/flashcards` at 360/1280
light+dark AND drive one wrong and one correct answer in a Playwright script, screenshot the feedback sheet.
Fixture answers: first question `x = 9y+5`.

---
# Wave 2 (launched while wave 1 runs — same rules; P1/P2/P3 own the files listed above)
All wave-2 agents: the per-route findings you must fix are in `research/R3_app_audit.md` under the route headings
named in your packet; fix every P0/P1 there, and P2s where cheap. Cross-cutting X1 (button text colour) and the
`--muted` contrast are being fixed by P1 — don't work around them in your files. X2 dev copy ("Everything shown
here comes from the typed fixture repository") must go wherever it appears in your files.
Use the native Claude design skills: load `design:design-critique` to critique your own before/after screenshots
before reporting, and `design:ux-copy` for any copy you write.

## P4 — Learn, Topic, Home · Sonnet
Owns: `features/home/HomeDashboard.tsx`, `features/learn/LearnHub.tsx`, `features/student/StudentPages.tsx`,
`packages/fixtures/src/index.ts` (data consistency only — X16), their selectors in styles.css.
R3 routes: /app/home, /app/learn, /app/topic, /app/teachers (teacher list cards, not the booking page).
Key: D5 (topic: remove hero Ask button, "Ask AI" tab, "Stuck on one step?" card), D9 compact Read/Practice/Review
row, D10 compact empty exam state, D12 topic tabs scroll inside themselves, band colour as a small marker not a
red bar/pill at the top of Learn, one primary per teacher list (others secondary, same verb), topic hero compact
on 360 (no 112px ring stacked under three buttons). Fixture fixes: Learn % and Topic % must come from the same
value; Home exam widget and Calendar must agree. Keep e2e headings in `apps/web/e2e/personas.spec.ts` unchanged.

## P5 — Progress, Settings (SurfacePage) and Knowledge graph · Sonnet
Owns: `features/SurfacePage.tsx`, `features/student/GraphPage.tsx`, `features/graph/*`, their selectors.
R3 routes: /app/progress, /app/settings, /app/graph, and the SurfacePage parts of /parent/overview and
/author/library (check router.tsx for which routes render SurfacePage — keep e2e headings).
Key: Settings P0 — make Appearance (System/Light/Dark wired to the app store `setTheme`; System follows
`prefers-color-scheme`), Grade (store `gradeLevel` if a setter exists, else local state + toast), Language
(English only enabled, Hindi "coming soon" disabled with reason), Notifications (toggle, local) real labelled
controls that apply immediately; remove the dead "Save changes" or make it real. X3: drop meaningless check icons
and the generic "Overview" three-dot card. Progress: consistent units, bars fluid. Graph: touch-correct copy, graph
first on mobile, advanced controls behind a "Graph settings" disclosure, labels not clipped.

## P6 — Calendar and Notebook index · Haiku
Owns: `features/calendar/CalendarPage.tsx`, `features/notebook/NotebookIndex.tsx`,
`features/notebook/FolderPage.tsx`, `features/materials/MaterialPage.tsx`, their selectors in styles.css.
R3 routes: /app/calendar, /app/notebook. Key: align weekday headers with day columns and put event dots under
the number; facet chips and toolbar scroll inside themselves with an edge fade; row subtitles truncate with
ellipsis (`min-w-0` on flex children); no overflow at 360; touch targets ≥ 44px.

## P7 — Sign-in, Onboarding, Parent/Teacher/Author pages · Sonnet
Owns: `features/auth/SignInPage.tsx`, `features/role/RolePages.tsx`, `features/booking/TeacherBookingPage.tsx`,
their selectors. R3 routes: /signin, /onboarding, /parent/overview, /teacher/dashboard, /author/library,
/app/teachers booking page.
Key: onboarding progress bar uses primary/ink not red; signin contrast items; teacher "New assignment" fits on one
line; assignments table becomes a stacked list at < 640px; remove dead whitespace; parent page calm, no fear copy.

---
# Wave 3 — function (from `research/R4_enhancements.md`; D0, D16, D17 rule)
All wave-1/2 agents are finished; wave-3 ownership below replaces theirs for these files. Read the R4 findings
for your screens before starting. Drive the real flows in Playwright and prove each fix works (click, reload,
check it persisted). Keep `corepack pnpm typecheck`, unit tests, and `apps/web/e2e/personas.spec.ts` expectations
intact (read the spec; it is the coordinator's file).

## W1 — Notebook editor · Sonnet
Owns: `features/notebook/NotebookPage.tsx`, `Outliner.tsx`, `EditorToolbar.tsx`, `NewNoteChooser.tsx`,
`notebook/data.ts`, `FolderPage.tsx`, `NotebookIndex.tsx`, `features/role/TiptapEditor.tsx`, their selectors.
Do: Create > note makes a real new blank doc with its own id and title that `/app/notebook/:docId` loads; edits
persist (D17) and new docs appear in the index/tree; toolbar items actually insert or are removed; page-menu items
work or are removed (D16); delete a row, Backspace on empty row merges/deletes, Ctrl/Cmd+Z undo for the outline;
no overflow at 360, question text readable, file tree reachable on phone (drawer/sheet). "Upload PDF": remove the
button (D16) unless trivially real.

## W2 — Handwriting + Calendar leftovers · Haiku
Owns: `features/notebook/HandwritingCanvas.tsx`, `features/notebook/HandwrittenPage.tsx`,
`features/calendar/CalendarPage.tsx`.
Do: fix the second-stroke crash (`drawing.current` read after being nulled inside the setStrokes updater — capture
it in a local before the updater); autosave title + strokes per page (D17) and reload them; "Clear page" gets an
Undo (toast action or button) ; "Save card" must not claim success on an empty card. Calendar: compact the tall
"No events yet" panel to one line + one action (D10).

## W3 — Practice correctness, assessment, diagnostic, resume · Sonnet
Owns: `features/practice/*` (incl. reducer + test), `features/SurfacePage.tsx`, `features/learn/LearnHub.tsx`,
`apps/web/src/lib/store.ts`, `packages/fixtures/src/index.ts`.
Do: (a) the feedback sheet's one-line reason must come from the question (its first worked-step reason or hint),
not the generic "check the operation you need to undo" text — and don't say "Not quite" then "Not yet". (b) Exit X:
if the session has progress, confirm ("Leave practice? Your progress is saved") and persist progress (D17) so
re-entering resumes at the same question. (c) `/app/practice?skill=<skillId>` filters to that skill's questions
(fall back to all with a one-line note if none); LearnHub Continue/Practise pass the skill. Contract for W4: topic
page links use the same `?skill=` param. (d) PracticeComplete shows the real session result, not fixed numbers.
(e) Assessment and Diagnostic (SurfacePage) "Start"/"Begin" launch real sessions: `/app/practice?mode=assessment`
(no hints, results at end) and `?mode=diagnostic`; "Practise weak skills" → practice filtered to the weakest skill;
review rows link to their topic. Remove any remaining "not available yet" toasts in your files.

## W4 — Shell, router, Ask drawer, search, Tutor/Notes pages · Sonnet
Owns: `app/Shell.tsx`, `router.tsx`, `features/student/AiCoachDrawer.tsx`, `features/student/StudentPages.tsx`,
`features/student/GraphPage.tsx`, P2 selectors in styles.css; you may add a new `features/system/NotFound.tsx`.
Do: theme persists across reload incl. "System" (read before write; P5's Settings stores `vidya:theme-mode` =
system|light|dark — honour it and follow `prefers-color-scheme` when system); unify the 760px CSS / 768px `md`
breakpoint gap so 761–767px has a menu; command palette searches topics (all grades from fixtures), notebook docs
(read via notebook/data.ts exports, don't edit it) and pages; root `errorElement` with a calm recover screen; real
Not Found page instead of silent redirect for unknown URLs (keep `/app/teachers*` redirects); bad topic id → not
found state, not Simple Equations; topic page Practise link uses `?skill=<skillId>` (W3 contract). Ask drawer:
focus the input on open, keep the conversation for the session when closed/reopened, context label from the
current route/topic instead of hard-coded "Lines and angles", hide the FAB on `/app/tutor`. NotesPage: Export PDF
uses `window.print()` with a print stylesheet scoped to the note, or is removed; Bookmark persists (D17).
Graph on phone: search/legend collapse so the graph starts within the first screen.

---
# Wave 4 — the blend (D18–D22). Read SYNTHESIS "Pass 2" and `research/R5_blend.md` first.
Earlier ownership is void; this wave's ownership below is the only one. Shared contracts:
- **Deck API (C1 creates FIRST, within your first few steps):** `apps/web/src/features/flashcards/deck.ts`
  exporting `useDeck()` (zustand, persisted `vidya:cards:v1`), `listDecks(): {id, label, kind:"topic"|"note"|"sample",
  skillId?, docId?, cardCount, dueCount, preview: string[]}[]`, `dueCount(filter?: {skillId?, docId?, deckId?})`,
  and `reviewHref(filter)`. Others import it read-only. Until it exists, code against these names.
- **Study log (H1 creates FIRST):** `apps/web/src/lib/studyLog.ts` exporting `logStudy(minutes: number, kind:
  "practice"|"cards"|"focus")`, `useStudyLog()` → minutes per ISO day for the last 7 days, persisted
  `vidya:study-log:v1`. C1 calls `logStudy(..., "cards")` when a review session ends; H1 adds the one call in
  practice completion.
- Keep `apps/web/e2e/personas.spec.ts` passing (read it; coordinator owns it). Typecheck + unit tests green.
  No new dependencies. Prove behaviour in Playwright (reload persistence included), screenshots under
  `design/polish/qa/<packet>/`, look at them before reporting.

## H1 — Home dashboard · Sonnet · skill: `.claude/skills/study-dashboard` (read SKILL.md + dashboard-kit.tsx)
Owns: `features/home/*`, new `lib/studyLog.ts`, the one logging call in `features/practice/PracticePage.tsx`.
Build D18 with the CSS-only port (no motion/react). Map the skill's slots exactly as its table says. Focus timer:
start/pause/stop, survives reload while running (persist start time), stop logs minutes and the bar animates up.
Weekly bars = real minutes vs daily goal (store's daily goal; future days hatched). Data from fixtures/stores the
rest of the app uses (exam from the same source Calendar uses; due from deck API `dueCount()`; mastery from the
progress fixture). Keep the heading text pattern "Good morning/afternoon/evening, Aarav." (e2e). 360/768/1280,
light+dark, axe clean.

## C1 — Cards engine + review experience · Sonnet
Owns: `features/flashcards/*` (incl. new `deck.ts`, `useSwipe.ts`), `.review*`/`.flip*` selectors in styles.css.
Do R5 build items #1 (persisted deck wired to notebook cards — read `features/notebook/notebookStore.ts` and
`outlineOps.ts`, don't edit them; sample cards only when the user has none, labelled "Sample cards"), the review
half of #2 (`?skill=` `?doc=` `?deck=` scoping + honest "Nothing due for …" state), #3 flip + transitions per R5 §4,
#4 undo + guarded swipe, and the flashcard part of #8 (tool row → "…" menu, Restart removed). Call
`logStudy(minutes, "cards")` at session end. Add unit tests for deck.ts.

## G1 — Learn, glass folders, Cards page, Topic, routing · Sonnet · skill: `.claude/skills/glass-folder`
Owns: new `apps/web/src/components/GlassFolder.tsx` (copy the skill file verbatim), `features/learn/*`
(LearnHub, LearnTabs, new Cards page), `features/student/StudentPages.tsx` **except the NotesPage function
(N1 edits that one; if an Edit fails because the file changed, re-read and retry)**, `router.tsx`, `app/Shell.tsx`.
Do: D20 — Learn chapters as glass folders (files = topics, onFileSelect → topic; "…" menu: Open chapter,
Practise chapter) with a persisted Folders | List toggle (List = current accordion); LearnTabs gains "Cards"
→ new `/app/cards` page: decks from `listDecks()` as glass folders (files = card previews; menu: Review now,
Browse) + an honest empty state. Topic page per R5 §3: Notes tab renders the topic note inline, Cards tab shows
"n due · Review" in-page (→ `reviewHref({skillId})`), drop the link-only Practice tab. Router: `/app/cards`,
`/app/syllabus` → `/app/learn`, `/app/tutor` → `/app/learn` and open the Ask drawer (dispatch `vidya:open-ai`).
Shell: role preview out of the palette, single sidebar-collapse control. D19: add `React.lazy` + Suspense
(quiet skeleton) for heavy routes (notebook, flashcards, calendar, graph, materials, role pages) and report the
before/after initial JS from `corepack pnpm --filter @vidya/web build`.

## N1 — Notes blend (Notion × RemNote) · Sonnet
Owns: `features/notebook/*`, `features/materials/MaterialPage.tsx`, the `NotesPage` function inside
`features/student/StudentPages.tsx` (only that function), new `features/notebook/SlashMenu.tsx`,
new `features/notebook/MakeCardSheet.tsx`.
Do R5 #5 slash menu (only items that really work), the note half of #2 (header chip "N cards · M due" →
`reviewHref({docId})`, hidden at 0), #7 card-from-selection in lesson notes/materials (cards land in the
notebook store so C1's deck picks them up), and the notebook part of #8/D22 (remove Tags facet and toolbar
"Add bullet", NewNoteChooser → two buttons: Notes / Handwritten). Typing `>>` or `::` in an outline row makes it a
card (front before, back after) if not already supported — check outlineOps first.

---
# Wave 5 — league/points and tutor (runs alongside wave 4; D23–D28). DO NOT touch any wave-4 file.
Wave-4 agents currently own: features/home/*, lib/studyLog.ts, features/flashcards/*, features/learn/*,
components/GlassFolder.tsx, features/student/StudentPages.tsx, router.tsx, app/Shell.tsx, features/notebook/*,
features/materials/*, features/practice/PracticePage.tsx. Read them freely; edit none. The coordinator wires
routes/entry points into those files after wave 4 lands. Build self-contained modules with a clear exported API.

## L1 — Points, quests, league, rewards · Sonnet · skill: `.claude/skills/study-dashboard`
Owns: new `apps/web/src/lib/points.ts` (+ `points.test.ts`), new `apps/web/src/features/league/*`.
Exports for wiring: `usePoints()` (today, week, month totals, level, daily cap state), `recordCheckIn()`,
`useDailyQuests()`, `LeaguePage` (route component), `QuestsCard` and `RewardsCard` (embeddable widgets),
`leagueAlias` settings (alias + avatar + hidden flag, persisted). Points are DERIVED from persisted logs
(`vidya:study-log:v1` from lib/studyLog.ts once it exists, `vidya:cards:v1`, `vidya:practice-*`, calendar
events, check-ins) plus a small persisted award ledger keyed by date+quest id so nothing double-counts.
Demo league peers: deterministic fixture (seeded), labelled "Demo league". Follow D23–D27 exactly.
Design the screens to match VIDYA (light + dark, 360/768/1280, axe clean, reduced motion). You cannot add a
route (router.tsx is wave-4's). Verify with vitest + Testing Library render tests now; the coordinator adds
`/app/league` after wave 4 and then you (or the verifier) screenshot it. Unit-test the points rules (caps, no double count, tiers, week reset, effort-not-correctness).

## A1 — Tutor beside the notes · Sonnet
Owns: `features/student/AiCoachDrawer.tsx`, `features/student/coachThread.ts`, new `features/ai/*`
(e.g. `askVidya.ts` context API, `groundedTutor.ts` local engine, `TutorService` interface), `lib/services.ts`
(tutor part only).
Do D28: `askVidya({ source: "note"|"lesson"|"question"|"topic", title, text, docId?, skillId?, questionId? })`
sets the pending context and opens the drawer (dispatch the existing `vidya:open-ai` event — Shell already
listens; don't edit Shell). Drawer: quotes the context, context-aware suggested follow-ups, streaming render,
KaTeX, citations linking to the source, keeps thread (existing sessionStorage), docked non-modal panel at ≥1280
(no scrim; content stays interactive; Esc/close returns focus), bottom sheet on phones. Local grounded engine:
retrieve from notebook docs (read `features/notebook/data.ts`/`notebookStore.ts` read-only), lesson materials
data, fixture worked solutions and topic descriptions; answer with the best-matching passage + steps, cite it,
and say plainly when nothing matches ("I couldn't find this in your notes yet"). Provider-agnostic
`TutorService` so a real model can replace it. Unit-test retrieval ranking.
The coordinator will add "Ask" buttons in notes/lessons/practice that call `askVidya` after wave 4.

---
# Wave 6 — integration + fixes (one agent; every earlier agent has finished, so ownership is whole-repo)
## I1 — Wire league/quests/rewards/tutor in, fix QA findings · Sonnet
Wiring (APIs: `features/league/index.ts`, `lib/points.ts`, `features/ai/askVidya.ts`, `features/flashcards/deck.ts`):
1. Route `/app/league` → `LeaguePage` (lazy, like other heavy routes). Entry points: a "League" link on the
   Progress page header, a "League" item in the command palette. No new nav item (nav stays four).
2. Home: add `QuestsCard` (pass `dueCards` from the deck's `useDueCount()` and `weakestTopic` from the same source
   Home's "Needs attention" uses) as a dashboard card; keep the study-dashboard layout coherent at 360/768/1280
   (a grid area of its own, e.g. replacing nothing — the stats row stays four).
3. `RewardsCard` on the plan/upgrade surfaces (`/app/upgrade`, `/parent/plan`) with the "applied at next renewal"
   wording from D26.
4. `recordCheckIn()` once per day when a student opens any `/app/*` page (Shell effect).
5. `awardOnTime(key)` when a flashcard session clears every card that was due today
   (key `review:<YYYY-MM-DD>`), and when a practice session finishes on a day with a study block in Calendar
   (key `block:<event id>`), if Calendar events are readable; otherwise only the review case — say which.
6. Ask entry points calling `askVidya` with real context: practice question card ("Ask VIDYA about this question"
   → source "question", questionId, skillId, prompt prefilled; keep its accessible name containing "Ask VIDYA" for
   e2e), topic page Notes tab ("Ask about this topic"), flashcard "…" menu Ask (card front/back as text).
Fixes found in coordinator QA:
7. Tutor docks beside content only at ≥1440px; 1280–1439 uses the overlay. At 1280 the docked panel squeezed the
   note editor.
8. Outliner rows (auto-growing textareas) clip text when their width changes after mount (seen when the tutor
   docked) — re-measure height on width change (ResizeObserver), not only on input.
9. Glass folder open fan clips at the left edge on a 360px phone — give the folder enough horizontal room
   (center it with side padding ≥ the fan spread) without causing page overflow.
10. Update `design/polish/PROGRESS.md` "In flight"/"Done" for what you wired (short).
Prove each in Playwright (design/polish/qa/i1/), reload persistence included; `corepack pnpm check` green
(typecheck, tests, build + budget — report initial JS); run the e2e suite with a scratch config whose
`launchOptions.executablePath` is `/opt/pw-browsers/chromium` (see PROGRESS.md) and keep 24/24 (+ add one e2e for
`/app/league` rendering and one for a flashcard flip+rate). Don't commit.

---
# Wave 7 — content, tutor, Dr Frost practice, focus timer, folders, flashcards (D29–D36)
Read `PROGRESS.md` first (gates, e2e scratch config, dev server). Keys: NEVER print/commit/log them (D29).
Shared content contract (CT1 creates `packages/contracts/src/content.ts` FIRST and exports it from the package
index; everyone else codes against exactly this):
```ts
export type Visual =
  | { kind: "number_line"; min: number; max: number; step: number; marks?: { at: number; label?: string }[]; highlight?: [number, number] }
  | { kind: "bar_chart"; title: string; categories: string[]; values: number[]; yLabel?: string; scaleNote?: string }
  | { kind: "fraction_bar"; parts: number; shaded: number; label?: string }
  | { kind: "area_grid"; cols: number; rows: number; cells: [number, number][]; unit?: string }
  | { kind: "angle"; degrees: number; label?: string }
  | { kind: "symmetry_grid"; cols: number; rows: number; cells: [number, number][]; axis: "vertical" | "horizontal" | "diagonal" }
  | { kind: "table"; headers: string[]; rows: string[][] };
export interface LessonSection { heading: string; body: string /* markdown, $inline latex$ */; visual?: Visual;
  example?: { problem: string; steps: string[]; answer: string }; keyPoints?: string[] }
export interface ContentTopic { id: string /* "c6-ch3-t1" */; title: string; sections: LessonSection[];
  questions: ContentQuestion[]; cards: { front: string; back: string }[] }
export interface ContentChapter { id: string /* "c6-ch3" */; number: number; title: string; topics: ContentTopic[] }
export type ContentQuestion = { id: string; topicId: string; prompt: string; promptLatex?: string; visual?: Visual;
  hints: [string, string]; workedSolution: { reason: string; latex?: string }[]; difficulty: 1 | 2 | 3 } & (
  | { type: "numeric"; answer: string /* exact value or simplest fraction "3/4" */ }
  | { type: "expression"; answer: string }
  | { type: "multiple_choice"; options: string[]; correctIndex: number }
  | { type: "number_line_point"; line: Extract<Visual, { kind: "number_line" }>; answer: number; tolerance: number });
```

## CT1 — Content: types + chapters 1–5 + wiring · Sonnet
Owns `packages/contracts/src/content.ts` (+ index export), `packages/content-class6/` (new workspace package or
`packages/fixtures/src/class6/` — pick the simpler; data files ch1–ch5 + `index.ts` exporting `CLASS6`), and the
wiring of `CLASS6` into fixtures so Class 6 curriculum, topic pages, notes, practice and flashcards use it
(replace the generic grade-6 fixture topics; keep other grades working). Per chapter: 2–4 topics; per topic
3–6 concise lesson sections with a teaching visual where it helps, 6–10 questions (mix of types, difficulty
1–3), 4–8 cards. Source = `content/class6/KNOWLEDGE_BASE.md` only (its "guidance for note production" section
binds). Unit test: every question's answer is consistent with its worked solution's last step; ids unique.
## CT2 — Content: chapters 6–10 · Sonnet
Same rules as CT1 for ch6–ch10 in the same folder (`ch6.ts`…`ch10.ts`), codes against the contract; CT1 does the
wiring and imports them. Don't edit CT1's files.
## ST1 — Stitch lesson + question designs · Sonnet
Owns `design/polish/stitch/` and `apps/web/public/materials/class6/`, `features/materials/data.ts` (register
lessons). Using `node design/polish/tools/stitch.mjs`: create project "VIDYA Class 6", a design system from
VIDYA's tokens (styles.css; calm, near-monochrome, one teal accent, Inter / Plus Jakarta Sans), audience brief
(CBSE Class 6, age 11–12, Indian context, phones at night, focus on learning — D32: charts/diagrams only, no
illustrations). Generate (1) a practice-question screen set in the Dr Frost style (number line, bar chart,
fraction bar, multiple choice, worked solution) → save HTML + screenshot to `design/polish/stitch/` as the visual
reference for PR1; (2) one lesson page per chapter (10) from the knowledge base → `public/materials/class6/chN.html`,
self-contained, light/dark aware, registered as materials for Class 6. Read existing `public/materials/` Class 5
pages to match how they are embedded. Check every page: no decorative imagery, maths correct vs the knowledge base.
## AI1 — Live tutor · Sonnet
Owns `apps/web/api/` (Vercel function `tutor.ts`), a Vite dev middleware that serves the same handler locally
(`vite.config.ts`), `features/ai/*` (remote `TutorProvider` used by default, local engine as fallback),
`lib/services.ts`, root `README.md` "Environment variables" section. D30 exactly. Cohere v2 chat (`command-r-plus`
class model, configurable `COHERE_MODEL`), OpenRouter fallback (`OPENROUTER_MODEL`), timeouts, 8KB input cap,
simple per-IP rate limit, child-safe system prompt, citations returned as passage ids. Prove a real grounded answer
locally (keys in `apps/web/.env.local`; hosts are allowed) and the fallback path; never log keys.
## PR1 — Dr Frost practice + visuals · Sonnet
Owns `features/practice/*`, new `features/visuals/*` (SVG renderers for every `Visual` kind — reused by lessons,
questions, cards), `packages/math-input/*`. D33. Render all `ContentQuestion` types incl. draggable/keyboard
`number_line_point` and multiple choice; visuals accessible (role="img" + text alternative, keyboard). Keep focus
mode, feedback sheet, resume, ?skill filter, assessment/diagnostic. Use ST1's `design/polish/stitch/` question
designs as visual reference when they appear (re-check before finishing). Update e2e only for real UI changes.
## FC1 — Flashcards flip · Sonnet
Owns `features/flashcards/FlashcardReview.tsx`, `.flip*`/`.rate-*` CSS. D36: rebuild the card as two real faces
(front question / back answer) rotating 180° in 3D on "Show answer" or tap; clean typography, KaTeX, glass-consistent
surface, subtle depth; ratings appear after flip. Keep deck/undo/swipe/scope logic. Render `Visual` via PR1's
`features/visuals` if present (re-check). Mid-flip + both faces screenshots at 360/1280 light/dark.
## UX1 — Focus timer in the top bar + Home trim · Sonnet
Owns `app/Shell.tsx` (header only), new `features/focus/*` (move logic from `features/home/focusTimer.ts`),
`features/home/*`. D34: research popular focus-timer UIs (Forest, Flow, Session, Apple Focus, Pomodoro apps) —
then a header button that opens a small popover (presets 15/25/45, start); when running, a visible ticking ring +
mm:ss pill in the header on every page, pause/stop/extend, gentle end state, logs minutes, survives reload.
Remove the timer card from Home; audit every Home control (D0): each must lead somewhere useful or go.
## UX2 — Folders: recents on hover, tree on click · Sonnet
Owns `features/learn/*`, `components/GlassFolder.tsx`, new `lib/recents.ts` (record opened topic/lesson/note/deck;
add one `recordRecent` call in `features/notebook/NotebookPage.tsx` and `features/materials/MaterialPage.tsx`).
D35: hover/focus fans the 4 most recent files of that folder (fallback: first items); click opens a tree view
(side sheet on desktop, full sheet on phone) chapter → topics → lessons/notes/decks, keyboard navigable (ARIA
tree), search filter. Research file-tree UIs (Notion, VS Code, Linear) first.
All: no new deps, no motion/react; `corepack pnpm check` green; don't commit; report ≤250 words.

## I2 — Wave-7 integration · Sonnet (ST1 still owns MaterialPage.tsx + public/materials/class6/ — don't touch)
1. Practice loader maps Class 6 content through `fromContent()` (features/practice/content.ts) so visual,
   multiple choice, number-line point and options reach the player for every Class 6 question.
2. TopicPage reads `getNote(skillId)`; stop appending all Class 6 blocks to `getNote("note-lines")`.
3. Replace the old sample course note in `features/notebook/notebookStore.ts` (the "Equivalent fractions"
   outline whose card splits a sentence mid-way) with a Class 6 Fractions note built from CLASS6 content; every
   card must be a full question → full answer.
4. Demo student defaults to Class 6 (CBSE) so Home/Learn/Practice/Cards show the new content first. Retire the
   3 legacy practice questions if nothing else needs them; update e2e to Class 6 equivalents where a test
   depended on them (real UI/content change, keep tests meaningful).
5. Visuals: shaded cells in fraction_bar / area_grid / symmetry_grid must be clearly visible — non-text contrast
   ≥ 3:1 against the empty cells, both themes.
6. Remove PR1's demo harness from the app (apps/web/pr1-demo.html, apps/web/src/pr1-demo.tsx) — nothing demo
   ships in the build.
7. QuestsCard: drop the redundant manual "Check in" button (Shell checks in daily).
8. Gates: `corepack pnpm check` (report initial JS), e2e all passing via the scratch config in PROGRESS.md,
   `shoot.cjs` sweep 0 overflow / 0 axe / 0 console errors; screenshots of a Class 6 practice question with each
   visual kind at 360 under design/polish/qa/i2/. Add a change-log line to PROGRESS.md. Don't commit.

---
# Wave 8 — motion + assessment fixes (D37). The 9 motions are numbered as on the canvas board.
Shared: motion tokens/utilities live in `apps/web/src/styles.css` (MO1 owns the token block + new `.m-*` utility
classes; others consume). Prove every motion with a Playwright frame sequence (3–4 screenshots mid-animation) and
a reduced-motion check under design/polish/qa/<packet>/. Gates: `corepack pnpm check` (real startup ≤200KB),
e2e 30/30 (scratch config per PROGRESS.md), sweep 0 overflow/axe/console. Don't commit. Report ≤200 words.
## MO1 — Motion system + shell motions · Sonnet
Owns styles.css motion tokens + `.m-*` utilities, `app/Shell.tsx`, `router.tsx`, `packages/ui/src/index.tsx`,
`features/learn/LearnTabs.tsx`. Build #1 page enter (View Transitions on route change; CSS fallback), #2 list
stagger utility (`.m-stagger` with `--i`, max 6), #7 skeletons for every lazy route's Suspense fallback (shape of the
real page) with cross-fade in, #8 sliding pill for segmented controls (LearnTabs + kit Seg/Tabs), button press scale
in the kit. Apply #2 to Learn chapter lists, Home lists, notebook index rows, league rows (class only — don't edit
their logic).
## MO2 — Feature motions · Sonnet
Owns `features/league/*`, `features/flashcards/*` (+ .flip* CSS), `features/focus/*`, `features/learn/FolderTree.tsx`.
Build #3 quest tick (box fill, check draw, "+10" float, points count-up — only when a quest really completes),
#4 next-card stack behind the flashcard rising in after a rating, #6 focus ring sweeping linearly every second
(header pill + popover), tree sheet slide-in with row stagger.
## FX1 — Assessment fixes + feedback motion · Sonnet
Owns `features/home/*`, `features/practice/*`, `packages/math-input/*`. Fix: (a) Home hero "Due today" leaves a
blank slot until content loads → render it immediately with a skeleton/known count; (b) mastery gauge shows a
stale 68% while legend says 0/0/27 → derive % from the same data as the legend; (c) "Needs attention" empty state
is a huge empty card → compact one-line state; (d) practice keypad on desktop: hidden behind a "Keypad" toggle when
a hardware keyboard/pointer is fine (≥1024px), and only relevant keypad tabs for the question type (numeric → Main
only). Then #9: Check button press + result sheet slide-up (300ms) with a check/cross icon draw; #5 progress
fills (ring + bars + gauge) animate from old to new value.
