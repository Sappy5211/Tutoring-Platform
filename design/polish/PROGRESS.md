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

## In flight (1 Dec 2026)
- **Wave 4 — the blend (D18–D22):** H1 Home dashboard (study-dashboard skill, focus timer logs minutes),
  C1 persisted card deck + premium flip/undo/swipe, G1 Learn glass folders + Cards tab + topic tabs in-page +
  route cuts + lazy routes, N1 slash menu + `>>` cards + card-from-selection + note due chip.
- **Wave 5 — retention + tutor (D23–D28):** L1 points/quests/league/rewards (`lib/points.ts`,
  `features/league/*`), A1 tutor beside the notes (`features/ai/*`, docked panel, local grounded engine).
- **Coordinator wiring after both waves:** add `/app/league` route + entry from Progress/Home, QuestsCard on Home,
  RewardsCard on the plan/upgrade page, `recordCheckIn()` on app load, "Ask"/"Explain" entry points calling
  `askVidya` in practice and topic pages; then full verification sweep and commit.

## Next (not started)
- Content pass: topic notes are stubs, only 3 practice questions, Class 5 lesson shown to Class 7.
- Cloze cards (needs a contracts change). Real billing and a real tutor model need a backend.
- Initial JS headroom is tight — watch it every wave.
