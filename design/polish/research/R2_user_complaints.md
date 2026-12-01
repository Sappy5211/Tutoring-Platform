# R2 - What users complain about in study / notes apps (and what VIDYA should do)

Date: 2026-12. Researcher: R2.

## Method and honest limits
- WebSearch (standard mode) across 12 queries; WebFetch of primary pages was BLOCKED by the session network allowlist (khanacademy support, ankiweb forums, androidauthority, toolguide). So nothing below was read at the primary page.
- Reddit, Google Play and r/JEENEETards were NOT reachable via search (zero Reddit hits). Evidence is Trustpilot, Capterra/G2, App Store, Khan/Anki official forums, petitions, blogs.
- Quotes are the short phrases the search tool relayed from those pages. Treat as secondary-source quotes, not verified verbatim. Where I have no quote I say so. Frequency signals are qualitative (High/Med/Low = how often the theme recurred across results), not counts.
- Unverified: the Quizlet "v10.36 / May 2026" paywall story (one market-intel site) and Notion offline cache hours (competitor blog).
- Most Indian-edtech evidence is about sales conduct (BYJU'S) rather than UI; PW/Vedantu/Doubtnut UI evidence is thin. Recommend a follow-up pass once Reddit/Play Store are allowed.

## Themes

### 1. Paywalls and upsells interrupting study
Frequency: HIGH. Products: Quizlet, Duolingo, Brilliant, Doubtnut (ads), BYJU'S.
- Quizlet free users capped at "5 rounds of Learn mode per set"; reviewer: "ads every 3 minutes". https://uk.trustpilot.com/review/www.quizlet.com?page=8 ; https://pawebpage.com/3269/opinions/quizlets-paywall-proves-that-students-are-its-last-priority
- Brilliant: free users get only 2 lesson "keys" a day; "if you're not premium you can't jump ahead in the lesson plan". https://au.trustpilot.com/review/brilliant.org?page=3 ; https://www.change.org/p/improve-accessibility-to-brilliant-app ; https://grand-screen.com/apps/brilliant-learn-by-doing/reviews/
- Duolingo hearts-to-energy (July 2025): energy "depletes with every exercise" rather than on mistakes; petition to restore hearts. https://www.change.org/p/duolingo-hearts-not-energy ; https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/
- Billing surprise: Brilliant "$180 fee ... without being notified after a free trial"; Quizlet trial charged after cancellation. https://ca.trustpilot.com/review/brilliant.org?page=3
Rule: Never gate or interrupt a question mid-session. No ads, no timers, no "energy". Any upsell lives only on a calm settings/plan page, never inside a lesson. Show what is free in plain words.

### 2. Slowness and heavy mobile apps
Frequency: HIGH. Products: Notion, RemNote, Vedantu, PW.
- Notion: mobile app "a bit clunky and slow compared to using it on my laptop"; "rarely loads on my iPhone". https://www.capterra.com/p/186596/Notion/reviews/?page=7 ; https://apps.apple.com/ug/app/id1232780281?l=en-gb
- RemNote: reviewer switched to Obsidian "because of the sluggishness of RemNote's iPhone app". https://www.g2.com/products/remnote
- Vedantu: "app lags badly and takes minutes to load" (Quash analysis of ~1,200 reviews). https://quashbugs.com/release-health/vedantu
- PW: crashes during live classes and missing quality options in some live classes. https://kimola.com/reports/unlock-insights-physics-wallah-app-user-feedback-report-app-store-in-156485 ; https://www.g2.com/products/physicswallah/reviews
Rule: Performance is a feature. Budget: first lesson interactive in under 3 s on a mid-range Android on 3G-class throttling; skeleton screens (no spinners-only); no layout shift; virtualise long lists; ship text-first with optional heavy media.

### 3. Weak offline / patchy-network behaviour
Frequency: MED-HIGH (Notion most cited). Products: Notion, Vedantu, PW.
- Notion: lack of a proper offline mode is "the biggest issue" (Capterra); offline editing limited to already-opened pages (vendor blog, unverified). https://www.capterra.com/p/186596/Notion/reviews?page=22 ; https://affine.pro/blog/notion-offline
- Live-class video without a quality selector fails on weak links (PW G2 review above).
Rule: Offline-first for the current chapter: cache the lesson, questions and the student's own notes; queue writes and show a quiet "saved on this device" state. Always offer a low-data mode. Never show a blank page on a failed fetch; show last-known content plus a retry.

### 4. Clutter, steep learning curve, onboarding friction
Frequency: HIGH. Products: Anki, RemNote, Notion.
- Anki: "cluttered and confusing", "20-45 minutes to find simple features"; no built-in tutorial. https://forums.ankiweb.net/t/suggestion-improve-ankimobile-s-interface-design/67315.md ; https://forums.ankiweb.net/t/revisiting-onboarding-decks-and-tutorials/43692?page=5
- RemNote: "not an app you can grasp in 10 minutes"; initial guidelines covered "only a small part of the app"; "overkill" for simple notes. https://toolguide.io/?p=4491 ; https://www.producthunt.com/products/remnote/reviews?page=2
- Notion setup-as-procrastination (anecdote): "Not one of them survived contact with my actual daily life." https://medium.com/@explrerhere/why-your-notion-setup-always-fails-fix-this-first-ea057ec65618
Rule: Zero-setup. A student opens the app and sees exactly one next thing. No blank canvas, no databases to configure. Progressive disclosure: advanced controls are hidden until used twice. Onboarding = at most 3 taps to first question, taught by doing.

### 5. Confusing navigation and redesign churn
Frequency: MED. Products: Khan Academy (late 2025 redesign), Anki.
- Khan: "courses are harder to find than settings"; new look feels "like a game for two-year-olds"; Khanmigo panel takes "a third of my screen and can't be removed". https://support.khanacademy.org/hc/hy/community/posts/45939705133837-New-update-is-terrible
- Khan removed Discussions, Levels, Avatars, Badges, Energy Points; users noticed. https://support.khanacademy.org/hc/es/articles/46056261189773
- Anki: many users "furious" over UI changes (forum claim; counter-view says long-time users prefer old UI). https://forums.ankiweb.net/t/new-study-screen-official-thread/67394?page=7
Rule: Five fixed destinations, same place always. Primary content (course/lesson) must be reachable faster than settings. Any assistant panel (Ask VIDYA) is dismissible, never docks permanently, never takes more than a bottom sheet. Do not remove user-visible things without a migration note.

### 6. Gamification and notification pressure
Frequency: MED-HIGH (Duolingo). Products: Duolingo, Khan (inverse: too childish).
- Duolingo: guilt-style streak notifications (Trustpilot); a 700+ day streak user quit over energy. https://uk.trustpilot.com/review/duolingo.com?page=5 ; https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/
- PCWorld: unlimited hearts "take the stakes out" - paid tier made learning easier, which was "the problem". https://www.pcworld.com/article/2924235/duolingo-got-easier-when-i-paid-for-it-that-was-the-problem.html
- Khan users disliked the childish redesign (theme 5). Kids 11-14 resent being patronised.
Rule: No streak-loss guilt, no mascot nagging, no confetti. Progress = quiet mastery bands. At most one opt-in daily reminder, written neutrally, parent-visible. Celebration is a single understated line.

### 7. Aggressive sales behaviour and trust (India)
Frequency: HIGH for BYJU'S (reputational). Products: BYJU'S, other edtech.
- BYJU'S Trustpilot 1.5/5 over 271 reviews; "persistent and disrespectful" calls; BBC: cold calls meant to make parents think child will fall behind. https://ca.trustpilot.com/review/byjus.com?page=7 ; https://www.thenewsminute.com/atom/bbc-report-questions-byju-s-meteoric-rise-india-158499
- Rest of World: sales teams follow up after free trial. https://restofworld.org/2022/indias-edtech-startups-fail-to-regulate-themselves/
Rule: Parent-facing trust is a design surface. No phone-number gates before value. No fear-based copy ("your child will fall behind"). Plain progress summaries for parents, with data and deletion controls.

### 8. Distraction and tool-tinkering
Frequency: LOW-MED, evidence thin. Products: Notion.
- Template market sells "overcome procrastination" with cute dashboards, which suggests the tool itself is the distraction (seller pitches, not user data). https://learningwithangie.gumroad.com/l/all-in-one-student-notion-dashboard
Rule: No customisation rabbit holes. Limited, opinionated layouts. Study view hides everything but the question, hint and one action; no feed, no social, no badges while answering.

### 9. Math input pain on phones
Frequency: UNVERIFIED signal. Products: all text-based tools. Several keyboard apps are marketed on this exact pain ("Struggling to type math symbols on your phone?"), but I found no direct student complaint. https://apps.apple.com/us/app/id6757350527 ; https://apps.apple.com/PH/app/id1387782884
Rule: Never require LaTeX. Provide a purpose-built numeric/fraction keypad (a/b, exponent, root, pi, negative, decimal) as the answer input, and prefer tap-to-choose steps over free typing for Class 6-8. Large keys (min 48 px).

### 10. Small touch targets, dark mode, accessibility
Frequency: LOW evidence in this pass (none found in results). From memory - unverified: small tap targets and poor dark-mode contrast are common in Anki/AnkiDroid themes. Treated as a baseline rule rather than a researched finding.
Rule: 48 px minimum targets with spacing; dark mode is a first-class designed theme (not inverted), tested for night reading; respect reduced motion; avoid pure white-on-black glare.

### 11. Support, refunds and billing transparency
Frequency: MED. Products: Brilliant, Quizlet, Anki ("I want a refund" thread: https://forums.ankiweb.net/t/i-want-a-refund/74345). Rule: show price and renewal date before any commitment; one-tap cancel; no dark patterns.

## Top 10 rules for VIDYA
1. Never interrupt an active question with an ad, upsell, timer or modal. (Themes 1, 6)
2. First interactive question in 3 taps and under 3 s on a mid-range Android; skeletons, no layout shift. (2, 4)
3. Offline-first for the current chapter and the student's notes, with a low-data mode and last-known content on failure. (3)
4. Zero setup: one clear "next thing" on Home; no blank canvases or configuration. (4, 8)
5. Five fixed destinations; lessons reachable faster than settings; never move or remove things silently. (5)
6. Ask VIDYA is a dismissible bottom sheet, never a permanent panel. (5)
7. No streak-guilt, mascots, confetti or energy; quiet mastery bands; at most one opt-in neutral reminder. (6)
8. Tone for 11-14: serious and respectful, not babyish and not corporate. (5, 6)
9. Math answer input via a built-in numeric/fraction keypad, no LaTeX, 48 px keys. (9, 10)
10. Parent trust surface: no fear copy, no phone gate, transparent plan/price/cancel, clear progress summary. (7, 11)

## Gaps nobody fills well (VIDYA could own)
- A calm, distraction-free study surface for Indian school curricula with the question as the only focus (Khan is redesigning toward busier; Duolingo toward pressure).
- True offline / low-bandwidth lesson packs per chapter for budget Android (Notion, Vedantu, PW weak).
- Child-appropriate (11-14) tone: neither toy (Khan redesign critique) nor adult dashboard (Notion/RemNote).
- Mobile-native math entry for Class 6-8 (keypad plus tap-to-build steps).
- Parent view that builds trust rather than sales pressure (counter-BYJU'S).
- Notes that connect directly to practice/review without Notion-style setup or RemNote-style learning curve.
- Honest free tier: full core learning free with no daily key caps.

## Follow-ups
- Allow reddit.com, play.google.com, support.khanacademy.org, forums.ankiweb.net so a second pass can capture verbatim 2024-26 quotes, r/JEENEETards on PW/Vedantu, and dark-mode/touch-target complaints.
