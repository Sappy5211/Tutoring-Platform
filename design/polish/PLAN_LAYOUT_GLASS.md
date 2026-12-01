# Plan — more room for content, a neater file tree, a glass layer (not started)

Operator request (1 Dec 2026, from a notebook screenshot): the sidebars eat the screen; make them collapsible so
content shows; make file organisation neater, cleaner and smaller without being confusing; lean into a glass /
translucent look. Budget is tight, so this is a plan for ONE build agent (Sonnet) plus coordinator QA.
Binding rules still apply: SYNTHESIS D0 (function first), D3 (44px touch), D19 (no motion/react), budget ≤200KB.

## What the screenshot shows (at ~1150px wide)
Four columns compete: app sidebar (~220px) + notebook file tree (~250px) + note + Ask panel (~360px).
The note gets ~270px, so outline card rows split into front | arrow | back and wrap word-by-word
("Two / fractions ⇆ the / same"). The tree shows an empty "My notes" block and long truncated lesson names.
Facts from the code: the app sidebar collapse exists (`Shell.tsx` `sidebarCollapsed`, Alt+S, hover peek) but
always starts expanded and is not remembered; the notebook tree collapse exists (`NotebookPage.tsx` `treeOpen`)
but starts open. (The tutor already stops docking below 1440px since wave 6 — the screenshot predates that.)

## G1 — Collapse by default where reading happens (biggest win, small change)
1. App sidebar becomes a 64px **icon rail** when collapsed (icons + tooltips, active pill), not hidden.
   Remember the choice (`vidya:sidebar`); default **collapsed** on reading routes (`/app/notebook*`,
   `/app/materials/*`, `/app/topic/*`) and **expanded** on Home/Learn/Progress/Schedule — an explicit user
   toggle always wins over the default.
2. Notebook file tree defaults **closed when a note is open** (open on the index); remember per user
   (`vidya:notebook-tree`). A breadcrumb in the note header ("Class 5 Maths › Large numbers") shows where you are
   without the tree.
3. Opening Ask VIDYA below 1440px auto-closes the tree (not the user's sidebar choice) and restores it on close.
4. Acceptance: at 1280 with a note open the note column is ≥ 640px; at 1440 with Ask docked ≥ 560px; keyboard
   (Alt+S, tree toggle in the note header) works; nothing jumps on load (read storage before first paint).

## G2 — A smaller, neater file tree (Notion-like)
1. Rows 32px desktop / 44px touch, 13px text, 12px indent per level, chevron only on folders, icons 14px.
2. One tree, three groups with quiet 12px labels: **My notes**, **From lessons**, **Course**. Empty group = a
   single "+ New note" row, never a sentence.
3. Long names truncate with a native `title` tooltip; the selected row gets the glass pill (below).
4. Row actions (rename, move, delete) appear on hover/focus only, with the D3 touch fallback.
5. Course lessons collapse by default except the chapter you are in.

## G3 — Outline cards that fit narrow columns
Use a container query on the outline: below ~520px of column width, a card row stacks (front, then a small
arrow, then the back) instead of three side-by-side columns. Removes the word-per-line wrapping for good,
whatever the sidebar state.

## G4 — The glass layer (calm, readable, cheap)
Glass is for **chrome and floating layers only**; reading surfaces (notes, questions) stay opaque for contrast.
1. Tokens in `styles.css`: `--glass-bg: color-mix(in srgb, var(--surface) 72%, transparent)`,
   `--glass-blur: 16px`, `--glass-sat: 1.4`, `--glass-edge: inset 0 1px 0 rgb(255 255 255 / .5)` + 1px
   `--line` at 70%, dark-theme equivalents (surface 60%, edge white 8%). One utility class `.glass`.
2. Apply to: top bar, sidebar rail, notebook tree panel, Ask panel/sheet, command palette, menus, bottom nav,
   the selected-row pill. Keep the glass-folder component as the expressive moment in Learn/Cards.
3. A soft, static background wash behind the app (two large blurred brand-tint radials at ~6% opacity) so the
   glass has something to frost — static, no animation.
4. Fallbacks: `@supports not (backdrop-filter: blur(1px))` → solid surface; `prefers-reduced-transparency` →
   solid; low-end (`hardwareConcurrency ≤ 4` or Save-Data) → solid via a `data-lite` attribute on `<html>`.
5. Acceptance: text on glass ≥ 4.5:1 in both themes (axe clean), scroll at 360px on a 4×-throttled CPU shows no
   long frames from blur (limit blur to ≤ 3 stacked layers on screen).

## Order, ownership, gates
One Sonnet agent, files: `app/Shell.tsx`, `styles.css` (tokens + shell/tree selectors), `features/notebook/*`,
`features/student/AiCoachDrawer.tsx` (tree auto-close hook only). Order G1 → G3 → G2 → G4 (function before
looks). Gates: `corepack pnpm check`, e2e 30/30 via the scratch config in PROGRESS.md, `shoot.cjs` sweep with
0 overflow / 0 axe, plus before/after screenshots of the notebook at 1150, 1280, 1440 and 360.
