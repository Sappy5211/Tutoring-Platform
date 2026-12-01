# UI polish pass — consolidated team brief

**Every agent on this pass reads this file first, then only the files its role names. Do not restate it.**
This is the single source of shared context. The coordinator (lead model) updates it; agents do not edit it —
put your output in the file your role names.

Repo root: `/home/user/Tutoring-Platform`. App: `apps/web`. Shared UI kit: `packages/ui`.
Deps are installed. Run commands with `corepack pnpm …` from the repo root.

## Goal
Make VIDYA feel **smooth, calm and minimal** so a student's attention stays on studying. Polish, not
re-architecture: the IA (five destinations, Learn hub, floating Ask VIDYA) is already decided in
`design/IA_RESTRUCTURE.md` and the visual thesis in `design/DESIGN_BRIEF.md` — read both, they still bind.
We are taking the good parts of Notion / RemNote / Khan / Brilliant / Duolingo / Anki and avoiding what users
complain about in them.

## Who it is for
CBSE Class 6–8 Maths students in India, 11–14, mostly on mid-range Android phones (360px), often at night,
on patchy networks; parents look over their shoulder. Calm, precise, school-serious. Never a gamified toy,
never a corporate dashboard.

## Non-negotiables (from DESIGN_BRIEF, restated because they cause the most rework)
- Near-monochrome. Saturated colour only for the single primary action and mastery bands.
- Tokens live in `apps/web/src/styles.css` (`@theme` + `:root` / `[data-theme="dark"]`). No hex outside it.
- React 18 + TS + Tailwind v4 utility classes. Light + dark. 360 / 768 / 1280. `prefers-reduced-motion`.
- Visible `:focus-visible` on everything interactive; labelled form controls; contrast ≥ 4.5:1 body text.
- Bundle ≤ 200KB gz initial JS. No new dependency without the coordinator's OK.
- Every control does something. Honest empty states — never fake data that could pass as real.
- `corepack pnpm typecheck` and `corepack pnpm --filter @vidya/web test` must pass before you report done.

## File ownership (prevents merge conflicts — touch only what your packet lists)
The coordinator assigns files per packet in `design/polish/PACKETS.md`. If a fix needs a file you do not own,
stop and say so in your report.

## Roles
| Role | Model | Skills to load | Writes to |
|---|---|---|---|
| Coordinator / QA | lead (Opus) | — | this file, `PACKETS.md`, `SYNTHESIS.md` |
| R1 Competitor UI researcher | Sonnet | `anthropic-skills:ui-ux-pro-max` | `design/polish/research/R1_competitor_ui.md` |
| R2 User-complaints researcher | Sonnet | `design:research-synthesis` | `design/polish/research/R2_user_complaints.md` |
| R3 Current-app auditor | Sonnet | `design:design-critique`, `design:accessibility-review` | `design/polish/research/R3_app_audit.md` |
| B1 Design-system engineer (tokens, kit) | Sonnet | `anthropic-skills:ui-ux-pro-max`, `design:design-system` | packet files |
| B2 React surface engineer(s) | Sonnet | `anthropic-skills:ui-ux-pro-max` | packet files |
| B3 Copy & microcopy | Haiku | `design:ux-copy` | packet files |
| V1 Verifier (screenshots, a11y, tests) | Haiku/Sonnet | `design:accessibility-review` | `design/polish/qa/` |

## Report format (all agents, keep it under 300 words)
1. What you did (files touched). 2. What you verified and how. 3. What you could not do / gaps / open questions.
Research agents: findings must cite a source URL or say "from memory — unverified".
