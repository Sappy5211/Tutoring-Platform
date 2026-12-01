# Tutoring-Platform (codename VIDYA)

**The product has pivoted.** Read `planning/PIVOT_FOCUS_APP.md` first: it is now the source of truth and
overrides `README.md`, `planning/RESUME.md`, `planning/MASTER_PLAN.md` and ADR-001 where they disagree.

In short: a study-first **focus app with a parental-lock mechanic**. Parents (or students) set daily tasks;
finishing them earns the child device time. Core features are **notes, flashcards and an AI chatbot**;
calendar is a higher tier; teacher booking, adaptive practice, the knowledge graph, the outliner and the
author/teacher consoles are cut or parked. Nothing is deleted until the operator confirms.

## Working here
- pnpm monorepo: `apps/web` (React 18, Vite, Tailwind v4, zustand), `packages/{contracts,fixtures,ui,math-input}`.
- `corepack pnpm install --frozen-lockfile`, `corepack pnpm dev`, `corepack pnpm typecheck`, `corepack pnpm test`.
- Everything runs on typed in-memory mocks (`packages/fixtures`); there is no backend yet.
- Design contract: `design/DESIGN_BRIEF.md` (near-monochrome, one accent, Tailwind utilities in TSX, no
  hard-coded hex outside the `@theme` block, light + dark, 360px mobile-first, 200KB gzip JS budget).
- Every button must do something; empty states must be honest; never fake data that looks real.
- Do not copy Anki code (AGPL, ADR-009): reimplement features only.
- A web app cannot lock a device. Do not write enforcement code before the operator picks a platform
  (see pivot doc §3).
- Do not read `planning/corpus/` (scraped competitor material) unless asked.
- Do not create a PR unless asked.
