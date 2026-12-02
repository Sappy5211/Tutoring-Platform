# VIDYA — progress log (read this first to resume)

Short, current state of the UI/UX programme so a new session can pick up without re-reading history.
Binding decisions: `SYNTHESIS.md` (D0–D28). Who-owns-what: `PACKETS.md`. Shared agent brief: `TEAM_BRIEF.md`.
Branch: `claude/exciting-darwin-mz3lq0` (no PR opened yet).

## How we work
Coordinator (lead model) decides, writes packets, QA-checks every agent result (screenshots + tests), commits.
Sonnet/Haiku agents build in parallel with strict file ownership. Every agent reads the three files above.
Tools: `design/polish/tools/shoot.cjs` (screenshots + axe for any routes; `WIDTHS`, `THEMES` env).
E2E with the sandbox browser: a scratch Playwright config that sets
`launchOptions.executablePath: "/opt/pw-browsers/chromium"` (the repo config is unchanged).
Gates: `corepack pnpm check` (typecheck, unit tests, build, initial-JS budget ≤ 200KB) + e2e 24/24.

## Done
- **Pass 1 — polish (committed).** Research R1–R4 (competitors, complaints, audits). Tokens to WCAG AA,
  focus-mode practice with a feedback sheet and an ordered keypad, phone header fits 360px, one Ask entry,
  Teachers cut (routes redirect), Learn = Syllabus | My notes + Continue + chapter accordion, working Settings,
  notebook that really saves and undoes, handwriting crash fixed + autosave, theme persists, search covers
  topics/notes, Not Found + error screens, copy pass. Sweep: axe 554 → 0, phone overflow 6 → 0, e2e 24/24,
  initial JS 183KB/200KB.
- **Skills saved:** `.claude/skills/glass-folder` (operator's Glass Folder component, verbatim) and
  `.claude/skills/study-dashboard` (operator's chosen dashboard design + CSS-only port).
- **R5 blend research** (`research/R5_blend.md`): found flashcards ran on a hard-coded in-memory deck.
- Claude Design canvas (private): https://claude.ai/artifact/EjgQBy6iUHSDDoLXkcxse8

## Done (continued) - waves 4-6 integrated (1 Dec 2026, I1)
- **Blend + retention + tutor wired in.** Home dashboard now has the Today's quests card (own grid area at 360/768/1280);
  `/app/league` (lazy) with entries from Progress header and the command palette; RewardsCard on `/app/upgrade` and
  `/parent/plan`; `recordCheckIn()` once a day from the Shell; `awardOnTime` on a cleared due-card session
  (`review:<day>`) and on finishing practice on a day with a Calendar study block (`block:<id>`, fixture day or real day).
- **Ask VIDYA entry points** call `askVidya` with real context: practice question, topic Notes tab, flashcard menu.
- **QA fixes:** tutor docks only at >=1440px (overlay at 1280); outliner rows re-measure on width change; Learn/Cards
  glass folders keep 28px side room on phones so the open fan no longer clips at 360.
- Coordinator fixes after I1: the on-time review bonus needs at least one of the student's own cards (sample
  cards never earn it); a demo peer whose alias clashes with the student's is renamed (test added).
- Final sweep: 19 routes x 360/1280 x light/dark = 76 shots, overflow 0, axe 0, console errors 0.
- Proof in `qa/i1/`. Gates: `pnpm check` green, initial JS 178.4KB/200KB, e2e 30/30 (24 + league + flashcard flip/rate).

## Change log (newest first)
- 2026-12-02 — Motion system (D37, Claude Design board `motion-board.dc.html`): page transitions, list stagger,
  route skeletons, sliding tab pill, button press, quest tick, card stack, timer ring, tree slide, answer sheet,
  progress fills. Fixed Home hero/gauge/empty state and desktop keypad. Startup JS 138KB; e2e 30/30; sweep clean.
- 2026-12-02 — PF1 real first-load budget: `check-budget.mjs` now parses dist/index.html (entry + modulepreloads + their static imports) and fails above 200KB gz. Measured before: index 189 + editor 136 (TipTap AND react-dom, via a mixed manualChunk) + class6-content 43 = ~368KB. Now index 92.3 + react 44.9 = 137.2KB; editor (92KB) and class6-content (45KB) load on demand. Changes: explicit `react` vendor chunk; `@vidya/fixtures` loads Class 6 via `import()` (subpath export `@vidya/fixtures/class6`, inline `HOME_TOPICS` for Home); `features/content/class6.ts` (`ensureClass6`/`getClass6`/`onClass6`) feeds `seedNodes()` and `sampleCards()` (were `SEED_NODES`/`SAMPLE_CARDS`), notebook/cards/flashcards routes await it in loaders, Shell fetches it when idle; NotesPage, TopicPage, PracticePage and AiCoachDrawer are lazy so katex leaves the entry. Gates green, e2e 30/30, sweep 76 shots 0 overflow/0 axe/0 console errors.
- 2026-12-02 — I2 wave-7 integration: practice loader runs Class 6 through `fromContent` (visuals, options, number-line points reach the player; mixed practice = 1 question per chapter, max 10); TopicPage reads `getNote(topicId)` and `note-lines` is the plain sample note (tutor corpus now loads every topic note); notebook course note is a Class 6 Fractions outline built from CLASS6 (full question -> full answer cards); demo student is Class 6 (store, dashboard, exam, Home counts scoped to grade); legacy 3 practice questions retired, e2e uses the Class 6 first question; shaded visual cells solid primary (>=3:1 both themes); PR1 demo harness gone; QuestsCard check-in button removed; Home list overflow fixed. Class 6 content split to its own chunk (HEAD was already 231KB initial -> 188.5KB). Gates green, e2e 30/30, proof in `qa/i2/`.
- 2026-12-02 — LG1 built `PLAN_LAYOUT_GLASS.md` (G1-G4): 64px icon rail (default on reading routes, remembered `vidya:sidebar`), notebook tree closed by default + remembered + auto-closes while Ask overlays, breadcrumb, note column 880px (was 686 at 1280); outline rows stack by container query (<520px); smaller 3-group tree with hover row actions; `.glass` tokens + static wash with solid fallbacks (`html[data-lite]`). Gates green, initial JS 178.7KB, e2e 30/30, proof in `qa/lg1/`.
- 2026-12-01 — Planned (not built): collapsible-by-default sidebar rail + notebook tree, neater file tree,
  stacking outline cards in narrow columns, and a glass layer for chrome. See `PLAN_LAYOUT_GLASS.md`.
- 2026-12-01 — Waves 4–6 shipped: Home dashboard, saved deck + 3D flip, glass folders in Learn/Cards, notes
  slash menu and `>>` cards, league/quests/rewards, tutor beside notes; final sweep clean (commit b328354).
- 2026-12-01 — Pass 1 polish shipped (tokens, focus-mode practice, Teachers cut, Learn hub, working settings).

## Done (continued) - layout + glass (2 Dec 2026, LG1)
- `PLAN_LAYOUT_GLASS.md` G1-G4 built; see the change log line and `qa/lg1/` (before/after at 360/1150/1280/1440, `tools/lg1-shots.cjs`, `tools/lg1-tree.cjs`).

## Next (not started)
- Content pass: topic notes are stubs, only 3 practice questions, Class 5 lesson shown to Class 7.
- Cloze cards (needs a contracts change). Real billing and a real tutor model need a backend.
- Initial JS headroom is tight — watch it every wave.
