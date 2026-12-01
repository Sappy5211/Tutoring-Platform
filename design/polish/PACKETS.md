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
