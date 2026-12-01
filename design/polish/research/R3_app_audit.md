# R3 — Current-app audit

Method: viewed all 360/1280 light baselines, dark for home/learn/practice/topic, plus axe in report.json. Known items (`--muted` contrast, 360px overflow on topic/notebook/settings) excluded. Screenshots are full-page captures, so the fixed bottom nav and FAB appear mid-page; I treat that as a capture artefact except where noted.
Severity: P0 broken, P1 hurts study focus/usability, P2 polish.

## Cross-cutting (fix once)

| # | Problem | Sev | Where / fix |
|---|---|---|---|
| X1 | **Primary buttons render dark text on dark green in light theme** (Start, Practise now, Show answer, Sign in, Save changes, View times, Show me, New assignment...). Root cause: unlayered `button { color: inherit }` (styles.css ~L78) beats Tailwind v4 layered `text-white` in `Button` (packages/ui/src/index.tsx L16). Contrast is about 2.5:1 on the single most important control. Dark theme only works because `.ui-button--primary` has an override. | P0 | styles.css base reset: wrap resets in `@layer base` or delete `button{color:inherit}` / `a{color:inherit}`; add `--primary-ink` token. Check `<a>` buttons too. |
| X2 | **Dev copy shipped**: "Everything shown here comes from the typed fixture repository." on Progress, Settings, Parent, Author. Plus "Mock workspace · all systems safe" in the sidebar footer on every screen. | P1 | features/SurfacePage.tsx L78 (generic `SurfacePage` used for Progress/Settings/parent/author); Shell.tsx sidebar footer. Remove or replace with real subtitle. |
| X3 | **Generic SurfacePage looks unfinished**: identical "Overview" card with three-dot menu, a grey check-circle icon on every row, and no real content. Used for Progress, Settings, Parent overview, Author library. The check icon implies completion and is meaningless. | P1 | SurfacePage.tsx. Replace icon tile with band dot or nothing; drop the `...` menu unless wired. |
| X4 | **Kicker style overused**: tiny uppercase tracking-wide labels on nearly every card ("TODAY", "UPCOMING EXAMS", "THIS WEEK", "MASTERY"...). 41 `uppercase` usages. They are noise and mostly fail contrast (axe flags `uppercase` text at 360). | P2 | Reduce to sentence-case 13px ink-soft; keep one kicker per page at most. |
| X5 | **Eyebrow colours inconsistent**: some pages use a green eyebrow ("Learning insight", "Account", "Exams, learning..."), others a grey uppercase one ("CLASS 7 · CBSE MATHEMATICS", "KNOWLEDGE MAP"), Home uses "Home · your dashboard". Third type of metadata voice. | P2 | One PageHeader component in packages/ui (eyebrow optional, title, subtitle, action). |
| X6 | **No shared page header / inconsistent page gutters**: Home/Learn/Graph start at y=110, Progress/Settings/Calendar/Author at y=155 with extra top padding and 308px left margin vs 284px. Titles and subtitle widths differ. Action button sits baseline-aligned oddly (Progress, Settings: button floats beside subtitle). | P2 | Same PageHeader; common `max-w` + padding in Shell main. |
| X7 | **Radius/size drift**: `rounded-[10px]` x55, `[8px]` x34, `[16px]` x19, `[12px]` x13, `[14px]`, `[9px]`, `[6px]`, `[4px]`. Brief says controls 10, containers 16. 313 arbitrary `text-[10-13px]` sizes. Legacy CSS classes (`.ui-button` 12px radius, `.topic-hero` 26px radius) coexist with Tailwind. | P2 | Tokens `--radius-control/container` already exist in `@theme`: use `rounded-control`/`rounded-container`; add type scale tokens (`text-meta` 12/13, `text-body` 15). |
| X8 | **Touch targets < 44px on mobile**: topbar icon buttons 38-40px, filter chips (Calendar All/Exam), practice question chips 34px, calendar "Month" select ~36px, flashcard text actions ~36px, graph zoom buttons ~32px, "..." overflow button ~32px, hamburger 40px. `.ui-button` min-height 42px. | P1 | `.ui-button` / `Button` md min-h 44px on touch; `.icon-button` 44px at <=760px. |
| X9 | **Topbar clipped at 360px**: right-hand control (Ask VIDYA / role switcher) is cut off at the right edge ("(" or "Ask VID" visible); on topic/notebook/settings it is the horizontal-overflow culprit (known), on others it is clipped. | P1 | Shell.tsx topbar; hide label below 400px, keep icon only. |
| X10 | **Floating Ask VIDYA FAB** (black pill, shadow, 42px tall) is the heaviest object on every mobile screen; sits over content right edge (covers "Set an exam" button, practice item subtitle, teacher card). Black pill competes with the single primary action; brief says near-monochrome. | P1 | styles.css `.ai-fab` (L159). Make it 48px icon-only circle in surface/line style, or collapse on scroll; add bottom padding to content so it never covers the last row. |
| X11 | **Bottom nav centre "Learn" button** is a raised filled green circle with shadow, while Home etc. are tiny 11px labels. Second saturated accent on every screen next to page primary button; competes (e.g. Home shows two green fills). Labels are about 10-11px. | P1 | styles.css `.bottom-nav__primary`; Shell.tsx L302. Flatten to active-tint like others. |
| X12 | **Heading focus ring visible on load** (onboarding h1 shows a boxed focus outline, both widths). Programmatic focus on h1 should use `outline: none` or `:focus-visible` only for keyboard. | P2 | SignInPage/onboarding step heading `tabIndex=-1` + `focus()`. |
| X13 | **Shadows at rest**: primary button box-shadow, question-card shadow, math keys `0 2px 0` shadow, bottom nav FAB. Brief says shadows only on floating layers. | P2 | styles.css L87, L123+. |
| X14 | **Card-on-card density**: nearly every block is a bordered rounded card (Home has 6; Learn nests bordered tiles inside a bordered card inside page; Calendar card inside page). Uniform cards = no hierarchy. | P2 | Home/Learn: drop outer border on groups, use dividers/whitespace. |
| X15 | **Axe colour-contrast** serious on every route (5-38 nodes). Besides `--muted`: `.rounded-[6px]` chips (band pills `developing`/`secure` text on soft bg), `--faint` placeholder/meta, primary button (X1), disabled primary (opacity .55). | P1 | Tokens: darken `--faint`/placeholder, `--developing` text; use ink-soft for chips. |
| X16 | **Fixture data inconsistencies visible to a student**: Fractions and Decimals is 48% on Learn but "Secure 71%" on its own topic page; Home says "No exam scheduled" while Calendar shows an exam on 24 Sep and "Exam pacing is active"; Materials show Class 5 content for a Class 7 student; Progress shows "+14%" as a progress value beside percentages. Looks broken even if mock. | P1 | Fixture repo (apps/web/src/lib/services.ts); HomeDashboard exam card should read the same source as CalendarPage. |
| X17 | **Sidebar is not full-height** in full-page shots (ends at 860px; background gap below) in both themes. Likely viewport-height sticky; verify when page is taller than viewport. | P2 | Shell.tsx sidebar/`.sidebar` min-height. |

## Per-route

### /app/home (HomeDashboard.tsx)
| Sev | Problem | Where |
|---|---|---|
| P0 | Start button dark-on-green (X1). | HomeDashboard "Today" card |
| P1 | Page title "Aarav's week at a glance" is a dashboard header; the only study action (Today / Start) is below it with similar weight to 5 other cards. Cards for Streak, Review queue (12 cards) and Today (2 cards) contradict each other: "2 review cards waiting" vs "12 cards due". | HomeDashboard.tsx |
| P1 | Empty "Upcoming exams" card takes the tallest slot on mobile (about 300px) for a no-data state; button hidden under FAB. | HomeDashboard exam card |
| P2 | 360: "THIS WEEK" strip is non-interactive and filler; Streak card has big empty space; flame icon grey vs orange semantics. | HomeDashboard |
| P2 | 1280: right column Exams card ends short; grid has hole bottom-right; cards unequal heights. | HomeDashboard grid |
| P2 | Mastery ring is amber (developing) at 68% while band legend says secure >= 70; the ring colour does not match the bars. Three coloured bars + coloured ring = accent noise on Home. | HomeDashboard mastery card |
| P2 | Dark: fine. Primary tint is mint, OK. | |

### /app/learn (LearnHub.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | "Continue where you left off" card is the right hero but nests three bordered tiles (Read/Practice/Review) with icon tile + arrow each, 118px tall; on 360 they stack and push the syllabus about 700px down. Compact to one row of text links. | LearnHub.tsx continue card |
| P1 | Red "Needs work" pill + red progress bar at top of the hub: first colour a student sees is red/negative. Calm thesis says band colour only as small marker. | LearnHub.tsx |
| P2 | Mastery pills (31%, 48%...) in 4 colours across 8 rows: noisy; colour AND % both shown. Pill text contrast fails on amber/green soft. Use a dot + muted %. | LearnHub topic rows |
| P2 | "01 / 02" oversized grey numerals plus title plus "4 skills" - three type sizes in one header. Row title/subtitle left offsets differ by row (text starts at x=401/404/405: pill width varies). Align pill to fixed width. | LearnHub chapter header/rows |
| P2 | "Simple Equations" is under "Patterns and Space" (curriculum placement) and is highlighted with a different tint; highlight is not explained. | LearnHub |
| P2 | Subtitle copy is long ("Read the note, try it, then review the cards it makes - one topic at a time"). | LearnHub header |

### /app/topic/g6-s4 (StudentPages.tsx, TopicPage ~L404)
| Sev | Problem | Where |
|---|---|---|
| P0 | "Practise now" dark-on-green (X1). | StudentPages.tsx L404 |
| P1 | 360: hero stacks 3 actions (Practise now, Ask VIDYA, "...") plus a 112px progress ring: about 540px of screen before content. "..." button 32px, unlabeled. | StudentPages.tsx topic hero |
| P1 | Tabs row (Notes/Practice/Flashcards/Ask AI) is clipped at 360 ("Ask AI" cut) and causes the known overflow; no scroll affordance. | topic tabs |
| P1 | Lesson content is three one-line placeholders ("Three ideas, one connected method") with the same generic description as the Learn card ("Build confidence with..."): looks like placeholder. "Notes" tab contains no note. | topic Notes tab |
| P2 | Hero tags "Maths" (grey) and "Secure" (green) tiny; "Secure 71%" conflicts with Learn (X16). Ask VIDYA appears 3 times on this screen (topbar, hero, FAB, plus "Open focused tutor"). | |
| P2 | `.topic-hero` still uses legacy 26px radius + gradient background (not near-monochrome). | styles.css L119 |

### /app/notebook (features/materials/MaterialPage.tsx, notebook/NotebookIndex.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | 360: row subtitles ("Class 5 Mathematics > Large Numbers and Place Value") run off the right edge, clipped, causing the known overflow; no truncation. | NotebookIndex row |
| P1 | Facet chips scroll off ("Docu...", chevron) with no visible scroll cue; at 1280 "Ta..." (Tags) is cut by the sort button. | NotebookIndex facets |
| P1 | Title is "Materials" while nav calls it Learn/Notebook; Class 5 content for a Class 7 student (X16). | |
| P2 | "1 cards" - no pluralisation. Right-aligned count in faint grey, low contrast. | NotebookIndex row |
| P2 | "Upload PDF" + "Create" both at top; Create green-dark text (X1). Search box and facets use different radii/heights (search 40px, chips 36px, sort 36px). | |
| P2 | Row icons are identical grey tiles; no hover-reveal actions per brief. | |

### /app/practice (PracticePage.tsx)
| Sev | Problem | Where |
|---|---|---|
| P0 | Current question chip is a solid black (light) / white (dark) square with **no visible number** (text colour equals fill). Student cannot tell which question they are on. | `.question-tabs button.current`, styles.css L123 |
| P1 | 360: bottom-sheet math keyboard covers the "Check answer" button and attempt text; student must scroll behind a fixed keyboard. Keyboard is a 4-row shadowed grid taking >40% of the screen. | `.math-keyboard`, styles.css L160 |
| P1 | "Check answer" disabled state is a pale green with low-contrast label (opacity .55 on already dark-text button). | PracticePage |
| P1 | Page header is crowded on 360: "x" + progress + "Later" while the global topbar is still visible above it (two stacked headers, 62+67px). Study focus: hide global chrome in practice. | PracticePage header, Shell |
| P2 | 1280: "Read notes" / "Ask VIDYA" secondary actions sit in the card header at equal weight to the question title; 0% complete text 12px muted. Card has shadow at rest (X13). | |
| P2 | Content is nicely sparse and the best screen in the app; keep. | |

### /app/flashcards (FlashcardReview.tsx)
| Sev | Problem | Where |
|---|---|---|
| P0 | "Show answer" dark-on-green (X1); the key hint chip "Space" is faint on green and meaningless on mobile. | FlashcardReview.tsx L216 |
| P1 | 360: counters "6 new / 0 learning / 0 review" wrap onto two lines beside the back arrow; "MASTERY" label unexplained and truncated against the edge. Three coloured pills (green/amber/grey) are noise. | FlashcardReview header |
| P1 | Three text actions below card (Bury, Ask, Restart) are about 36px tall and stacked at 360 with no separation; "Restart session" is destructive and equal weight to others. | |
| P2 | Empty lower half of screen; card height is small. Footnote at 1280 ("Cards from the same note are held back") is 11px faint, absent at 360. | |

### /app/progress (SurfacePage.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | Dev copy (X2), meaningless check icons (X3). Row values mix "+14%", "62%", "41%": different units in one column. Bars are 220px fixed at 1280 leaving a wide empty middle. | SurfacePage list |
| P1 | "View weekly report" CTA is the primary action above stats but unrelated to the student's next action; X1 contrast. Weak: a Progress page that shows only 3 skills and 3 stat tiles. | |
| P2 | 360: stat tiles 2+1 orphan (third tile alone, half width). "68%" in green while "34" / "4h 20m" ink: colour inconsistent. | |

### /app/graph (GraphPage.tsx, graph/ControlPanel.tsx, BrainGraph.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | Copy says "Hover to light up ... double-click to zoom" - not possible on touch (target users). | GraphPage.tsx L66 |
| P1 | 360: header, suggestion card, filter card, then the graph: the graph (the point of the page) starts about 850px down; "Clear focus", "Freeze", "Layout forces" are advanced controls shown at rest. Hide behind a "Settings" disclosure. | ControlPanel.tsx |
| P1 | Node label "Percentages" is clipped at the canvas edge in both widths; many nodes faded/ghosted, light pastel pairs hard to read (non-text contrast); no node labels at rest. | BrainGraph.tsx |
| P2 | Zoom buttons 32px, overlap bottom-right node; "Practise Percentages" button X1. Selected-skill panel at 1280 has big empty lower half. | |

### /app/calendar (CalendarPage.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | Month grid: day-of-week headers are not aligned with the day numbers (header "Mon" at x=403, date "7" at x=364) and event dots sit left of the number, not under it; cells are about 120px tall at 1280 and empty. Looks broken. | CalendarPage month grid |
| P1 | 360: native `<select>` "Month" next to Add event; filter chips scroll off ("Assignment" then cut), selected-day panel is below the fold with big empty state. | CalendarPage toolbar |
| P2 | 4 view buttons + 5 filter chips + add + prev/next/today = 12 controls above the grid. Dot colours (red/amber/green/primary) add a 4-colour code. | |
| P2 | Empty state ("No events yet") is honest but takes 280px; selected cell border + filled day circle double-mark "1". | |

### /app/teachers (booking/TeacherBookingPage.tsx, StudentPages)
| Sev | Problem | Where |
|---|---|---|
| P1 | Every card has its own dark-green CTA ("View times", "View profile", "View profile"): three primaries at once; copy differs between cards for the same action (X1 too). | teacher card |
| P1 | "From Rs 599" in a green pill with no context; avatar initials (no photos) while teacher dashboard uses photo avatar. | |
| P2 | Star rating chip + avatar on separate rows wastes vertical space; at 1280 the third card is orphaned on row 2. "Next available" label 11px faint. | |

### /app/settings (SurfacePage.tsx)
| Sev | Problem | Where |
|---|---|---|
| P0 | **Settings are read-only text**: Appearance "System", Language "English", Grade "Class 7", Notifications "On" are not controls; "Save changes" does nothing. Violates "every control does something"; theme choice exists only as the topbar moon. | SurfacePage settings config |
| P1 | 360: values (System/English/Class 7/On) are pushed outside the card to the right (known overflow) and clipped. | |
| P2 | Dev copy (X2). | |

### /signin, /onboarding (auth/SignInPage.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | Onboarding progress bar is **red** (needs-work colour) at step 1 of 6: reads as an error. Use primary or ink. | SignInPage onboarding step bar |
| P1 | Sign-in button X1. Placeholder text and "OR CONTINUE WITH" fail contrast (axe 5 nodes). Reset password is bold ink next to a muted checkbox: inconsistent. | |
| P2 | Heading focus box (X12). 1280 onboarding is a narrow centred column with huge whitespace: fine. | |
| P2 | Sign-in 1280 right panel: blurred pastel gradient + grid + quote card is the most decorative thing in the app and is off-thesis (not monochrome). Hidden at 360 (good). | SignInPage |

### /parent/overview, /teacher/dashboard, /author/library (role/RolePages.tsx)
| Sev | Problem | Where |
|---|---|---|
| P1 | Teacher: "New assignment" button text wraps to two lines and overflows the 40px button at 1280 (and X1 contrast), next to a profile chip with wrapped "Classes 5-8". | RolePages.tsx L642 |
| P1 | Teacher 360: table columns collapse so assignment titles wrap one word per line ("Solving / simple / equations") and the Mastery and Action columns disappear; table is not responsive. | RolePages.tsx assignments table |
| P1 | Teacher "Assignments" card has about 180px blank bottom at 1280 (matched to the sidebar card height). Stat strip: three uppercase labels + numbers fine. | |
| P1 | Parent: SurfacePage dev copy; "Weekly goal 4/5 days" in green, orphan 2+1 tiles; "Consent and privacy" row title overlapped by nav in capture (artefact). | |
| P2 | Author: Overview card same SurfacePage placeholder; status chips (Published/In review/Draft) are 3 colours with no actions. Role-specific screens have no mobile-optimised layouts. | |

## Highest-leverage fixes (order)
1. X1 button colour (layer reset) - one line, fixes 12+ screens.
2. Practice current-question chip number.
3. SurfacePage: remove dev copy/icons; make Settings real (theme/language controls).
4. Touch-target + topbar clipping at 360 (X8, X9).
5. FAB + bottom-nav primary flattening (X10, X11).
6. Shared PageHeader + type/radius tokens (X5-X7).
7. Fixture consistency (X16).
