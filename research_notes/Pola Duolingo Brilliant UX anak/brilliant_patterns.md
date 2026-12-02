# Brilliant.org product patterns and mechanics: learner flow, lesson structure, gamification (state as of Dec 2026)

Reading notes for the report writer:

- **Source labels.** `[P]` = primary (Brilliant's own site, help center, blog). `[3P]` = third-party observation (teardown, review, vendor case study). `[3P-snippet]` = seen only in a search-result summary, page itself not read. Treat `[3P]` items as observations of one capture, not as rules.
- **2026 terminology shift.** Brilliant's current help center calls a course a **"topic"** and a lesson a **"concept"**, grouped into **"units"** inside **"Learning Paths"**. Older sources (and most reviews) still say course / level / lesson. Both vocabularies appear below; they refer to the same hierarchy.
- **Biggest 2026 change.** On May 29, 2026 Brilliant launched **Koji**, an on-screen AI tutor character, and rebuilt help/assessment flows around it. Teardown captures that show no Koji are therefore pre-May-2026 and are marked historical where relevant.
- **Scope.** Mechanisms only. No copy, illustration, colour or brand detail is recorded for reuse.

---

## 1. Onboarding: what a new user sees before the first lesson

### Takeaway
Onboarding is a short tap-through questionnaire (about 11 screens in roughly 40 seconds in one recorded capture) that asks who you are, why you are learning, which topic, how many minutes a day, and your comfort level, then hits a sign-up wall and a free-trial paywall before the first real lesson. The first full interactive lesson was reached at about 2 minutes in that capture; teardown authors criticise putting both walls ahead of the core experience.

### Cited Findings
- [P] Official "getting started" order is: create an account (email, Google or Apple), browse free interactive concepts, optionally go Premium, learn interactively, then stay on track with a learning plan, personalised practice, streaks and notifications. — [Brilliant help: How do I get started](https://brilliant.org/help/using-brilliant/how-do-i-get-started-on-brilliant/)
- [P] The plan is "based on your current level" and "regular assessments adjust" it; Koji can assess current level and build a plan if the learner names what they want to learn or the class/exam they are preparing for. — [Brilliant help: How do I get started](https://brilliant.org/help/using-brilliant/how-do-i-get-started-on-brilliant/); [Brilliant help: Learning Paths](https://brilliant.org/help/features/what-are-learning-paths/)
- [3P] Recorded mobile flow (10:26 video, capture date not stated), screen by screen with timestamps: (1) welcome with Continue / Log in, 00:02; (2) persona selection, 00:05; (3) learning-goal selection from five options, 00:11; (4) motivational interstitial, 00:15; (5) topic pick from four cards, 00:17; (6) daily time commitment from four cards, 00:21; (7) in-app notification pre-prompt with Allow / No thanks, 00:25; (8) OS notification dialog, 00:28; (9) math comfort level from four cards, 00:30; (10) value-proposition screen, 00:34; (11) testimonial screen, 00:37; (12) account creation, 00:41 to 01:04; (13) paywall with trial terms on a vertical timeline, 01:04 to 01:36; (14) "building your plan" loading screen, 01:36 to 01:40; course recommendations and first lesson from about 02:00. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] The same site's summary counts "12 onboarding steps", describes the level check as using real math problems, a paywall offering a single annual plan with a 7-day free trial (timeline, testimonials, feature comparison table), native store checkout at 01:24, and a course recommendation at 01:41. — [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] Teardown critique: the flow is long and places a sign-up wall and a paywall before the user experiences the core product, which "could also lead to a significant drop-off"; the author suggests testing a full interactive lesson before the paywall, and says the recommendation screen should explain why that path was chosen. — [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] A review (updated June 10, 2026) says new users choose whether they are a student, professional, hobbyist or parent/teacher, and Brilliant selects courses for that choice. — [E-Student review](https://e-student.org/brilliant-org-review/)
- [P] Free trials are offered "only sometimes", only on annual plans and only to eligible users, and convert to an annual charge unless cancelled. — [Brilliant help: Premium](https://brilliant.org/help/pricing-and-plans/what-is-brilliant-premium-and-how-do-i-subscribe/)
- [3P] A review says the 7-day trial gives full access but requires a credit card. — [E-Student review](https://e-student.org/brilliant-org-review/)
- [3P] A landing-page audit says trial duration and card requirements are not visible until the sign-up flow. — [Landing Doctor teardown (search summary; full report paywalled)](https://landingdoctors.com/es/teardowns/brilliant-org)
- [P] Brilliant's separate free K-5 Practice library requires no account at all (Kindergarten and Grade 1 live, Grades 2-5 "coming soon"). — [Brilliant help: free vs Premium](https://brilliant.org/help/using-brilliant/what-can-i-learn-on-brilliant-without-a-premium-subscription/); [brilliant.org/llms.txt](https://brilliant.org/llms.txt)
- [3P] A 2024 reviewer noted a mismatch between kid-oriented wording/design and an adult-oriented onboarding. — [HackerNoon review, Aug 17, 2024](https://hackernoon.com/learning-programming-bewitched-by-brilliant-gamification-a-sort-of-product-review-of-brilliant)

### Inferences
- The questionnaire pattern is: one question per screen, 4 to 5 large tappable cards, no typing, with 2 to 3 non-question "reinforcement" screens interleaved (motivation, value proposition, testimonial). Every answer feeds a visible payoff: a "building your plan" loader, then a recommended path.
- The two ScreensDesign pages disagree on whether the level check is a self-report card ("comfort level from four cards") or actual math problems. The chapter list supports self-report in that capture; treat "real problems in onboarding" as unconfirmed.
- For a children-first product the adult funnel (sign-up wall plus paywall before any play) is the part not to copy. Brilliant's own K-5 Practice product drops the account requirement entirely, which suggests they reached the same conclusion for young learners.
- Time to first interactive problem: roughly 2 minutes in the capture, of which about 55 seconds was sign-up and paywall. Without those two walls the questionnaire alone takes about 40 seconds.

### Gaps
- No primary source lists the onboarding screens; all screen-level detail is from one undated third-party recording, probably pre-Koji (no tutor appears in it).
- Whether the web flow differs from mobile (for example a problem before sign-up) could not be verified. A second teardown (Embeddables) that reportedly says a quiz precedes the sign-up page returned 404.
- No published conversion or drop-off numbers for the onboarding.

---

## 2. Learning map / course path and home screen

### Takeaway
Content is a four-level hierarchy (Learning Path > topic/course > unit/level > concept/lesson) rendered as a visual path of nodes; the home screen centres on one "resume" card for the current topic plus streak and league widgets. Order is enforced inside a topic (concepts in sequence), and jumping ahead is a Premium feature that may require passing a unit check.

### Cited Findings
- [P] Learning Paths are guided sequences of topics ordered from core to advanced ideas; each topic contains concepts that mix explanations with practice problems; each concept ends in a skill check and each unit in a unit check. — [Brilliant help: Learning Paths](https://brilliant.org/help/features/what-are-learning-paths/)
- [P] Thirteen paths are listed, each with a level label: Math Foundations (Grades 4-7), Algebra Fundamentals (7-9), Intermediate Algebra (8-11), Advanced Algebra (11-12), Advanced Math, Programming & CS, Python, Data Analysis, Science, Logical Reasoning, Everyday Math, Technology, Mind-Bending Math. — [Brilliant help: Learning Paths](https://brilliant.org/help/features/what-are-learning-paths/)
- [P] Free users can start any topic but must complete concepts within a topic in sequence; Premium users can take topics in any order. — [Brilliant help: Learning Paths](https://brilliant.org/help/features/what-are-learning-paths/); partly contradicted by [Brilliant help: free vs Premium](https://brilliant.org/help/using-brilliant/what-can-i-learn-on-brilliant-without-a-premium-subscription/), which says free users must go through topics in order.
- [P] Premium "jump ahead" lets a learner skip ahead in a topic, but "unit checks may need to be passed first" and how far one can jump at once may be limited. — [Brilliant help: Premium](https://brilliant.org/help/pricing-and-plans/what-is-brilliant-premium-and-how-do-i-subscribe/)
- [P] The home page shows the current streak count, Streak Charges (drawn as batteries in the streaks section), and weekly XP in a Leagues section. — [Brilliant help: streak](https://brilliant.org/help/features/what-is-a-streak/); [Brilliant help: Streak Charge](https://brilliant.org/help/features/what-is-a-streak-charge/); [Brilliant help: XP](https://brilliant.org/help/features/what-is-xp/)
- [3P] Captured home dashboard: a weekly streak tracker, a single resume card for the current path (Foundational Math), and category chips. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] Captured navigation: a Courses tab with category filters (Math, Data, Computer Science, Science) and course grids opening into course path views; a "More" tab for account, profile, sound-effect and notification settings. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] Captured path sizes: Foundational Math path with 46 lessons on an isometric map; Logic course path with 28 lessons; the first lesson sat under "Solving Equations, Level 1" and opened via a lesson-intro modal. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] A "branching course path showing progress and next steps" appears right after onboarding. — [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] The 2023 redesign introduced colour-coded learning paths: nodes and connecting lines are animated state machines, each path's colour keyed to its topic, with multiple node types. — [Rive case study](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations)
- [3P] Agency deliverables for the path included lesson and challenge tiles, lesson-detail tooltips, a "Level Gameboard" for tracking lesson progress, progress trackers showing points earned, and a companion character that guides the learner to the next lesson; stated aim was "clear direction and progression" while preserving learner choice. — [ustwo case study](https://ustwo.com/work/brilliant)
- [P] Parents linked to a learner's account get a separate progress dashboard. — [brilliant.org/llms.txt](https://brilliant.org/llms.txt)

### Inferences
- Single primary action: the resume card on home (third-party capture) plus a tooltip/intro modal on the current path node. Tapping a node does not start the lesson directly; it opens a small detail tooltip/modal first, which is where the title and start button live.
- Lock logic is two-tier: strict sequence within a topic, open choice between topics. That keeps "nothing tested before taught" true locally while still letting a learner switch subject.
- The mix of node types (lesson tile vs challenge/practice tile vs level check) is how the map itself tells a learner whether the next step teaches or tests.
- Roughly 28 to 46 lessons per course in the capture implies levels of perhaps 5 to 10 lessons each, but no source gives lessons per level.

### Gaps
- No source describes how completed / current / locked nodes are visually differentiated, or the exact contents and order of the home top bar. Brilliant's help confirms only that streak count, charges and league XP are on home.
- No "energy" or "hearts/lives" mechanic is mentioned anywhere in Brilliant's current help center; I found no evidence one exists. The only daily cap is the free-tier concept limit (see section 6).
- No primary numbers for lessons per level or levels per course.

---

## 3. Structure of a single lesson ("learn by doing")

### Takeaway
A lesson is a linear sequence of small pages, each carrying one manageable idea, where a question or manipulable visual usually comes before the rule; explanation text is short and nearly every page asks the learner to do something. Since May 2026 the tutor character speaks first on every page to point out what changed, so the "teaching" is delivered as a prompt to notice something rather than as a block of text.

### Cited Findings
- [P] Each section covers one manageable idea, starts from the simplest useful case and adds complexity as understanding grows. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Problem first: Brilliant "often asks a question before presenting a procedure", so the attempt gives the explanation a purpose and reveals what the learner already knows; problem solving is "the center of the experience", not an exercise bolted on after an explanation. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Concrete to formal: learners start with diagrams, animations, computation and manipulable objects, then connect them to formal notation (examples given: dragging a tangent line to watch slope change, rearranging geometric pieces to see why a formula works). — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Questions, examples, feedback and direct instruction are interleaved so the learner keeps moving "without being handed the thinking". — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Most problems are interactive rather than multiple choice: type an expression on a custom math keyboard, drag pieces, or manipulate on-screen objects. A "Start over" control under the problem resets it to blank. With several answer boxes, the selected one is outlined; a correct box turns green with a checkmark. — [Brilliant help: interactives](https://brilliant.org/help/features/how-do-i-use-interactives-on-brilliant/)
- [P] Koji "speaks first by default at the start of every page", commenting on what changed since the last problem and what to watch for, without reading the instructions aloud; Koji can be muted, and small correct/incorrect feedback messages still show when muted. — [Brilliant help: How Koji works](https://brilliant.org/help/features/how-does-koji-work/); [Brilliant blog, May 29, 2026](https://blog.brilliant.org/a-world-class-tutor-in-every-home/)
- [P] Every lesson and interaction is built from code blocks, which is what lets the tutor see and manipulate the interactive. — [Brilliant blog, May 29, 2026](https://blog.brilliant.org/a-world-class-tutor-in-every-home/)
- [3P] A lesson opens with a short concept introduction of about 2 to 4 sentences, usually with an illustration or animation, followed immediately by a question; lessons contain about 10 to 25 problems, with follow-up problems increasing in complexity. — [SkillScouter review, updated Sep 29, 2026 (affiliate site)](https://skillscouter.com/brilliant-review-math-science-coding/)
- [3P] Lesson length is reported inconsistently within one review: 15 to 30 minutes in one section, 5 to 15 minutes in another. — [SkillScouter review](https://skillscouter.com/brilliant-review-math-science-coding/)
- [3P-snippet] Brilliant's marketing describes levelling up "in as little as 15 minutes a day". — [search summary citing Brilliant marketing / App Store listing](https://apps.apple.com/app/id913335252) (the current App Store description I read does not state a minutes figure)
- [3P] Captured lesson screens: a lesson-intro modal; problem pages with multiple-choice or numeric input, a Submit or Check button and a custom keypad; explanation screens with step-by-step reasoning plus "Back to problem" and "Continue" buttons; a "Review and reflect" screen before the lesson finishes. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] In the captured first lesson, variables were introduced through balance-scale weight puzzles before any algebraic notation, then bar models and expression evaluation followed. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/); [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] Before the animated tutor, early tutor versions "felt dry and clunky, with paragraphs of text and few visuals". — [Rive case study on Koji, June 2026](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive)

### Inferences
- Ratio of explanation to interaction: no source gives a number, but the pattern is close to "every page has an action". Pure-reading pages are limited to a 2 to 4 sentence intro and to optional explanation screens opened on demand. A fair working figure is 10 to 25 interactive steps per lesson with one short intro and one closing reflect screen.
- "Teach before quiz" in Brilliant's model does not mean "read before answering". It means the first questions are low-stakes, answerable by manipulating a concrete model, and unscored in spirit. The rule is stated only after the learner has produced the pattern. For a product that must teach a concept before quizzing it, the reusable mechanism is: concrete worked example the child can manipulate, then a guided question on the same example, then the named rule, then independent items.
- Bottom-bar pattern (from the capture): one primary button whose label changes with state (Check/Submit, then Continue), with an Explanation button appearing next to it after an answer.
- Page-level "what changed" narration is a cheap way to deliver instruction without adding reading load: one spoken or one-line prompt per page.

### Gaps
- No source describes the in-lesson top bar (close button, segmented vs continuous progress bar). I could not confirm labels such as "Why?" or "Show explanation"; the capture shows "Explanation", "Back to problem", "Continue", "Check"/"Submit".
- No primary figure for screens per lesson or minutes per lesson. The 10 to 25 problems and both time ranges come from one affiliate review.
- No data on words per screen beyond "2 to 4 sentences" for the intro.

---

## 4. Correct / incorrect feedback and layered help

### Takeaway
Wrong answers carry no penalty in the lesson itself: the learner sees a brief incorrect banner, can retry or open an explanation, and since 2026 the tutor responds to the specific wrong attempt with a smaller question or a highlight rather than the answer. Help is layered from lightest to heaviest: inline right/wrong signal, tutor nudge, step-by-step explanation screen, then review concepts added to the plan.

### Cited Findings
- [P] Problems respond "while the learner's reasoning is still fresh" so they can revise instead of just seeing a mark; feedback is framed around three questions: "Where am I going? How am I doing? What should I try next?" — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Learners "can experiment, see what changed, and try again". — [How Brilliant teaches math (as quoted in search summary)](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] After a wrong answer Koji can see the attempted answer and pinpoint the misunderstanding; it can highlight part of a diagram, sketch on the screen, annotate a graph, ask a smaller question or break the problem into steps, or offer another explanation. — [Brilliant help: How Koji works](https://brilliant.org/help/features/how-does-koji-work/); [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Koji "never, ever just hands you the answer"; the stated aim is to avoid dependence. — [Brilliant help: How Koji works](https://brilliant.org/help/features/how-does-koji-work/)
- [P] Support is heavier while an idea is new and recedes during independent practice and knowledge checks. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/); [Brilliant blog, May 29, 2026](https://blog.brilliant.org/a-world-class-tutor-in-every-home/)
- [P] Koji is "a tool, not a guarantee": learners can ask for a different approach or return to prerequisites. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [3P] Captured wrong-answer state: an incorrect-answer feedback banner with an "Explanation" button and a "Continue" button; the explanation screen has step-by-step reasoning and a "Back to problem" button; an interactive explanation appeared after a wrong answer at 02:43. A "Report a problem" modal is also reachable. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/); [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] A hint "nudges you toward the right reasoning without giving the answer". — [SkillScouter review](https://skillscouter.com/brilliant-review-math-science-coding/)
- [3P] Agency work added in-lesson flourishes for correct answers and encouragement when learners struggle. — [ustwo case study](https://ustwo.com/work/brilliant)
- [3P] The tutor character "reacts differently depending on whether you breezed through a problem or fought for it", and does a flip when a lesson is finished with everything correct. — [Rive case study on Koji](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive)
- [3P] In testing with students, the character made them more comfortable asking "dumb" questions, more willing to explain reasoning aloud, and more likely to celebrate wins. An 11-year-old tester singled out the all-correct flip. — [Rive case study on Koji](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive)
- [3P-snippet, historical] An older Brilliant help article reportedly granted +5 bonus XP for answering more than half of a lesson's questions correctly on the first attempt. — [legacy Leagues FAQ, now redirected](https://help.brilliant.org/en/articles/6399120-leagues-faq) (the live page no longer shows this)

### Inferences
- Accuracy is rewarded lightly (a bonus, a special animation) and never punished: no lives, no lost progress, no forced restart. The only cost of a mistake is time.
- "Continue" being available on the incorrect banner means the capture's lesson let a learner move on without getting the item right. Combined with the "Back to problem" button, retry is offered but not forced. Unlimited attempts is the most consistent reading; no source states an attempt cap.
- Layering that can be re-implemented without AI: (1) instant right/wrong signal on the answer element itself, (2) a wrong-answer-specific nudge that points at part of the visual, (3) an on-demand step-by-step explanation with a way back to the problem, (4) flagging the item for later review.
- Differentiated praise (effortful success vs easy success vs perfect run) is a deliberate mechanic and tested well with children.

### Gaps
- No primary statement of how many attempts are allowed, or whether the correct answer is ever revealed without the learner opening the explanation.
- Exact feedback wording and tone guidelines are not published.
- Free users only get a "limited preview" of the tutor; what wrong-answer help a free user sees after the preview runs out is not documented.

---

## 5. Guided practice vs. quiz: keeping tests behind teaching

### Takeaway
Brilliant now separates four activity types with different amounts of support: teaching concepts (full scaffolding), a skill check at the end of every concept (solve alone), personalised practice (history-driven retrieval), and unit checks (cumulative, interleaved, diagnostic). Sequencing plus a prerequisite skill graph is what keeps tested material behind taught material: checks only draw on the current unit and earlier skills, and a miss routes the learner backwards to a review concept rather than forwards.

### Cited Findings
- [P] Skill checks come at the end of every lesson and let learners "solve problems on your own after learning a concept"; they test whether the idea clicked and whether the learner can tell when and how to apply it. — [Brilliant assessments page](https://brilliant.org/assessments/)
- [P] Unit checks are summative: they cover the current unit plus earlier prerequisite material, mixing old and new problems (interleaving), across "dozens of concepts". — [Brilliant assessments page](https://brilliant.org/assessments/); [Brilliant help: Learning Paths](https://brilliant.org/help/features/what-are-learning-paths/)
- [P] Personalised practice generates problems from the learner's history, weighted toward weaker areas. — [Brilliant assessments page](https://brilliant.org/assessments/)
- [P] Mock tests (long exams comparable to a midterm or standardised test) roll out from November 2026. — [Brilliant assessments page](https://brilliant.org/assessments/)
- [P] Koji reviews are available after every assessment type: they go over missed problems and also ask the learner to explain correct answers to confirm understanding. — [Brilliant assessments page](https://brilliant.org/assessments/)
- [P] Adaptive logic: an assessment tests current-unit skills, retests them in different problems to separate understanding from luck, and probes a prerequisite; if the learner keeps struggling more questions are added, chosen to locate the missing foundation rather than to be harder. The first diagnostic skill in a unit check sits near the midpoint of the skill graph, roughly halving the possible gap. — [Brilliant assessments page](https://brilliant.org/assessments/)
- [P] Consequences of a miss: more practice on that problem type, or lessons on an earlier idea if that is the real obstacle; review concepts are added to the learner's plan. — [Brilliant assessments page](https://brilliant.org/assessments/); [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] During independent practice the scaffolding, visuals and tutoring fade so the learner must retrieve and apply ideas alone; design choices named are retrieval practice, new contexts that change surface details, spacing across sessions, interleaving and feedback. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Brilliant "does not promise mastery from one concept". — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Assessments are framed as making the next step clearer, not as labelling the learner good or bad at a subject. — [Brilliant assessments page](https://brilliant.org/assessments/)
- [P] Redoing a concept on a later day earns XP again; repeating it the same day earns nothing extra. — [Brilliant help: XP](https://brilliant.org/help/features/what-is-xp/)
- [3P] The platform tracks concepts the learner struggled with and schedules review problems at spaced intervals. — [SkillScouter review](https://skillscouter.com/brilliant-review-math-science-coding/)
- [3P] A practice session is a distinct activity with its own results screen (XP totals, lifetime XP) separate from lesson completion. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)

### Inferences
- The guarantee "nothing is tested before it is taught" is structural, not editorial: (a) concepts inside a topic are strictly ordered, (b) the skill check belongs to the concept it follows, (c) unit checks only sample the unit and its prerequisites, (d) jumping ahead is gated by passing a unit check.
- The support dial is the main difference between modes. Same problem types, but teaching mode has tutor narration, visuals and hints; skill check and practice remove them. A product can implement "teach then quiz" as one item bank with a per-mode scaffolding level.
- A failed check has a constructive consequence (a review concept appears in the plan) instead of a fail state. That is a kinder pattern for children than "retry the quiz".
- The same-day XP rule removes the incentive to grind an easy lesson while still rewarding spaced re-practice on later days.

### Gaps
- No question counts, pass thresholds or mastery level names are published.
- The older "end-of-level" quiz format in the 2023-2025 path design is not documented in sources I could read; the "unit check" is its 2026 equivalent.
- Whether skill checks are scored visibly to the learner (stars, percentage) is not stated.

---

## 6. Streak, XP, leagues, Streak Charges, and the end-of-lesson sequence

### Takeaway
The loop is small and rule-light: a daily streak that needs 3 problems or 1 concept, up to two auto-applied Streak Charges as forgiveness, effort-proportional XP that resets weekly, and 30-person weekly leagues across 10 tiers that unlock only after the learner has earned some XP. The end-of-lesson sequence observed is: closing lesson screen, XP total, then streak or reward interstitials, each dismissed with a single Continue.

### Cited Findings
**Streak**
- [P] A day counts toward the streak when the learner completes either 3 problems or one full concept; each qualifying day adds 1. — [Brilliant help: streak](https://brilliant.org/help/features/what-is-a-streak/)
- [P] On a missed day an available Streak Charge is applied automatically; eligible long streaks may also get a free automatic save (eligibility not described); with no protection the streak resets to 0. — [Brilliant help: streak](https://brilliant.org/help/features/what-is-a-streak/)
- [P] The streak count is on the home page, and an iOS home-screen widget shows streak status and practice reminders. — [Brilliant help: streak](https://brilliant.org/help/features/what-is-a-streak/)

**Streak Charges**
- [P] A learner can hold at most two; they never expire; completing a concept or practice can earn one only when the learner is eligible and has room; a charge used on a missed day preserves the streak at its current count but does not increase it. — [Brilliant help: Streak Charge](https://brilliant.org/help/features/what-is-a-streak-charge/)
- [P] Charges are shown as batteries in the streak section of home. — [Brilliant help: Streak Charge](https://brilliant.org/help/features/what-is-a-streak-charge/)
- [3P-snippet, historical] An older version of the article said each completed lesson or practice earns one charge and that no XP or progress is granted for the saved day. — [legacy Streak Charge FAQ](https://help.brilliant.org/en/articles/8507079-streak-charge-faq)

**XP**
- [P] XP is earned by completing concepts, solving problems and engaging with topic content; "the amount of XP you earn corresponds to the time and effort required"; no fixed values are published. — [Brilliant help: XP](https://brilliant.org/help/features/what-is-xp/)
- [P] Weekly XP resets to zero each week and is displayed in the Leagues section of home. — [Brilliant help: XP](https://brilliant.org/help/features/what-is-xp/)
- [3P] Observed values in one capture: lesson-complete totals of 115 XP and 180 XP; a practice results screen showing a lifetime XP summary of 140. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P-snippet, historical] Older rules reportedly included +5 XP for more than half of questions right on first attempt, +30 XP for the first-ever lesson in Leagues, and extra XP by lesson difficulty. — [legacy Leagues FAQ, now redirected](https://help.brilliant.org/en/articles/6399120-leagues-faq)

**Leagues**
- [P] Leagues are weekly XP competitions in groups of 30; a learner joins automatically the first time they earn XP in a given week; at week end each learner advances, moves back or stays based on rank. — [Brilliant help: Leagues](https://brilliant.org/help/features/what-are-leagues-and-leaderboards/)
- [P] The week runs Monday 3 AM UTC to Monday 3 AM UTC. — [Brilliant help: Leagues (last updated Oct 7, 2026)](https://brilliant.org/help/features/what-are-leagues-and-leaderboards/)
- [P] Ten tiers in ascending order: Hydrogen, Lithium, Carbon, Neon, Titanium, Xenon, Barium, Neodymium, Tungsten, Einsteinium. — [Brilliant help: Leagues](https://brilliant.org/help/features/what-are-leagues-and-leaderboards/)
- [3P] Leagues are not shown at the start: a feature-unlock screen displays locked badges and an XP progress bar (140 of 175 in the capture), followed later by a "leagues unlocked" notification with a countdown, leaderboard preview and Continue; in the video this happened at 09:25. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/); [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)

**End-of-lesson sequence (third-party observation only)**
- [3P] Screens observed after the last problem: a "Review and reflect" screen; a lesson-complete screen with an illustration and a "Finish lesson" button; a totals screen with XP earned and a Continue button; celebratory animation. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/); [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] Streak interstitials observed: a day-one streak screen with a motivational prompt, a three-day streak explainer with a counter, and a Streak Charge reward notification with a battery illustration. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] The streak animation is event-driven so the motion lines up with the number counting up; it launched simultaneously on Android, iOS and web from one animation file. — [Rive case study](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations)

**Free-tier limits (the nearest thing to an "energy" system)**
- [P] Free users can complete two concepts or practice sets per day, see occasional ads between concepts, and get a limited tutor preview; Premium removes the daily limit and ads. — [Brilliant help: free vs Premium](https://brilliant.org/help/using-brilliant/what-can-i-learn-on-brilliant-without-a-premium-subscription/); [Brilliant help: Premium](https://brilliant.org/help/pricing-and-plans/what-is-brilliant-premium-and-how-do-i-subscribe/)
- [3P] Reviews disagree on the free tier: "one daily lesson" ([Headway review, Aug 20, 2026, competitor-published](https://makeheadway.com/blog/brilliant-review/)); "only the first chapter of each course" ([E-Student review](https://e-student.org/brilliant-org-review/)); "first few lessons of most courses" plus one daily practice problem ([SkillScouter review](https://skillscouter.com/brilliant-review-math-science-coding/)). Brilliant's own help page (two per day, all content) is the authority.

### Inferences
- Progressive disclosure of gamification is itself a mechanic: streak is introduced on day 1, the streak explainer on day 3, Streak Charge when first earned, and leagues only after an XP threshold (about 175 XP in the capture, roughly two lessons). A brand-new learner never sees a leaderboard.
- The streak threshold (3 problems) is deliberately lower than a full lesson, so a short session still counts. Forgiveness is automatic and capped (two charges), which avoids both streak anxiety and a currency economy.
- No virtual currency, shop, hearts or energy appear in any current primary source. Rewards are XP, streak count, charges, league tier and animations only.
- Likely end-of-lesson order: reflect screen > lesson complete > XP total > (if applicable) streak increment > (if applicable) charge earned or feature unlocked > back to path/home. This order is reconstructed from a gallery, not from a timed sequence, so treat it as probable rather than confirmed.
- Leagues compare weekly effort, not skill, and the cohort is re-formed every week from whoever shows up, which keeps newcomers competitive. For young children the public-ranking part is the riskiest piece to copy (see section 9).

### Gaps
- Current XP values per problem/lesson, any accuracy bonus, and promotion/demotion counts are not published; the only numbers are historical snippets or single-capture observations.
- Day boundary/time zone for streaks is not stated.
- Whether leagues can be opted out of is not stated in the current help article.
- What the next-action button on the final celebration screen leads to (next lesson directly vs back to path) is not confirmed.

---

## 7. Progress indicators and what data each reflects

### Takeaway
Documented indicators are the path map (node completion), a per-level "gameboard" tracker, the weekly streak tracker and charge batteries, the weekly league XP and rank, an unlock progress bar toward leagues, and percentage progress in emails and the parent dashboard. The in-lesson progress bar is not described in any source I could read.

### Cited Findings
- [3P] Path views show a count of lessons per path (46 for Foundational Math, 28 for Logic) on a map with nodes and connectors. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] Designed components include a "Level Gameboard" for tracking lesson progress and "progress trackers showing points earned". — [ustwo case study](https://ustwo.com/work/brilliant)
- [3P] Home shows a weekly streak tracker (per-day view of the current week) next to the resume card. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [P] Streak Charges held (0 to 2) are drawn as batteries beside the streak. — [Brilliant help: Streak Charge](https://brilliant.org/help/features/what-is-a-streak-charge/)
- [P] Weekly XP total and current league ranking are shown in the Leagues section / leaderboard. — [Brilliant help: XP](https://brilliant.org/help/features/what-is-xp/); [Brilliant help: Leagues](https://brilliant.org/help/features/what-are-leagues-and-leaderboards/)
- [3P] A feature-unlock progress bar shows XP earned toward unlocking leagues (140 of 175), and the unlocked league shows a countdown to week end. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P] Practice results show session XP and lifetime XP. — [ScreensDesign app page](https://screensdesign.com/apps/brilliant-learn-by-doing/)
- [3P, historical 2024] Course progress was emailed as percentages but, per one reviewer, not shown on the dashboard. — [HackerNoon review, Aug 17, 2024](https://hackernoon.com/learning-programming-bewitched-by-brilliant-gamification-a-sort-of-product-review-of-brilliant)
- [P] A parent progress dashboard exists for linked accounts; topic progress can be reset by the learner. — [Brilliant help: Product Features index](https://brilliant.org/help/features/)
- [P] The plan itself changes with assessment results (review concepts added, prerequisites inserted). — [Brilliant assessments page](https://brilliant.org/assessments/)
- [3P] In a 125-learner survey cited by a critic, progress bars, achievements, feedback and concept maps were the top-rated gamification features; avatars and virtual currency scored net negative; points appealed mainly to under-20s. — [Thinkable Letters, Mar 4, 2026](https://thinkableletters.substack.com/p/brilliant-is-brilliant-but-should)

### Inferences
- Each indicator maps to one real quantity: nodes = concepts completed in order; weekly tracker = qualifying days this week; batteries = charges held; league bar = XP this week; unlock bar = XP toward a locked feature. None is decorative.
- The "unlock bar" pattern (showing progress toward a feature that is not yet available) doubles as onboarding for that feature.
- The 2024 complaint about percentages only in email suggests in-app course percentage was weak at that time; the 2026 parent dashboard indicates progress reporting was later built out for the adult audience rather than the learner.

### Gaps
- In-lesson progress bar: not documented (segmented vs continuous, whether it advances on wrong answers).
- Whether a level or course shows a completion percentage or ring in-app in 2026 is not confirmed.
- Parent dashboard contents were not read.

---

## 8. Published pedagogy and design writing on the 2023-2026 redesign

### Takeaway
Brilliant's stated principles are active learning, problem-first guided discovery, concrete-to-formal visuals, immediate feedback while reasoning is fresh, and fading scaffolds into spaced, interleaved retrieval practice, each tied to a named research paper. The gamified path came in early 2023 with outside game-design help, and the 2026 shift is from "game feel" toward a character tutor that carries encouragement and help.

### Cited Findings
- [P] Named principles: guided discovery, concrete-to-formal progression, feedback while reasoning is visible, retrieval practice, spacing, interleaving. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Research cited: Freeman et al. 2014 (active learning in STEM), Roediger & Karpicke 2006 (test-enhanced learning), Rohrer & Taylor 2007 (shuffling problems), Hattie & Timperley 2007 (feedback). — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Understanding is defined as being able to explain why a method works, represent it several ways, choose a strategy unprompted, notice when an approach fails, and apply it to unfamiliar problems. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Product description: learners build understanding by solving hands-on problems, exploring visual models and getting immediate feedback; the tutor gives step-by-step guidance and avoids revealing answers. — [brilliant.org/llms.txt](https://brilliant.org/llms.txt)
- [3P] The gamification redesign happened in early 2023; path nodes, connectors and the streak were rebuilt as interactive state-machine animations; Lead Product Designer Zack Davenport: "We embrace complexity because we know Rive can handle it." — [Rive case study (byline May 2, 2024)](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations)
- [3P] Agency ustwo spent ten weeks defining a "Game Feel" north star, tested up to six low-fidelity concepts with both non-gamers and dedicated gamers, and produced game-design documentation (progression, how features unlock over time) and narrative documentation (characters and where they appear). Success was defined as keeping users past week one. — [ustwo case study](https://ustwo.com/work/brilliant)
- [3P] Stated design principles from that work: balance fun with the focus study requires so game elements do not distract; pair emotional engagement with usability; keep progression clear without limiting learner freedom. The premise cited is that play lowers anxiety about unfamiliar concepts. — [ustwo case study](https://ustwo.com/work/brilliant)
- [3P] Brilliant already had leaderboards, streaks and characters before the agency engagement; the engagement targeted retention. VP of Design Peter Cho praised the team's "deep game mechanics expertise". — [ustwo case study](https://ustwo.com/work/brilliant)
- [P] Koji launched May 29, 2026 as a "graphical tutor"; the character form was kept because user interviews showed students wanted something to talk to rather than a generic sparkle button, and the team reviewed over 500 icons first. — [Brilliant blog, May 29, 2026](https://blog.brilliant.org/a-world-class-tutor-in-every-home/)
- [P] The tutor offers more help on new topics, steps back during knowledge checks, and aims to become unnecessary. — [Brilliant blog, May 29, 2026](https://blog.brilliant.org/a-world-class-tutor-in-every-home/)
- [3P] The character has no mouth; speech is shown by audio-volume-driven animation, and it has a set of states covering a tutoring session (waving, nodding, speaking, celebrating). Design Director Zack Davenport: "Koji motivates my daughter to keep trying even when she doesn't know the answer." — [Rive case study on Koji](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive)
- [P] Brilliant positions itself for students, adults, parents, homeschool families and educators, with paths labelled from Grade 4 upward and a separate K-5 practice product. — [brilliant.org/llms.txt](https://brilliant.org/llms.txt); [Brilliant help: Learning Paths](https://brilliant.org/help/features/what-are-learning-paths/)
- [3P] A podcast episode features CEO Sue Khim on building an AI tutor that gets students to think. — [Edtech Insiders (listing only, not listened to)](https://www.buzzsprout.com/1877869/episodes/19457440-building-an-ai-tutor-that-gets-students-to-think-with-sue-khim-of-brilliant)

### Inferences
- The redesign team treated "how features unlock over time" as a designed document, which matches the observed staged reveal of streak, charges and leagues in section 6.
- Brilliant's audience moved younger between 2023 and 2026 (grade-labelled paths, parent dashboard, K-5 practice, child testers), and the response was a companion character plus assessment-driven plans rather than more points and currencies.
- A character that reacts to effort, and that is the channel for hints, lets a product keep on-screen text very short. That is directly relevant to a children-first product.

### Gaps
- I found no first-party design-team article or conference talk describing the 2023 path redesign; both accounts are vendor case studies with no outcome metrics.
- No published retention or learning-outcome data for the path, streak or leagues.
- The Sue Khim podcast content was not reviewed.

---

## 9. Criticism relevant to a kids-first product

### Takeaway
The recurring complaints are that explanation is too thin for learners who want to be shown first, that difficulty can jump, that sign-up, paywall and billing create friction, and that Duolingo-style competition risks crowding out understanding. Each has a direct design implication for a product that must teach before it quizzes.

### Cited Findings
- [3P] "Minimal explanations may feel frustrating" for learners who prefer watching an expert before attempting problems; the problem-first format requires comfort with struggling before reaching the answer. — [SkillScouter review, Sep 29, 2026](https://skillscouter.com/brilliant-review-math-science-coding/)
- [3P] Course difficulty can jump and some topics assume prior knowledge. — [Headway review, Aug 20, 2026 (competitor-published)](https://makeheadway.com/blog/brilliant-review/)
- [3P-snippet] One review calls the learning "one-way", with no way to get clarification or extra support (this predates or ignores the tutor). — [Brighterly review (search summary)](https://brighterly.com/blog/is-brilliant-org-worth-it)
- [3P] The click-through, gamified format may feel repetitive or slow to some learners. — [E-Student review, updated June 10, 2026](https://e-student.org/brilliant-org-review/)
- [3P] Sign-up wall and paywall both precede the core experience; likely drop-off. — [ScreensDesign showcase](https://screensdesign.com/showcase/brilliant-learn-by-doing)
- [3P] Billing complaints: annual plan auto-renews, some users report no warning before the charge, refund window about three days, slow or automated support. — [E-Student review](https://e-student.org/brilliant-org-review/); [Headway review](https://makeheadway.com/blog/brilliant-review/)
- [3P-snippet] Trustpilot reviews from late 2025 through spring 2026 contain many complaints about cancellations, renewals and refunds (user anecdotes). — [Trustpilot](https://uk.trustpilot.com/review/brilliant.org)
- [3P] The free tier is described as very limited. — [E-Student review](https://e-student.org/brilliant-org-review/)
- [3P] Sound effects were "somewhat annoying" (can be turned off); kid-oriented look vs adult-oriented onboarding felt mismatched. — [HackerNoon review, Aug 17, 2024](https://hackernoon.com/learning-programming-bewitched-by-brilliant-gamification-a-sort-of-product-review-of-brilliant)
- [3P] Opinion piece: pressure to retain users could turn problem solving into "XP-hoarding"; calls for "supportive" rather than "addictive" gamification, and cites a 125-learner survey where progress bars, feedback and concept maps beat points, avatars and virtual currency. — [Thinkable Letters, Mar 4, 2026](https://thinkableletters.substack.com/p/brilliant-is-brilliant-but-should)
- [P] Brilliant itself concedes it "does not promise mastery from one concept" and is not a full replacement for a school curriculum. — [How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)
- [P] Brilliant has a help article on suitability for learners with dyscalculia, indicating accessibility questions are common enough to address. — [Brilliant help: Product Features index](https://brilliant.org/help/features/)

### Inferences
- "Too little explanation" is the cost of strict problem-first design. Brilliant's 2026 answer is the tutor speaking first on every page. A product required to teach before quizzing can take the middle path: a short, manipulable worked example first, then questions, with the explanation always one tap away.
- Difficulty spikes are what the prerequisite checks and "review concept inserted into the plan" mechanism were built to absorb. Without that mechanism, a fixed linear path needs gentler steps between lessons.
- For children, the riskiest mechanics to copy are public weekly ranking with demotion, and any paywall or sign-up wall before the first lesson. The safest to copy are the low streak threshold, automatic capped forgiveness, effort-based XP with no penalty for errors, and staged feature unlocks.
- Sound and celebration need an obvious off switch; the complaint appears even from an adult reviewer.

### Gaps
- No child-specific usability study of Brilliant was found; criticism comes from adult reviewers, affiliate sites and one competitor.
- The Trustpilot and Brighterly points were seen only as search summaries.
- No evidence either way on whether leagues harm or help younger learners on Brilliant.
