# PIVOT — from "maths tutoring platform" to "study-first focus app"

**Status:** operator decision, 2026-12-01, taken while moving the work from a local desktop to cloud
sessions. **This file supersedes the product framing in `README.md`, `planning/RESUME.md`,
`planning/MASTER_PLAN.md` and `ADR-001` wherever they disagree.** Those files stay as history and as a
source of reusable decisions; they are no longer the roadmap.

Everything below marked **(assumption)** is my reading of a spoken, unedited brief. Confirm or correct
before building on it.

---

## 1. The new product in one paragraph

A **focus app with a parental-lock mechanic, built around studying.** Each day there is a set of tasks
(homework, revision, flashcard reviews) set by a **parent**, or by the **student** themselves depending on
the goal. **Finishing the tasks earns the child device/screen time. Not finishing them costs it.**
Penalties are a later decision. It is a productivity app plus a study app: the study tools exist so the
tasks are doable inside the product, not as a standalone curriculum.

The old thesis ("the curriculum-bound practice system that escalates to a real teacher", ADR-001) is
**parked**. The teacher call is no longer the moat; the daily-task-to-screen-time loop is.

## 2. Scope: what stays, what goes

Principle from the operator: **do not pile up features; a crowded product turns fidgety.** Ship a small
core, tier the rest.

### Core (build these)
| Feature | Where it lives today | Notes |
|---|---|---|
| **Notes** (plain, actual notes only) | `apps/web/src/features/notebook/NotebookPage.tsx`, `features/role/TiptapEditor.tsx`, `EditorToolbar.tsx`, `features/materials/*` | Keep the TipTap editor and readable material pages. Drop the fancy structure around them (see cut list). |
| **Flashcards** | `features/flashcards/FlashcardReview.tsx`, `scheduler.ts` (`ts-fsrs`) | Already works, Anki-style mechanics, own implementation (ADR-009: Anki is AGPL, never copy its code). |
| **AI chatbot** | `features/student/AiCoachDrawer.tsx` (floating bubble, in `Shell.tsx`) | Currently a deterministic mock; DeepSeek was decided but never wired. |
| **Daily tasks + parent control + time reward** | **Does not exist yet.** | This is the new product. Parent surface is `/parent/*` in `RolePages.tsx`; nothing models tasks, completion or earned time. |

### Beta / upper tier
- **Calendar** (`features/calendar/CalendarPage.tsx`) — useful, keep it, but a higher tier.

### Cut or park (proposed; deleting is a separate step, see §6)
These are all RemNote-flavoured depth or marketplace features. **(assumption: "the note-taking pattern
and everything" = the outliner/filing/graph layer, not notes themselves.)**
- Outliner (`notebook/Outliner.tsx`), handwritten notes (`HandwritingCanvas.tsx`, `HandwrittenPage.tsx`),
  `NewNoteChooser.tsx`, folder filing (`FolderPage.tsx`), faceted notebook index.
- Knowledge/brain graph (`features/graph/*`, `student/GraphPage.tsx`) and the Progress surface.
- Teacher booking marketplace (`booking/TeacherBookingPage.tsx`), teacher console, author console
  (most of the 1,180-line `role/RolePages.tsx`).
- Adaptive practice engine and player (`features/practice/*`), diagnostics, assessments, mastery/BKT/Elo.
  **(assumption: parked, not deleted, because "homework" tasks might reuse the practice player later.)**
- Maths-input package (`packages/math-input`), subject switcher + per-subject entitlements
  (`SubjectSwitcher.tsx`, ADR-008) — replaced by plain tier gating.
- Payments/teacher-payout/DPDP-teacher-marketplace planning (research lane E, RED_TEAM findings #10-15).

### Tiers (operator's first cut, details later)
1. **Cheapest:** notes + flashcards
2. **Middle:** + AI chatbot
3. **Top:** + calendar and other extras

"Entry-level product" is the stated target: simple, cheap to run, small surface area.

## 3. The hard technical truth — read before designing anything

**The repo is a React web SPA (Vite, react-router, zustand, in-memory mock repositories). A web app cannot
lock or meter a child's device.** The core promise of this pivot ("finish your work → get device time")
needs OS-level enforcement, which a browser tab cannot do. Realistic options:

| Option | What it can do | Cost |
|---|---|---|
| **Web app only, honour system** | Task tracking, a "time earned" counter, parent approvals. No enforcement. | Cheapest; fastest to validate whether families want the loop at all. |
| **Android native companion** (UsageStats + Accessibility / Device Admin / app-blocking overlay) | Real app blocking on Android, which is the dominant device in the Indian market this was aimed at. | Needs a native or React-Native/Capacitor shell; Play Store policy review for Accessibility use. |
| **iOS Screen Time APIs** (Family Controls / ManagedSettings / DeviceActivity) | Real shielding of apps on iPhone/iPad. | Requires Apple's Family Controls entitlement approval; native Swift. |
| **Integrate with existing OS parental controls** (Google Family Link, Apple Screen Time) | Reward by nudging the parent to grant minutes, no custom enforcement. | Lightweight but weak; depends on parent doing the grant. |

**Recommendation:** treat the web app as the *study + task* half and prove the loop with the honour-system
version first, while deciding on an Android-first native enforcement layer. **This is the single biggest
open decision of the pivot; ask the operator before writing enforcement code.** Not decided here.

Also relevant because the users are children: the existing DPDP guardian-consent gate in onboarding
(`RolePages.tsx` `OnboardingPage`, Finish disabled until the guardian box is ticked) is worth keeping and is
now *more* important, not less. A screen-lock product collects behavioural data about minors.

## 4. Data model implications

`packages/contracts/src/model.ts` (ADR-002) is a large curriculum-and-mastery model. The pivot needs a much
smaller one. New concepts to add, deliberately minimal:

- `Task` — title, kind (`note` | `flashcards` | `custom` | later `practice`), `createdBy` (parent|student),
  `assignedTo`, due date, estimated minutes, completion state, completion evidence.
- `ScreenTimeLedger` — minutes earned, minutes spent, per day; the rule that converts completion to time.
- `Goal` (exists for exams, `ParentGoalPage`) — could become the parent's way of setting a recurring target.
- `Penalty` — **deferred**; leave an extension point only.

Keep: `User`/role/guardian-consent, `Flashcard`/`CardState` (FSRS), note documents, `Entitlement`/`PlanTier`
(reuse for the three tiers, drop the per-subject locks). Everything mastery-related can stay in the file
unused; trim later.

## 5. Existing state of the repo (verified 2026-12-01 in a cloud session)

- Monorepo, pnpm workspaces: `apps/web`, `packages/{contracts,fixtures,ui,math-input}`.
- `corepack pnpm install --frozen-lockfile`, `pnpm typecheck` and `pnpm test` all pass in the cloud
  container (Node 22). Only 2 unit tests exist. A Playwright suite is at `apps/web/e2e/personas.spec.ts` (not run in the cloud
  session; needs `playwright install chromium`, and it tests the pre-pivot persona journeys, so expect it to break as
  routes are cut).
- Everything runs on typed **in-memory mock repositories** (`packages/fixtures`). No backend, no database
  wiring, no real auth, no real AI, no payments. A Postgres migration (`contracts/migrations/0000_foundation.sql`)
  exists and is validated in CI.
- Design system: Notion-influenced, near-monochrome, Tailwind v4, `packages/ui` (16 primitives), light +
  dark. Contract in `design/DESIGN_BRIEF.md`. Mid-range-Android-first, 360px up, 200KB gzip JS budget
  (last measured ~126-170KB).
- Student nav was already cut from ten items to five (`design/IA_RESTRUCTURE.md`): Home · Learn · Progress ·
  Schedule · Teachers, with Ask VIDYA as a floating bubble. Under the pivot, Progress and Teachers go and
  **Home becomes "today's tasks and time earned"**.
- Name "VIDYA" is a placeholder and was never confirmed.

## 5b. CLEANUP DONE (2026-12-01)
Operator approved the cut. Tag `pre-pivot-vidya-tutoring` (commit `84f2a6b`) holds the full old product.
Removed: practice, graph, teacher booking, outliner/handwriting/folders, StudentPages, math-input package,
SubjectSwitcher, teacher/author consoles and routes, Playwright e2e. Remaining routes: `/onboarding`,
`/signin`, `/app/{home,learn,notebook,notebook/:id,materials/:id,flashcards,calendar,settings,upgrade}`,
`/parent/{overview,goals,plan}`. Notes are now plain TipTap notes persisted to localStorage (zustand persist).
Home and Learn are placeholder shells. Still to do: Task + ledger model (section 9 step 3), trim unused
contracts/fixtures/dead CSS, `/parent/overview` still shows mastery fixtures, CBSE Class labelling, new e2e.

## 6. Housekeeping before cutting code (done, see 5b)

1. **Tag the pre-pivot state** so nothing is lost: `git tag pre-pivot-vidya-tutoring <sha>` on `main`. Then
   deletion is safe and reversible; don't leave dead code "just in case".
2. Do the cut as its own commit(s), separate from new feature work.
3. Prune routes in `apps/web/src/router.tsx` and nav arrays in `app/Shell.tsx` together so no dead links remain.
4. `planning/corpus/` (100+ scraped competitor files) and most of `planning/research/` are not useful for
   this product. Don't read them; consider moving them to a `planning/archive/` folder.

## 7. Things that lived only on the old local machine

The cloud session cannot see these. Do not look for them.
- iCloud vault path in `RESUME.md` (`~/Library/Mobile Documents/.../EdTech Platform/`): the repo is the
  canonical copy; trust the repo.
- `~/.claude/skills/{awesome-design-systems,ultimate-react,ultimate-design}` referenced by
  `design/DESIGN_BRIEF.md`. Not available in cloud; the rules that matter are summarised in the brief itself.
- Any firecrawl / scratchpad scripts (`scratchpad/harvest2.sh`). Irrelevant to the pivot.
- The old **Codex collaborator model** (`MASTER_PLAN.md` §15b, "Codex owns the app tree; Claude only
  reviews") **no longer applies**: in this setup the cloud Claude agent writes app code directly.
- Claude memory for this repo was empty on 2026-12-01. This file and `CLAUDE.md` are the source of truth.

## 8. Open decisions (operator)

1. **Enforcement platform:** honour-system web only first, or commit to Android (and/or iOS) native? (§3)
2. **Subjects:** is the product still **CBSE Maths Class 5-8 first**, or subject-agnostic? A general focus
   app implies the latter, which means the curriculum-bound content work (Class 5 materials, skill graph,
   ADR-005) is no longer the centre.
3. **Who sets tasks and how are they verified?** Self-reported checkbox, parent approval, or auto-verified
   (finished the flashcard deck, wrote a note of N words)? Auto-verification is much stronger for a lock app.
4. **How is time converted?** Fixed minutes per task? Proportional? Cap per day?
5. **Penalties** (explicitly deferred): what happens on a miss?
6. **Parent vs student as primary user.** The buyer is the parent, the daily user is the child.
7. **Name, pricing per tier, AI provider/DPDP posture** (DeepSeek is China-hosted; data is about minors).
8. Confirm the cut list in §2, particularly whether "note-taking pattern" means what §2 assumes.

## 9. Suggested order of work

1. Confirm §8 items 1-3 and the §2 cut list with the operator.
2. Tag, then cut (§6).
3. Add `Task` + `ScreenTimeLedger` to contracts and fixtures; build **Home as today's tasks** and the
   **parent task-setting surface**; wire flashcard-review and note-write as auto-completing task types.
4. Honour-system "time earned" ledger visible to both parent and child.
5. Wire the AI chatbot to a real provider behind the existing service interface (after the DPDP call).
6. Tier gating via `Entitlement`.
7. Only then: enforcement layer, penalties, calendar polish.

---

## 10. Kickoff prompt for the next cloud Claude session

> You are continuing work on this repo, previously "VIDYA", an India-first maths tutoring platform, now
> being **pivoted into a study-first focus app with a parental-lock mechanic**: parents (or students) set
> daily tasks, finishing them earns the child device time, missing them will later carry penalties. Core
> features are only **notes, flashcards and an AI chatbot**; calendar is a higher tier; everything else is
> cut or parked.
>
> 1. Read `CLAUDE.md`, then `planning/PIVOT_FOCUS_APP.md` in full. It overrides the older planning docs.
>    Skim `design/DESIGN_BRIEF.md` (design language) and `design/IA_RESTRUCTURE.md` (current nav). Do **not**
>    read `planning/corpus/` or the research lanes.
> 2. Run `corepack pnpm install --frozen-lockfile && corepack pnpm typecheck && corepack pnpm test` to confirm
>    the baseline is green. Note the Playwright suite in `apps/web/e2e` tests pre-pivot journeys.
> 3. Do not start building. First give me a short plan: your answers or questions on every item in §8 of
>    the pivot doc (especially enforcement platform, subject scope and task verification), the exact files
>    you propose to delete or park per §2, and the smallest slice that gets *"parent sets a task → child
>    completes a flashcard review → minutes earned"* working end to end on mock data.
> 4. Wait for my go-ahead before deleting code or adding dependencies. Work on the branch you were given;
>    do not open a PR unless I ask.
