# R5 - The Notion x RemNote x Anki blend for VIDYA (CBSE Class 6-8 maths)

Binding inputs: TEAM_BRIEF, SYNTHESIS (D0 function first, D6 focus mode, D11 no pressure, D14 Teachers cut, D15 Learn structure, D16 no fake controls, D17 localStorage honesty). Builds on R1/R2/R4, `REMNOTE_FEATURE_AUDIT.md`, `EDITOR_TEARDOWN.md`. Evidence tags: [C] code read this pass, [W] web, [M] from memory, unverified.

**Thesis of the blend.** One loop, three verbs: *write it (Notion-calm page) -> turn a line into a card without leaving the line (RemNote) -> review it in a bare, fast screen (Anki) -> practise the same skill*. Today each leg exists but the legs are not joined (see section 1, "Loop breaks").

---

## 1. Inventory: what exists today [C]

Taps counted from `/app/home` on a phone, one tap = one navigation or button press. Ctrl/Cmd+K palette is 1 keystroke + Enter for anything it indexes.

| Feature | Lives at | Taps from Home | Notes |
|---|---|---|---|
| Continue (practice) | Home "Continue" widget -> `/app/practice` | 1 | Does not pass `?skill=`; Learn's Continue does |
| Review count + link | Home "Review" widget -> `/app/flashcards` | 1 | Neutral wording, ok |
| Learn hub, syllabus accordion | `/app/learn` (LearnHub) | 1 | Bottom nav |
| Learn "Continue" strip + Read / Practise / Review links | `/app/learn` | 2 | `Read` goes to `/app/notes` (fixture note) or topic |
| Topic page | `/app/topic/:id` | 2 (chapter pre-opened) | Tabs Notes / Practice / Cards |
| Topic > Practise | `/app/practice?skill=` | 3 | Hero button AND "Practice" tab both do this (duplicate) |
| Topic > Cards tab | `/app/flashcards` | 3 | Links to the GLOBAL deck, not the topic's cards |
| Topic > Notes | stub card -> "Open the note" -> `/app/notes` | 4 | Notes tab is a one-paragraph description + link, not the note |
| Notes reader (published) | `/app/notes/:id?` | 3-4 | Bookmarks in `vidya:bookmarks` |
| My notes index | `/app/notebook` (NotebookIndex) via Learn "My notes" | 2 | Facets All/Documents/Folders/Tags/Flashcards, sort menu, create chooser |
| Note editor (outliner) | `/app/notebook/:docId` | 3 | `--` `->` `<-` `<->` `<>` triggers, Make flashcard menu (3 kinds), undo/redo, Cards tab, folder tree rail |
| Handwritten page + "Add card" | `/app/notebook/new/handwritten` | 3-4 | Page-level cards only; autosave to localStorage |
| Folder page | `/app/notebook/folder/:id` | 3 | |
| Material viewer | `/app/materials/:id` | via palette | No nav entry |
| Flashcard review | `/app/flashcards` | 1 | Hard-coded 6-card `DECK`; FSRS state in React memory only [C] |
| Practice / Assessment / Diagnostic | `/app/practice`, `/app/assessment*`, `/app/diagnostic` | 1 (practice) | Focus mode |
| Practice complete | `/app/practice/complete` | end of session | |
| Ask VIDYA drawer + `/app/tutor` page | FAB (global) + `/app/tutor` | 1 | `/app/tutor` is a second entry to the same thing |
| Knowledge graph | `/app/graph` | no nav link found (palette only) | Candidate to cut |
| Syllabus page | `/app/syllabus` | no nav | Duplicates Learn accordion (still routed) |
| Progress | `/app/progress` | 1 | SurfacePage |
| Schedule | `/app/calendar` | 1 | |
| Settings | `/app/settings` | 2 (account menu) | |
| Command palette | Ctrl/Cmd+K, header search icon on mobile | 1 | Pages, topics, notes, theme, sidebar, role preview |
| Role preview (Parent/Teacher/Author) | palette + account menu | 2 | Dev-ish; confusing for a student |
| Home widgets with hide/restore | Home | - | Hide-able widgets (Continue, Exam, Week, Mastery, Review) |
| Teachers/booking | routes redirect (D14) | - | Dormant, correct |

**Loop breaks found in code (these matter more than any new feature):**
1. `FlashcardReview` uses a hard-coded `DECK` and `useState` for card state. Cards typed in the notebook (`cardTrigger` nodes) never reach review; review progress is lost on reload (violates D17 and D16 in spirit). The Learn "Review (n due)" and Topic "Cards" tab both go to the global fixture deck.
2. Topic "Notes" tab is a stub; the real note is a different route.
3. Notes-to-practice link is absent: a note block carries `skillTags` but nothing offers "Practise this".
4. Flashcard "flip" does not exist: the answer is revealed in place with a 5px fade (`review-reveal` .2s). Operator explicitly wants flipping and animation to be great.

---

## 2. Blend map (4-6 per product, worth keeping for Class 6-8 maths)

Legend: HAVE / PARTIAL / MISSING. "Taps" assume phone. Each spec is sized for one engineer, a few hours. Timings use D2 tokens (`--ease: cubic-bezier(.2,.8,.2,1)`, 120 / 200 / 300 ms).

### Notion
| # | Element | Status | Spec |
|---|---|---|---|
| N1 | **Slash menu `/`** on a blank bullet | MISSING in outliner [C]; a slash toggle exists only in author `TiptapEditor.tsx` | Typing `/` as the first character of an empty row opens a popover anchored to the caret, max 6 items visible, 44px rows on touch / 32px on desktop, width min(280px, 100vw-32px). Items (only ones that really work, D16): Question -> answer (`basic`), Question -> list (`multi_line`), Two-way (`concept`), Heading, Fraction/equation (KaTeX inline), Todo. Type to filter (substring, case-insensitive); Up/Down move, Enter inserts and deletes the `/query`, Esc closes and leaves the `/`. Open 120ms opacity+translateY(4px); no close animation. `role="listbox"`, `aria-activedescendant`. Reuses `makeCard` in `outlineOps.ts`. This replaces the toolbar "Make flashcard" menu on phones (the toolbar then keeps only Undo/Redo). |
| N2 | **Toggle (collapsible) blocks** for worked solutions / "show steps" | PARTIAL: outliner has indent + `visibleOrder` so collapse exists [C]; no explicit chevron affordance verified | Row with children shows a 24px chevron at left (44px hit area on touch); click or `Ctrl/Cmd+Enter` toggles; chevron rotates 90deg in 120ms; children height not animated (just mount/unmount) so no layout jank on 2GB phones. Persist `collapsed` on the node. Use for "Worked example -> steps". |
| N3 | **Callout block** (Remember / Watch out / CBSE tip) | MISSING | One block type, 3 presets via `/callout`: icon 20px + 14px text, `--surface-soft` bg, 3px left rule in `--line-strong` (NOT colourful; near-monochrome per brief), padding 12/16, radius 10. Needed because the course notes already say "Zero Trap". Optional: a callout whose text starts `Remember:` can seed a card on tap of "Make card". |
| N4 | **Calm hover-reveal row controls** (drag, +, menu) | HAVE (`revealOnHover`, overflow chevron) [C] | Verify D3 fallback: `@media (hover:none)` shows at 60% opacity. No new build. |
| N5 | **Search/jump palette** | HAVE (Ctrl+K) [C] | Keep. Add "Review due cards" and "New note" (exists) only; do not add more verbs. |
| N6 | **Sidebar page tree** | HAVE inside notebook rail (`NotebookPage` folder tree) | Keep but collapsed by default on <1024px; do not add to global nav. |

Rejected from Notion: databases/views, templates gallery, comments, sharing UI, multiple column layouts, page covers/emoji. Reason: tinkering is a top complaint (R2 themes 4, 8).

### RemNote
| # | Element | Status | Spec |
|---|---|---|---|
| R1 | **Inline card syntax** | PARTIAL: `--`, `->`, `<-`, `<->`, `<>` at end of line [C]. RemNote's own documented syntax is `>>` (basic forward), `<<` (reverse), `<>` (bidirectional), `::` (concept, bidirectional), `;;` (descriptor), `{{...}}` (cloze) [W: help.remnote.com 6025481-creating-flashcards, 6751778]. | Do NOT copy `::`/`;;` (RemNote's own help-centre text is inconsistent on `;;`; a child will not remember three symbols). Keep our arrows and ADD two aliases at near-zero cost in the `TRIGGERS` table in `Outliner.tsx`: `>>` -> forward, `::` -> both. Arrow glyph renders after conversion with 120ms fade; show a one-time inline hint "Made a card. Type the answer, Tab for a suggestion." |
| R2 | **Cloze `{{...}}`** for fill-the-gap in a definition/step | MISSING (removed because it had no behaviour) | Highest-value card type for maths ("The LCM of 4 and 6 is {{12}}"). Spec: type `{{` -> closes to `{{}}` with caret inside; or select text and press `{`. Node stores `cloze: [start,end][]`. Review front shows the sentence with the gap as an 80px underlined blank (`border-b-2`), back fills the answer in `--primary-strong`. 2 hours for the model + 2 for the review render. Keep to ONE blank per card in v1. |
| R3 | **"N due" badge inside the note** | MISSING (EDITOR_TEARDOWN build spec #1) | Chip in the note header: "4 cards - 2 due" (12px, tabular-nums, `--surface-soft`); tap -> `/app/flashcards?doc=<docId>`. Hidden when 0 cards. Never red. |
| R4 | **Card-from-selection in reader** (R4 research F) | MISSING | In `/app/notes` and materials: select text -> floating 36px "Make card" button 8px above selection; opens a 2-field sheet pre-filling front=selection, back empty; Save writes to My notes > "From lessons" doc. Keyboard: `Ctrl/Cmd+Shift+C`. |
| R5 | **Daily note / journal, queues, exam scheduler, PDF reader, occlusion, tables, powerups, AI-from-PDF** | MISSING by design | Do not build now: each fails "don't bombard" and the exam wizard needs backend (audit section 13). |
| R6 | **Rem-style linking `[[ ]]`** | MISSING | Skip. A Class 6-8 student needs "go to topic", not a knowledge graph. Offer one replacement: `/topic` slash item inserts a link chip to a syllabus topic (palette already knows topics). Optional, after item 1-5. |

### Anki
| # | Element | Status | Spec |
|---|---|---|---|
| A1 | **Bare review screen: front, Show answer, 4 buttons with next-interval preview** | HAVE [C] (`previewIntervals`, 1-4 keys, Space) | Keep. This is the best part of the app. |
| A2 | **FSRS scheduling, buried siblings, leech handling** | HAVE in `scheduler.ts` but state not persisted [C] | Persist `states` to `vidya:cards:v1` (D17), keyed by `flashcardId`, written on each rating (debounced 300ms). Show "Saved on this device" once in the done screen. |
| A3 | **Undo last rating** (Anki `Z`) | MISSING | Keep one-level undo: after rating, a 4-second snackbar bottom-left "Rated Good - Undo" and key `Z`. Restores previous `CardState` and puts the card back at queue head. Prevents the #1 fat-finger anxiety on touch. |
| A4 | **Deck-by-topic / filtered review ("study this topic")** | MISSING (Topic > Cards goes to the global deck) | `/app/flashcards?skill=<id>` or `?doc=<id>` filters `DECK` by `skillIds` / doc; Learn "Review (n due)" and Topic Cards tab pass it. One filter function, ~1 hour. |
| A5 | **Card counts new / learning / review** | HAVE (line under progress bar) | Keep but collapse to a single "6 left" on <480px; the three-way breakdown reads as jargon to an 11-year-old. |
| A6 | **Stats heatmap, deck options, browse, tags, search syntax, filtered decks, add-ons** | Not needed | Cut by D-principle: scheduling knobs make a child's schedule worse (`scheduler.ts` comment, ADR-009). Do not add. |

Net result: the elements to ADD are slash menu (N1), cloze (R2), due badge (R3), undo rating (A3), per-topic review (A4), persistence (A2), card-from-selection (R4) plus the flip (section 4).

---

## 3. Cut / merge list

| Item | Where | Recommendation |
|---|---|---|
| Topic hero "Practise" + "Practice" tab | `TopicPage` | **Merge.** Keep the hero button (D15). Make the tab a real in-page panel (Practice = last result + start button) or drop that tab. A tab that navigates away is a link in costume (D16). |
| Topic "Cards" tab -> global deck | `TopicPage` | **Fix, then keep.** Pass `?skill=`; show "n due - Review" in-page. Until fixed it is a misleading control. |
| Topic "Notes" tab stub + "Open the note" | `TopicPage` | **Merge.** Render the topic's note inline (reuse `NotesPage` body); remove the extra hop. |
| `/app/syllabus` (SyllabusPage) | router | **Remove from routing** (redirect to `/app/learn`); Learn accordion supersedes it (D15). |
| `/app/tutor` page + FAB drawer | router/Shell | **Merge.** One Ask surface (D5). Redirect `/app/tutor` to open the drawer. |
| Home widgets "This week", "Overall mastery", "Upcoming exam" (hide-able) | HomeDashboard | **Hide behind a menu / default-hide** "This week"; keep Continue, Review, and Exam only when an exam date exists. Per-widget "hide" menus on every card are clutter; one "Customise Home" link replaces five. |
| Home "Review" widget as a card with big number | HomeDashboard | **Merge** into the Continue strip: "Review 12 due" text link next to Continue (matches D15 Learn strip). |
| Palette "Preview as Parent/Teacher/Author" | Shell | **Hide behind a menu** (account menu > "Preview roles"), remove from palette for students. |
| Palette "Collapse sidebar" + header collapse button | Shell | **Merge** to the single header button. |
| `/app/graph` | router | **Hide** (not linked; keep route dormant). Not worth a nav slot for Class 6-8. |
| Flashcard tool row: "Bury until tomorrow", "Ask about this", "Restart session" | FlashcardReview | **Hide behind a "..." menu** (one 44px button). "Restart session" in particular is a demo affordance; remove once deck is real. Keep Ask (it carries context, D5). |
| Notebook index facet chips "Tags" and "Folders" | NotebookIndex | **Remove "Tags"** unless tags are creatable in the editor (no tag UI seen) [C: unverified]; fold folders into the list above notes. Keep All / Documents / Flashcards. |
| Notebook editor toolbar "Add bullet" | EditorToolbar | **Remove** once `/` and Enter exist; Enter already adds a row. Keep Undo/Redo only. |
| NewNoteChooser (216 lines, preview art) | notebook | **Simplify** to two buttons: "Notes" and "Handwritten". The decision card preview adds a step before a note exists (R4 F: smarter empty notebook). |
| Duplicate notes entry points (`/app/notes`, `/app/notebook`, `/app/materials`) | router | **Merge in copy**: one concept, "Notes". Lesson notes = read-only "From VIDYA"; user notes = "Mine". Same list, one header switch. |

---

## 4. Flashcard motion spec (secondary feature, premium feel)

Principle: the card is the only thing that moves; chrome stays still. Everything runs on `transform` and `opacity` only (GPU, no layout), so it stays 60fps on a mid-range Android.

**Structure.** Replace the in-place reveal with a two-face card inside a perspective wrapper.
```
.flip           { perspective: 1200px; }            /* 1000-1400px; lower = more dramatic. 1200 keeps a 560px-wide card from skewing */
.flip__inner    { transform-style: preserve-3d; transition: transform 420ms var(--ease-flip); will-change: transform; }
.flip.is-flipped .flip__inner { transform: rotateY(180deg); }
.flip__face     { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.flip__back     { transform: rotateY(180deg); position: absolute; inset: 0; }
--ease-flip: cubic-bezier(.3,.7,.2,1)               /* quick start, soft landing; slightly different from --ease so the flip feels weighty */
```
- **Duration:** 420ms total. (Anki desktop has none; Quizlet ~500-600ms [M]. Under 350ms looks like a glitch, over 500ms makes a 40-card session feel slow.)
- **Mid-flip midpoint:** at 90deg the card is edge-on; swap nothing, rely on `backface-visibility`. Add a faint shadow pulse: `box-shadow` is NOT animated; instead animate a pre-rendered `::after` shadow's opacity 0.06 -> 0.14 -> 0.06 across the flip (opacity only).
- **Height:** both faces share one grid cell (`grid` + `grid-area:1/1`) so the tallest face sets height; no jump. The back face must `min-height` match the front (min-h 240px as today).
- **Overflow:** KaTeX display blocks scroll horizontally inside the face (`overflow-x:auto`), never clip. `rotateY` on a scrolling element is fine; do not put `overflow:hidden` on `.flip__inner` (it flattens 3D in some WebViews).
- **Accessibility:** both faces in DOM; the hidden face gets `aria-hidden` and `inert` until flipped; wrapper announces via `aria-live="polite"` region: "Answer: <text>". Focus stays on the Show-answer button, which becomes the rating group (focus moves to Good, the primary-bordered default).

**Reveal: tap vs Space.** Both, equivalent and non-exclusive: tap/click anywhere on the card, the "Show answer" button (48px, full width), `Space`, or `Enter` all flip. After reveal, `Space`/`Enter` = Good (already coded); `1-4` rate; `Z` undo; `F` flips back once (peek the question) without rating. Tapping the card again after reveal does NOT flip back on touch (accidental double-taps); only `F` and a 44px "Show question" text link do.

**Rating button feedback.** Rating buttons enter with 160ms opacity + translateY(6px) (existing `review-reveal`, keep, but stagger 30ms per button: 0/30/60/90ms). Press: `scale(.97)` 80ms down, 120ms back; the chosen button's border goes `--primary` and its interval text "<Again> 10m" stays 140ms before the card leaves. No colour per rating (monochrome rule); the interval text and key number carry meaning. Haptic `navigator.vibrate?.(8)` on touch for rating only, off if `prefers-reduced-motion`. No sound, no confetti (D11).

**Between cards (exit / enter).**
- Exit: the flipped card slides out and fades: `translateX(-24px) rotateZ(-1deg)` -> opacity 0, 180ms ease-in (`cubic-bezier(.4,0,1,1)`). Again/Hard exit to the left, Good/Easy to the right: Good/Easy `translateX(+24px)`, direction is the only difference (sense of "keep" vs "return"), no colour.
- Enter: the next card is already mounted, face-up, scale(.98)/opacity .0 -> 1 / scale 1, 220ms `--ease`, starting 60ms after exit begins (overlap), so total card-to-card is about 260ms. Never wait for a network call; the scheduler is local.
- Rating buttons swap back to "Show answer" at exit start; progress bar width transition stays 300ms (`--dur-slow`).
- Total tap-to-next-readable-question target: under 300ms.

**Swipe on mobile: yes, but only as an accelerator, never the only path.**
- Why yes: one-hand use on a 6-inch phone, and it is what Quizlet/AnkiMobile users expect [M; W: AnkiMobile swipe prefs]. Why guarded: AnkiDroid users report mis-registered and unintended swipes (answer revealed by a swipe meant for rating) [W: forums.ankiweb.net "Gestures work when they shouldn't"], and children mis-swipe more.
- Rules: (1) Before reveal, swipe is disabled except tap/Show answer (avoids the Anki bug). (2) After reveal: swipe right >= 96px or velocity > .5px/ms = Good; swipe left = Again; up/down do nothing. Hard and Easy stay button/keys only. (3) Card follows the finger with `translateX(dx)` and `rotateZ(dx/40 deg)`, a quiet "Good 3d" / "Again 10m" label fades in at 40% opacity once |dx| > 48px; release below threshold springs back in 200ms `--ease`. (4) `touch-action: pan-y` on the card so vertical scroll still works; ignore starts within 24px of the screen edge (browser back-swipe). (5) A setting is NOT added; swipe is on by default after reveal and the buttons stay visible (a swipe-hint is not shown). (6) Rated by swipe also enables the Undo snackbar.

**Reduced motion (`prefers-reduced-motion: reduce`).** No 3D: faces cross-fade, 120ms opacity (front out, back in, stacked in the same grid cell, `transform:none`). Between cards: 120ms opacity only, no translate/rotate. No stagger, no press-scale, no haptic. Swipe drag still tracks the finger (it is direct manipulation) but without rotation, and the spring-back is instant. Keyboard and tap paths unchanged. Also provide an in-app "Reduce motion" follow of the OS setting only; do not add another toggle (D16).

**Perf guards.** `will-change: transform` only on the active card during animation (remove after `transitionend`); max one animating card; no `filter`/`blur`; test on a 4x CPU-throttled profile; keep animation JS under 1KB (class toggles, one `pointermove` handler).

---

## 5. Build next (ranked, max 8)

Ranked by (loop value x function risk) over effort. Items 1-3 are D0/D16/D17 fixes before any polish.

**1. Real, persisted card deck wired to notes (closes the loop).**
Files: `features/flashcards/FlashcardReview.tsx`, new `features/flashcards/deck.ts`, `features/notebook/notebookStore.ts`, `features/notebook/outlineOps.ts` (read-only use), `features/flashcards/scheduler.ts` (no change).
Acceptance: a card made in a note (`--`, `->`, `>>` or Make flashcard) appears in `/app/flashcards` after navigating there, with no reload; rating it persists state to `localStorage` key `vidya:cards:v1`; reload keeps due dates; fixture deck shown only when the user has zero cards, labelled "Sample cards"; the done screen says "Saved on this device". Deleting the note removes its cards (or suspends with undo). Typecheck + existing tests pass; add a unit test for `deck.ts` mapping node -> `Flashcard`.

**2. Per-topic and per-note review entry points.**
Files: `FlashcardReview.tsx` (read `?skill=`/`?doc=`), `features/learn/LearnHub.tsx` (Review link), `features/student/StudentPages.tsx` TopicPage (Cards tab -> in-page panel), `features/notebook/NotebookPage.tsx` (due chip).
Acceptance: Learn "Review (n due)" and Topic Cards open only that topic's cards; if 0 due the page says "Nothing due for <topic>" with one link to practise it; note header shows "N cards - M due" chip that opens the doc-scoped review; chip hidden at 0; works at 360px with no overflow.

**3. Flashcard flip + card transitions (section 4).**
Files: `FlashcardReview.tsx`, `apps/web/src/styles.css` (new `.flip*` rules, `--ease-flip`; remove dead `.review__*` rules if unused).
Acceptance: tap card, Show answer button, Space, Enter all flip in 420ms with perspective 1200px and `backface-visibility:hidden`; no layout jump between faces for a card with a KaTeX answer (check `backLatex`); both faces keyboard-reachable only when visible (`inert` on hidden face); Good/Easy exit right, Again/Hard exit left, next card fully readable <= 300ms; with OS reduced-motion on, only 120ms opacity fades occur (verify in DevTools emulation); no transform/opacity-only violations (Performance panel shows no layout shifts).

**4. Undo last rating + mobile swipe (guarded).**
Files: `FlashcardReview.tsx`, new `features/flashcards/useSwipe.ts`.
Acceptance: `Z` and the snackbar "Undo" restore the previous `CardState`, reverse `reviewed/again` counters and put the card back first in queue; swipe works only after reveal, thresholds 96px / .5px/ms, vertical scroll unaffected (`touch-action: pan-y`), edge swipes ignored, buttons remain visible and work; swipe never reveals an answer.

**5. Slash menu in the outliner (Notion `/`).**
Files: `features/notebook/Outliner.tsx`, new `features/notebook/SlashMenu.tsx`, `features/notebook/EditorToolbar.tsx` (drop "Add bullet"/"Make flashcard" on <768px, keep Undo/Redo), `outlineOps.ts`.
Acceptance: `/` on an empty row opens a filterable list of exactly the items that work (3 card kinds, heading, equation, todo; each creates the real node, no toasts); Up/Down/Enter/Esc work; 44px rows on touch; menu stays on screen at 360px and above the on-screen keyboard (use `visualViewport`); `role="listbox"` with active-descendant; undo (`Ctrl+Z`) reverses an insert in one step.

**6. Cloze cards `{{ }}` (maths fill-the-gap).**
Files: `outlineOps.ts` + `@vidya/contracts` node type (add optional `cloze`; coordinator OK for contracts change), `Outliner.tsx`, `deck.ts`, `FlashcardReview.tsx`.
Acceptance: typing `{{12}}` inside a line or selecting text and pressing `{` marks one blank; review front shows an 80px underlined blank, back reveals the value; single blank per card enforced with a clear inline message when a second is typed; works with KaTeX inline math; existing `--` cards unaffected; round-trips through `vidya:notebook:v1`.

**7. Card-from-selection in lesson notes/materials.**
Files: `features/student/StudentPages.tsx` (NotesPage), `features/materials/MaterialPage.tsx`, `notebookStore.ts`, new small `MakeCardSheet.tsx`.
Acceptance: selecting text in a lesson note shows a 36px "Make card" button above the selection (keyboard `Ctrl/Cmd+Shift+C`); the sheet has two labelled fields (front prefilled), Save creates a card in "From lessons" in My notes and it shows in review (item 1); Esc cancels; no behaviour on touch long-press conflicts (shown in a bottom bar on touch instead of floating).

**8. Cut/merge pass on Topic, Home and Review chrome (section 3).**
Files: `StudentPages.tsx` (TopicPage tabs, Notes inline), `HomeDashboard.tsx` (merge Review into Continue, default-hide "This week"), `FlashcardReview.tsx` (tools row -> "..." menu, remove Restart), `router.tsx` (`/app/syllabus` and `/app/tutor` redirects), `Shell.tsx` (role-preview out of palette).
Acceptance: Home -> any study action is still <= 2 taps; Topic tabs either render in-page content or no longer exist (no link-tabs); `/app/syllabus` redirects to `/app/learn`; Home shows at most 3 cards for a new user; no control remains whose only job is a toast; `typecheck` and web tests pass.

---

## 6. Sources and honesty notes
- Code facts: read this pass from `router.tsx`, `Shell.tsx`, `features/{learn,notebook,flashcards,practice,home,student}`. The Home/Topic tap counts assume bottom nav as in Shell.
- RemNote syntax [W]: https://help.remnote.com/en/articles/6025481-creating-flashcards , https://help.remnote.com/en/articles/6751778-creating-concept-descriptor-flashcards (the `;;` behaviour is described inconsistently between help pages; I recommend not copying it).
- Anki/AnkiDroid swipes and gesture-misfire reports [W]: https://forums.ankiweb.net/t/gestures-work-when-they-shouldnt/67535 , https://forums.ankiweb.net/t/new-study-screen-official-thread/67394 ; AnkiDroid flip-animation toggle NOT verified.
- Notion slash menu, toggle, callout behaviours: from memory - unverified (no web fetch of Notion docs this pass); specs above are original implementation choices, not copies of Notion's numbers.
- Flip numbers (420ms, perspective 1200px, 96px swipe) are design recommendations to be validated on a real 360px mid-range Android; they are not sourced from competitors.
- India usage claim ("flashcards not actively used") is the operator's statement, not verified here; the spec therefore keeps review a quiet secondary surface (one Review link, no streak or badge pressure) while making the card interaction itself excellent.
