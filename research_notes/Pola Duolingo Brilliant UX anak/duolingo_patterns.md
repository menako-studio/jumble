# Duolingo product patterns and mechanics for learner flow and gamification (state as of late 2026)

Reading notes for the report writer:

- Research date: 2 December 2026. "Primary" means Duolingo's own blog or statements. "Third-party" means a teardown, guide, fan wiki or press article based on observation.
- Duolingo's Help Center (support.duolingo.com) did not surface in any search, and the Duolingo fan wiki (duolingo.fandom.com) returned HTTP 402 on every fetch. Several exact rules that normally live there (league group size, promotion counts, freeze price, the day boundary) are therefore listed under Gaps instead of being stated as fact.
- Items marked "(search snippet only)" come from a search result summary of a page I could not open. Treat those as lower confidence.
- Duolingo A/B tests heavily, so numbers vary by user, platform and region. Where sources disagree, both are given.
- Scope is mechanisms only. No mascot art, colours or reusable copy are recorded.

## 1. Onboarding: the first 60 seconds, delayed sign-up, decisions before the first exercise

### Takeaway
Duolingo asks for an account only after the first lesson has been completed and a streak has been started, but the 2026 flow is not short: a recorded walkthrough shows about 13 steps (questions, a paywall, permission prompts) and roughly 2 minutes 45 seconds before the first exercise. The first 60 seconds are spent on course choice and personalisation questions, not on learning.

### Cited Findings
- 2026 recorded flow (third-party screen recording; achievement screens in the recording are dated 4 Nov 2026). Order and timestamps: welcome screen with a primary "get started" action and a secondary "I already have an account" action (0:08); choose language (0:21); course-building loading screen (0:33); "how did you hear about us" (0:37); app-tracking permission prompt (0:42); prior-knowledge self-assessment (0:45); motivation / why are you learning (0:55); commitment level, confirmed with a commitment button (1:05); feature carousel and subscription paywall with a free-trial offer (1:13 to 2:00); notification permission warm-up and system prompt (2:01); home-screen widget promo with skip (2:05 to 2:32); goal screens (2:33); starting point: start from scratch or find your level (2:36); first lesson (2:45 to 4:34) — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- In the same recording, what follows the first lesson is: a streak "ignition" interaction (4:35), choosing a streak goal (4:48), a daily quest progress update (5:02), and only then profile creation asking for age, name, email and password (5:06 to 5:40), followed by a friend suggestion and the home path — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- The onboarding announces up front how many questions remain before the first lesson (a screen states that there are 7 quick questions), and a progress bar sits at the top of the question screens — [ScreensDesign onboarding article](https://screensdesign.com/articles/duolingo-onboarding-design/)
- Primary description (Dec 2024): onboarding asks about motivations and goals and offers notification reminders; the learner either starts from the beginning or takes a placement test to skip units; placement cannot be undone; creating a profile is framed as saving progress and enabling other devices — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Delayed registration: account creation is optional and comes after the user has used the product; sign-up prompts recur after completed lessons; social features such as leaderboards stay locked until registration (third-party, undated) — [Appcues GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)
- Beginners go straight to the first material while users with experience are routed to an adaptive placement test that starts easy and gets harder (third-party, undated) — [Appcues GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)
- Reported effect of delaying sign-up: a Duolingo executive, interviewed by First Round Capital and quoted second-hand, said that letting users try a lesson before signing up and moving the sign-up screen back a few steps produced about a 20% increase in DAU. The speaker noted the first test predated them — [Taplytics](https://taplytics.com/blog/duolingo-ab-test-onboarding) (search snippet only)
- The streak goal is offered as a choice of 7, 14 or 30 days before sign-up (third-party, unsourced on the page); the 2026 recording shows the 7-day option selected — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks); [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)

### Inferences
- Counting the 2026 recording, a new user makes about 6 content decisions before the first exercise (language, acquisition source, prior knowledge, motivation, commitment level, starting point) plus about 4 dismissals or permission choices (tracking, paywall, notifications, widget). Duolingo trades speed-to-first-exercise for personalisation, monetisation and notification opt-in, and compensates by telling the user how many questions are left.
- The sequence "lesson, then streak started, then streak goal chosen, then sign-up" means the account request arrives when the user already has something to lose (progress plus a day-1 streak). The sign-up is positioned as protecting that investment.
- For a children-first web app, the transferable mechanism is the ordering (value first, account later, account framed as saving progress), not the length. Duolingo's own flow puts a paywall and four prompts ahead of the first lesson, which would not suit children.

### Gaps
- No primary Duolingo blog post about the delayed sign-up experiment was found. The 20% figure is second-hand.
- Whether the web version (duolingo.com) has the same onboarding order as the mobile recording was not verified.
- How long a guest (no account) can keep learning before sign-up is forced was not found.
- The exact wording and number of options on each onboarding question (for example the minutes-per-day commitment options) were not captured from a readable source.

## 2. Learning map / path: structure, home screen, node states, top bar

### Takeaway
Since November 2022 the home screen is a single linear path: sections contain units, units contain levels (one circle each), levels contain lessons, and each unit has a guidebook. The path exists to remove the "am I doing this the right way" decision; the learner's one primary action is to tap the current node and start the next lesson.

### Cited Findings
- Historical (before 2022): content was a tree of skills, each with 5 crown levels plus a Legendary level; the learner chose which skill and level to do next — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Change: the path was announced in a post dated 6 May 2022 and launched to all learners on 1 November 2022 — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Why: learners were often unsure whether they were using the app the correct or best way, so Duolingo sequenced everything for them. The ordering builds in spaced repetition (revisit soon after learning, then at widening intervals), replacing the manual "hover/waterfall" strategy Duolingo used to recommend — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Structure: each circle on the path is one level, equal to one crown level of an old skill; levels from different skills are interleaved; practice sessions and stories are nodes on the path instead of separate tabs; lessons are grouped into smaller units; Legendary applies to a whole unit — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Hierarchy as described by a long-running explainer site: lessons inside levels, levels inside units, units inside sections. Example sizes in 2023: French 202 units in 8 sections, Spanish 216 units in 8 sections, German 114 units in 6 sections, Italian 51 units in 4 sections — [duoplanet](https://duoplanet.com/duolingo-french-review/) (search snippet only)
- Guidebook: the old per-skill Tips moved into one guidebook per unit, opened from the top right of the unit header — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Unit headers carry a description of the unit's goal, in functional language (a communication task) instead of a numbered topic name — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Units are built around a communication goal and contain personalised practice lessons that target material due for review and the learner's own mistakes — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Node interaction: tapping a circle opens a popup showing the lesson topic; a floating button at the bottom right returns the learner to their current position after scrolling; completed levels and stories are shown in gold and can be replayed — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Node types are distinguished by icon: star (standard lesson), open book (story), microphone, barbell (practice), video camera, headphones (radio-style listening) — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Legendary: after completing a node the learner can opt into a harder version with no hints; it gives more XP and turns the node gold — [Duolingo blog, ways to practice (Dec 2025)](https://blog.duolingo.com/ways-to-practice-in-duolingo)
- Later change: intermediate learners (Duolingo Score 60 to 130) got shorter "mini-units" because long units felt repetitive — [Duolingo blog, intermediate mini-units](https://blog.duolingo.com/intermediate-mini-units) (search snippet only)
- Top bar, per primary sources: the streak count sits beside a flame icon at the top of the screen; a Duolingo Score appears beside the course flag after Unit 1; tapping the gems icon opens the Shop, where gems buy streak freezes, timer boosts and other items — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Top bar, hearts slot (historical, 2022): tapping the heart gave non-subscribers access to practice to earn hearts back — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Bottom navigation in 2026 (from screenshot captions in a primary post): lessons/path, quests, leaderboard, video call, profile, and a social feed. Subscribers also get a Practice Hub tab (dumbbell icon) — [Duolingo blog, core tabs redesign (Feb 2026)](https://blog.duolingo.com/core-tabs-redesign); [Duolingo blog, ways to practice](https://blog.duolingo.com/ways-to-practice-in-duolingo)
- 2026 tab clean-up: Duolingo redesigned its core tabs because tabs built separately had inconsistent header sizes, weak type hierarchy and inconsistent spacing; it reduced the type styles, replaced boxed containers with whitespace, and removed header artwork that took space without conveying information. Reported result: higher engagement across tabs with core learning metrics maintained (no figures) — [Duolingo blog, core tabs redesign](https://blog.duolingo.com/core-tabs-redesign)

### Inferences
- The path converts a choice ("what should I study?") into a default ("continue"). Review is scheduled by position on the path instead of being left to the learner.
- The top bar is a row of status counters that double as entry points: each counter opens the screen that explains or spends it (streak detail, shop, energy refill, course switcher). Only the gems-to-shop behaviour is explicitly confirmed by a primary source here.
- The unit header does three jobs: names the goal, shows where the learner is, and hosts the reference material (guidebook), so explanations are available without interrupting the lesson flow.

### Gaps
- No readable primary source described exactly how locked, current and completed nodes are distinguished, beyond completed being gold. The common description (locked nodes greyed and untappable, current node highlighted with a start prompt and a ring showing lessons done within the level) is from my background knowledge and was not verified in this research.
- Lessons per level (commonly reported as a small variable number, shown as segments of a ring around the node) was not confirmed by any fetched source.
- What tapping the streak counter and the course flag does (commonly a streak calendar and a course switcher) was not confirmed by a fetched source.
- The "jump ahead" test that lets a learner skip to a later unit is not described in the path post and was not found elsewhere.
- Whether sections end with a checkpoint or review node was not confirmed.

## 3. Structure of a single lesson session

### Takeaway
A lesson is a short run of mixed exercises drawn from a per-lesson pool, ordered from recognition to production, with mistakes re-asked at the end. Duolingo publishes the principles (difficulty ramp, mixed review, end-of-lesson mistake replay, personalised exercise choice) but not a fixed exercise count; the count varies because mistakes add exercises.

### Cited Findings
- Lessons are described as bite-sized; a streak-related primary post says a day's practice can be as little as about five minutes — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo); [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Observed durations: the first lesson in a 2026 recording ran about 1 minute 50 seconds (2:45 to 4:34); a 2026 Android Authority writer describes a typical lesson as about five minutes — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/); [Android Authority, XP boosts (Jun 2026)](https://www.androidauthority.com/duolingo-xp-boost-ux-trap-3674572/)
- Exercise count is not fixed: wrong answers add exercises, so the number depends on accuracy (fan wiki) — [Duolingo fan wiki](https://duolingo.fandom.com/wiki/File:Basics1_Lesson.png) (search snippet only)
- Exercise types named by Duolingo: translate using a word bank or by typing; tap what you hear; speak the response; for other scripts, identify a sound, build a character from tiles, draw a missing stroke — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Exercise types seen in a first lesson (2026 recording): choose the picture from a 2x2 grid, match pairs across two columns, assemble a translation from word tiles, and tip screens with audio buttons — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Difficulty ramp: exercises start with recognising a word and progress to producing it (typing). Across levels: level 1 introduces new items, level 2 stresses recognition by reading and listening, level 3 stresses speaking, later levels stress recall from memory — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo); [Duolingo blog, lesson transparency (2021)](https://blog.duolingo.com/duolingo-difficult-exercises)
- Adaptive selection: if the learner is doing well, slightly harder exercises are pulled in. Duolingo's model picks from the lesson's exercise pool to match the learner's level — [Duolingo blog, lesson transparency](https://blog.duolingo.com/duolingo-difficult-exercises); [IEEE Spectrum](https://spectrum.ieee.org/duolingo) (search snippet only)
- Labelling hard items: a small label above a harder exercise tells the learner it is hard. Learners who saw the label studied longer and returned more often — [Duolingo blog, lesson transparency](https://blog.duolingo.com/duolingo-difficult-exercises)
- Mixed-in review: most lessons combine new-material exercises with review exercises sampled from earlier parts of the course; learners answer about 300,000 of these a day (2021) — [Duolingo blog, review exercises](https://blog.duolingo.com/review-exercises-help-measure-learner-recall)
- Mistake recycling: mistakes are re-asked at the end of the lesson, deliberately delayed to get a small spaced-repetition effect. Guidance in the same post: review wrong items sooner than right ones, and pair spacing with active recall — [Duolingo blog, spaced repetition (Dec 2023)](https://blog.duolingo.com/spaced-repetition-for-learning)
- Under the 2025 energy system, the end-of-lesson mistake review does not cost energy — [Duolingo blog, energy](https://blog.duolingo.com/duolingo-energy/)
- How new material is introduced: mostly implicitly through easy recognition exercises first, with optional explicit explanation in the unit guidebook, plus tip screens that appear inside lessons (seen in the 2026 recording) — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/); [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Hints: normal lessons offer hints; Legendary lessons remove them, which is what makes them harder — [Duolingo blog, ways to practice](https://blog.duolingo.com/ways-to-practice-in-duolingo)
- In-lesson chrome (third-party observation): a progress bar across the top of the lesson, and animations when the learner checks an answer, completes five exercises, and finishes the lesson — [Design Bootcamp case study](https://bootcamp.uxdesign.cc/language-learning-with-duolingo-the-interaction-and-instruction-ed5ac0029332) (search snippet only)

### Inferences
- The lesson template is: easy recognition items that teach by exposure, then production items, then a replay of whatever was missed. A learner cannot finish a lesson without answering every item correctly at least once, which is why the exercise count stretches with errors.
- Explanation is pull, not push: the guidebook and hints are available on demand, so confident learners are never slowed down.
- "Mistakes come back at the end, at no penalty" is the piece most relevant to a grammar app for children: it turns an error into a second attempt inside the same session.

### Gaps
- No primary or readable third-party source gave a number of exercises per lesson. Commonly quoted ranges (roughly 12 to 17) are from my background knowledge and were not verified.
- The tappable-word hint (tap an underlined word to see its meaning) is widely known but no fetched source described it; only the existence of "hints" is confirmed.
- The exact contents of the in-lesson top bar (close button, progress bar, hearts or energy counter) were not confirmed by a readable source; the Medium/UX Planet teardowns that describe it returned HTTP 403.
- What the close button does (a confirm-quit dialog warning that progress will be lost) was not sourced.

## 4. Correct / incorrect feedback

### Takeaway
Feedback is immediate and attached to the answer the learner just gave: a banner rises from the bottom, the primary button changes from "check" to "continue", and the learner must acknowledge before moving on. Public documentation of the details is thin; most of what follows is third-party observation, and several well-known details could not be sourced.

### Cited Findings
- Two-step button: translation-style exercises have a "check" button that submits the answer; after checking, a "continue" button advances. Continue stays disabled until an answer has been chosen — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Correct answer: a positive banner with a short, varied praise word, followed by the continue button — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Incorrect answer: a feedback panel that the learner dismisses with an acknowledgement button ("got it" style) before continuing — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Sound effects and haptic feedback both exist and are user-toggleable in Settings, alongside a toggle for motivational messages — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Paid tier only: personalised grammar explanations of a mistake are a Duolingo Max feature, so the free product shows little explanation text after a wrong answer — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Mid-lesson celebrations: animations play when checking an answer, after five exercises, and on completion (third-party) — [Design Bootcamp case study](https://bootcamp.uxdesign.cc/language-learning-with-duolingo-the-interaction-and-instruction-ed5ac0029332) (search snippet only)
- Runs of correct answers have a mechanical payoff under energy: getting several answers right in a row returns some energy — [Duolingo blog, energy](https://blog.duolingo.com/duolingo-energy/); [Android Authority, energy (Oct 2025)](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/)
- A combo bonus is shown as its own item in the end-of-lesson XP sequence (third-party) — [The Art of Engagement](https://wordpress-react-pz00o3psx-creativiii.vercel.app/posts/duolingo-and-the-art-of-engagement) (search snippet only)
- Cost of a wrong answer, historical (to 2025): one heart per mistake for free users, 5 hearts total — [Duolingo blog, energy](https://blog.duolingo.com/duolingo-energy/); [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Cost of a wrong answer, current: sources conflict. Android Authority says energy drops on every exercise and mistakes drain it faster; a Nov 2026 guide says each mistake costs one unit — [Android Authority, energy](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/); contradicted by [Lingoly](https://lingoly.io/energy-duolingo/)

### Inferences
- The pattern is "commit, then reveal": the learner must press check (a deliberate commit), the result is shown in place, and a second press is required to move on. That second press forces a look at the feedback.
- The banner's job is to carry the correct answer when the learner was wrong. In the free tier it is short by design; long explanations are gated or moved to the guidebook.
- Since the wrong item returns at the end of the lesson, the in-the-moment feedback does not need to teach everything. It only has to show the right answer.

### Gaps
- Not sourced in this research (background knowledge only, verify by direct observation): the banner turning green for correct and red for incorrect; the incorrect banner showing the correct solution; a distinct sound for each outcome; a report/flag icon in the banner; the progress bar advancing on a correct answer and staying still on a wrong one; the progress bar glowing or showing an "N in a row" callout during a streak of correct answers.
- No primary source explains Duolingo's reasoning for keeping explanation text short.
- Haptic patterns (which events vibrate) were not found.

## 5. Streak

### Takeaway
The streak is Duolingo's main retention mechanic: one completed lesson per day extends it, a small set of forgiveness mechanics (freeze, repair, earn-back) protect it, and milestones are celebrated. Duolingo's published data shows that lowering the bar (one lesson, not a daily XP goal) and adding slack (two freezes) both increased retention.

### Cited Findings
Rules
- A streak is the count of consecutive days on which the learner completed at least one lesson — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Historical change (about 2019, reported Nov 2020): previously the learner had to hit their daily XP goal to extend the streak. Duolingo separated the two, so a single lesson extends the streak and the daily goal is tracked on its own — [Duolingo blog, improving the streak](https://blog.duolingo.com/improving-the-streak/)
- Why: learners with higher daily goals were less likely to have a streak even when they used the app daily; almost 40% of learners who were active two days running without a streak had the highest goal setting — [Duolingo blog, improving the streak](https://blog.duolingo.com/improving-the-streak/)
- Result of that change (A/B test): day-14 retention +3.3%, daily active learners +1%, daily learners on a streak +10.5% (and +19% among new learners). Downside: fewer learners hit their daily goal. A year later just over half of daily learners had a 7+ day streak, up from about a third — [Duolingo blog, improving the streak](https://blog.duolingo.com/improving-the-streak/)
- The week (league) boundary is based on the learner's own timezone; a sample last-chance push is shown at 11:50 pm, ten minutes before the day ends — [Duolingo blog, leagues](https://blog.duolingo.com/duolingo-leagues-leaderboards/); [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)

Protection mechanics
- Streak Freeze: covers one missed day. Learners can hold up to two at once; raising the cap from one to two increased daily active learners by 0.38%. Bought with gems in the Shop — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/); [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Rationale for slack: Duolingo cites research (Penn and UCLA) that goals with some built-in flexibility motivate better than rigid ones — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Freezes are also granted free at milestone tiers, from chests, daily quest rewards and league promotions; long-streak users can hold up to 5; a freeze is applied automatically and shown on the calendar as a different marker from a practised day (third-party, partly unsourced) — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- Streak Repair: after a break, the learner can pay (gems, which can mean real money) to restore the streak. This has been listed as a deceptive pattern by a public catalogue, on the basis of a single 2022 user report — [Android Authority, streak revival (Jun 2026)](https://www.androidauthority.com/duolingo-revive-broken-streak-event-3673004/); [Deceptive Patterns](https://www.deceptive.design/articles/when-a-user-uses-duolingo-on-a-series-of-consecutive-days-this-is-called-a-streak-if-users-miss-a-day-they-can-pay-to-repair-it)
- Earn Back: when no freezes remain, completing a small number of lessons shortly after the break restores the streak (third-party; count and window not stated) — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- June 2026 revival event: users who had lost a streak of 30+ days could restore it for free by completing three lessons in a row; only the single highest lost streak, not merged with a current one; June only — [Android Authority, streak revival](https://www.androidauthority.com/duolingo-revive-broken-streak-event-3673004/)

Goals, milestones, display
- Streak goal: the learner picks a target length (7, 14 or 30 days at onboarding) and commits to it right after the first lesson — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks); [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Milestones: special celebration on notable days (one week, one month, 100 days, one year and beyond); ordinary days get only the standard counter increment. A share card lets the learner post the milestone — [Duolingo blog, streak milestone animation (Jan 2022)](https://blog.duolingo.com/streak-milestone-design-animation); [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- Design reason for the milestone redesign: research showed some new learners did not understand what the streak was, and the fire metaphor did not translate across cultures, so the celebration was made more universal and more energetic — [Duolingo blog, streak milestone animation](https://blog.duolingo.com/streak-milestone-design-animation)
- End-of-lesson sequence on the first lesson of the day (third-party): XP award, a short celebration, then a full-screen streak screen where the counter ticks up — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- First-ever streak: after the first lesson the new user performs a gesture to "light" the streak, then chooses a streak goal — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Where it shows: flame and count in the home top bar; a calendar view with marks for practised days and freeze-covered days; a home-screen widget whose state changes through the day; a late-evening streak-saver push notification — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo); [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks); [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Extensions (third-party): "perfect streak" status for consecutive days without using a freeze; a tiered long-streak club with perks such as extra freezes; friend streaks shared by two users (up to 5 at once) that tick only when both practise — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)

Published effect on retention
- Learners who reach a 7-day streak are 2.4 times more likely to return the next day than learners with no streak — [Duolingo blog, improving the streak](https://blog.duolingo.com/improving-the-streak/)
- Learners who reach a 7-day streak are 3.6 times more likely to complete their course — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- The streak-extension animation increased the chance that a brand-new learner was still active 7 days later by 1.7% — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- Over 6 million users had a 7+ day streak as of 31 Jan 2022; a third-party page gives about 32 million daily users with a 7+ day streak more recently, without a source — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/); [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- From the former CPO's account: users who reached a 10-day streak dropped off far less (with a caveat about selection bias); the late-night streak-saver notification was the first big streak win; the share of DAU with a 7+ day streak rose almost 3x to more than half; current-user retention rose 21% and DAU grew 4.5x over four years — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Duolingo's retention team has run more than 600 streak experiments — [Lenny's Newsletter, streaks](https://www.lennysnewsletter.com/p/duolingo-streaks) (search snippet only)
- Streak psychology as Duolingo states it: early days feel large (2 to 3 days is +50%, 200 to 201 is +0.5%), and loss aversion drives long streaks — [Duolingo blog, streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)

### Inferences
- Every published streak win made the streak easier to keep, not harder: one lesson instead of a goal, two freezes instead of one, a late reminder, an earn-back path. The mechanism is a low daily bar plus forgiveness.
- The 2.4x and 3.6x figures are correlations among self-selected users. Only the A/B results (+3.3% D14, +1.7% D7, +0.38% DAU) are causal evidence.
- A streak for children would keep the low bar and the forgiveness and drop the paid repair and the pressure notifications, which are the parts that draw criticism (see section 9).

### Gaps
- The official day boundary (local midnight) and timezone handling were not confirmed by a primary source; only the league timezone rule and a sample notification time support it.
- Current gem price of a streak freeze and of a streak repair was not found. A 2022 primary post shows a 400-gem refill offer in a screenshot, but what it buys is ambiguous.
- Earn Back lesson count and time window, and the full list of milestone days, are not published.
- Perfect-streak thresholds and long-streak club tiers come from one third-party page that says they vary by A/B test.
- No shareholder letter was read directly; no investor-material streak figures are included.

## 6. XP, daily goals / quests, leagues

### Takeaway
XP is the single currency of effort that feeds quests and leagues; gems are the spendable currency. Streak and the path are the core loop, while leagues, quests and boosts are layered engagement systems that Duolingo's own data credits with large gains but that can be turned off or ignored.

### Cited Findings
XP
- XP is earned by completing lessons, reading stories, practising and timed challenges, with bonuses at certain times and for milestones — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Values visible in screenshots in a Dec 2025 primary post: new lesson +35 XP, review lesson 5 XP, Legendary lesson 40 XP, first stage of a timed matching game 20 XP — [Duolingo blog, ways to practice](https://blog.duolingo.com/ways-to-practice-in-duolingo)
- Other reported values, showing the figure has moved over time: 20 XP per completed lesson (fan wiki, Aug 2024); 10 to 15 XP per standard lesson (third-party guide); 25 XP per lesson at the start, rising above 100 with boosts (explainer newsletter) — [Duolingo fan wiki](https://duolingo.fandom.com/wiki/XP); [duoplanet newsletter](https://newsletter.duoplanet.com/posts/has-duolingo-finally-fixed-xp) (both search snippet only; pages not readable)
- XP boosts: a chest at the end of a lesson can grant a multiplier, for example 3x for the next 10 minutes. It starts immediately and cannot be saved. In a small reader poll (62 votes) 55% called boosts a high-pressure trap and 11% found them motivating — [Android Authority, XP boosts (Jun 2026)](https://www.androidauthority.com/duolingo-xp-boost-ux-trap-3674572/)

Daily goal and quests
- Historical: a daily XP goal (with tiers up to "intense") once gated the streak; it was decoupled around 2019 and later superseded by daily quests as the day's target — [Duolingo blog, improving the streak](https://blog.duolingo.com/improving-the-streak/)
- Daily quests: three per day, usually increasing in difficulty, each paying out a chest (bronze, silver, gold tiers); lower chests hold gems and the top one often holds a timed XP boost. Duolingo increased the reward for completing all three — [duolingoguides](https://duolingoguides.com/what-is-a-quest-in-duolingo/); [Duolingo blog, product highlights](https://blog.duolingo.com/product-highlights/) (both search snippet only)
- Friends quests: weekly, the learner is paired with a friend on a shared target with five days to finish; both get a reward (for example a 30-minute XP boost or 100 gems). Can be switched off; a matching system now pairs learners who have no friends — [Duolingo blog, friends quests](https://blog.duolingo.com/friends-quests/); [Duolingo blog, product highlights](https://blog.duolingo.com/product-highlights/) (search snippet only)
- Monthly challenge: complete a set number of quests in the month to earn that month's badge; point values have changed between versions — [duolingoguides](https://duolingoguides.com/what-is-a-quest-in-duolingo/) (search snippet only)
- Quests and monthly challenges live in their own tab, separate from the path — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)

Leagues
- 10 leagues (originally 5), top league Diamond; a new weekly cycle starts every Sunday in the learner's timezone; cohorts are matched weekly by similar study habits and timezone and mix all courses; learners move up or down by weekly XP — [Duolingo blog, leagues (May 2023)](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- League order as listed by a third party: Bronze, Silver, Gold, Sapphire, Ruby, Emerald, Amethyst, Pearl, Obsidian, Diamond — [Spliiit](https://www.spliiit.com/en/blog/divisions-duolingo-explication) (search snippet only)
- Top 10 in Diamond can qualify for a three-round tournament that does not run every week — [Duolingo blog, leagues](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- Opt-out exists (via a profile privacy setting); XP abuse leads to removal — [Duolingo blog, leagues](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- Impact when introduced: overall learning time +17%, the number of highly engaged learners (1+ hour a day, 5 days a week) tripled, D1 and D7 retention improved — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- A failed borrowing for contrast: an earlier "moves counter" copied from a casual game (finite attempts per lesson) took months to build and had no effect on retention or DAU, because it did not fit the product — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Registration gates the social layer: leaderboards are locked until the user creates an account — [Appcues GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)

Gems
- Gems are the soft currency, spent in the Shop on streak freezes, timer boosts and refills — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)

### Inferences
- Core versus optional, judging by what is on the main path and what can be disabled: core = path progress, lesson completion, streak. Optional layers = leagues (opt-out), friends quests (toggle), boosts, monthly badges. Duolingo treats these layers as growth levers, not as part of learning.
- XP per lesson has been re-tuned repeatedly (10 to 15, 20, 25, 35 in different sources and years). A team copying the mechanism should treat the number as arbitrary; what matters is the ratio between lesson types (a new lesson pays far more than a review, Legendary slightly more than a new lesson).
- Timed multipliers create time pressure and reward speed over care, which conflicts with learning goals for children.

### Gaps
- League cohort size and promotion/demotion zone counts (commonly cited as 30 learners, top promoted, bottom demoted) were not confirmed by a readable source; the primary leagues post omits them.
- When leagues unlock for a new learner (commonly after a number of lessons) was not found.
- Exact daily quest targets and reward amounts were not confirmed by a primary source.
- Whether a combo/accuracy bonus still adds XP in 2026, and how much, was not confirmed.
- Whether a user-set daily XP goal still exists anywhere in the 2026 app was not confirmed.

## 7. Progress indicators: where each appears and what it measures

### Takeaway
Duolingo shows progress at several nested scales at once (this lesson, this level, this unit, today, this week, this month, lifetime), and each indicator is tied to a real count. Only some of them are documented in readable sources; the rest are listed as gaps.

### Cited Findings
- In-lesson progress bar at the top of the lesson screen (third-party observation) — [Design Bootcamp case study](https://bootcamp.uxdesign.cc/language-learning-with-duolingo-the-interaction-and-instruction-ed5ac0029332) (search snippet only)
- Onboarding progress bar across the top of the question screens, plus an upfront count of remaining questions — [ScreensDesign onboarding article](https://screensdesign.com/articles/duolingo-onboarding-design/)
- Path position: progress through the course is shown by how far down the path the learner is; this replaced crowns in 2022. Completed nodes are gold — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- Legendary state: a second, optional tier of completion per node/unit, shown by the node changing appearance after the harder version is passed — [Duolingo blog, ways to practice](https://blog.duolingo.com/ways-to-practice-in-duolingo)
- Duolingo Score: a numeric proficiency estimate beside the course flag, shown after Unit 1 — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Level-up cards: on finishing a level, a card shows how the learner's proficiency improved; learners who saw these levelled up more often — [Duolingo blog, lesson transparency](https://blog.duolingo.com/duolingo-difficult-exercises)
- Daily quest progress: shown as an update screen after a lesson and in the Quests tab — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Daily-goal ring (historical): the lesson-complete screen awarded XP and filled a daily-goal ring — [UsabilityGeek case study](https://medium.com/usabilitygeek/ux-case-study-duolingo-ade986ec7450) (search snippet only)
- Streak counter and streak calendar: days practised versus days covered by a freeze — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- Streak goal progress toward the chosen target length — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Energy meter: a battery-style meter of 25 units for free users — [Android Authority, energy](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/)
- League standing: weekly rank by XP within the cohort — [Duolingo blog, leagues](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- Monthly challenge progress toward the month's badge — [duolingoguides](https://duolingoguides.com/what-is-a-quest-in-duolingo/) (search snippet only)
- Sign-up prompt progress: a bar fills before the sign-up call to action shown to guests after lessons — [Appcues GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)

### Inferences
- Each indicator answers one question at one time scale: how far through this lesson, how far through today's targets, how far through the course. None of them is decorative; all move only when the learner completes something.
- Mapping to real data: lesson bar = exercises answered correctly out of the lesson's total; quest bar = count toward the quest target; streak calendar = dates with at least one completed lesson; league rank = XP earned this week. The first of these is an inference, see Gaps.

### Gaps
- Whether the in-lesson bar counts exercises answered or exercises answered correctly, and how it behaves on a wrong answer, is not documented in any source read.
- The per-level ring around the current path node (lessons completed out of lessons in the level) and any per-unit or per-section progress bar were not confirmed by a readable source.
- No source gave a complete inventory of progress indicators; this list is assembled from separate sources and is probably incomplete.

## 8. End-of-lesson screen

### Takeaway
The lesson does not end on one screen but on a short chain of single-purpose screens, each with one button: completion and summary first, then (when applicable) streak, quest progress and reward chest. Critics note that this chain adds taps; the single next action on each screen is always "continue" or "claim".

### Cited Findings
- 2026 recording: a "lesson complete" screen, then a summary with new words learned and stat cards, with a single claim-XP button — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- Summary metrics are described as total XP, accuracy and speed in one walkthrough summary; a second reading of the same recording could not clearly confirm accuracy and speed on that screen — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/?via=growthgems)
- Order on the first lesson of a day (third-party): XP, a short celebration, then the full-screen streak increment — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/streaks)
- Order after the very first lesson (2026 recording): lesson complete and XP, streak ignition, streak goal choice, daily quest update, profile creation, friend suggestion, home — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- A chest at the end of a lesson can award a timed XP boost that starts immediately — [Android Authority, XP boosts](https://www.androidauthority.com/duolingo-xp-boost-ux-trap-3674572/)
- Free users see an ad at the end of lessons; removing it is a subscription benefit — [Duolingo blog, Duolingo 101](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo)
- Level-up card when the lesson completes a level — [Duolingo blog, lesson transparency](https://blog.duolingo.com/duolingo-difficult-exercises)
- Criticism: lesson XP, daily total and combo bonus are shown on separate screens; one consolidated screen would save two taps — [The Art of Engagement](https://wordpress-react-pz00o3psx-creativiii.vercel.app/posts/duolingo-and-the-art-of-engagement) (search snippet only)

### Inferences
- The chain is ordered by reward type: what you just did (XP, accuracy), then what it did for your habit (streak), then what it did for today's targets (quests), then a bonus (chest), then, for free users, an ad or upsell. Each screen has exactly one forward button, so the user never chooses, only acknowledges.
- The final "continue" returns to the path with the next node now current, which closes the loop back to the single primary action on the home screen.
- A shorter version of this chain (one summary screen, plus a streak screen only on the first lesson of the day) keeps the mechanism while answering the tap-count criticism.

### Gaps
- No primary source documents the end-of-lesson screen. The exact stat cards (XP, accuracy percentage, time) and their order in 2026 are only partly confirmed.
- Whether perfect lessons get a distinct celebration, and the bonus energy amount for a perfect lesson, were not found (the energy post only says perfect lessons give bonus energy).

## 9. Criticism and downsides; Duolingo ABC / children-specific simplifications

### Takeaway
The most documented downsides are the penalty system (hearts punished beginners; energy, its 2025 replacement, drains even on perfect lessons and is seen as a paywall push), pressure mechanics (streak guilt, timed XP boosts), and interface sprawl. Duolingo's children's product, Duolingo ABC, kept the stepwise lesson path and a softened heart mechanic but removed ads, purchases and (as far as sources show) the competitive layer.

### Cited Findings
Hearts and energy
- Duolingo's own finding: under hearts, each mistake cost a free user one heart, and beginners were twice as likely to run out of hearts mid-lesson; Duolingo called this not the most effective way to support learning — [Duolingo blog, energy (Jul 2025)](https://blog.duolingo.com/duolingo-energy/)
- The replacement (2025): energy is a battery that every lesson draws from, is partly refunded for runs of correct answers, recharges fully in about a day, and is topped up by perfect lessons, adding a friend, chests, watching an ad or spending gems. End-of-lesson mistake review is free. Duolingo says more learners complete lessons under energy, especially newer and less engaged ones (no figures) — [Duolingo blog, energy](https://blog.duolingo.com/duolingo-energy/)
- Numbers from third parties: 25 units for free users (versus 5 hearts); a refill costs 750 gems; an ad returns 5 units; a vocabulary practice returns about 5; subscribers have unlimited energy — [Android Authority, energy](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/); [Lingoly (Nov 2026)](https://lingoly.io/energy-duolingo/)
- Rollout: announced around May 2025, blog explanation 3 Jul 2025 (then still limited to a small group), iOS first and Android later — [Duolingo blog, energy](https://blog.duolingo.com/duolingo-energy/); [Q2 2025 earnings call transcript](https://www.aol.com/finance/duolingo-duol-q2-2025-earnings-230249111.html) (search snippet only)
- Backlash: a long-streak user reported running out of energy during the third lesson even with no mistakes, starting days at 23 to 24 units instead of full, and quitting; several petitions asked for hearts back — [Android Authority, energy](https://www.androidauthority.com/quitting-duolingo-energy-system-3599842/); [Change.org petition](https://www.change.org/p/duolingo-hearts-not-energy) (search snippet only)

Pressure and gamification
- Peer-reviewed qualitative study (ACM Learning @ Scale 2022; forum posts plus 15 interviews): some users experience the gamification as a chore and a source of worry and self-blame, and chase points in ways that do not serve learning — [arXiv 2203.16175](https://arxiv.org/pdf/2203.16175) (search snippet only)
- Essay on "streak creep": guilt-toned reminders when a user lapses; cites consumer research that users who break a streak are more likely to quit entirely, and that knowing a streak can be repaired lowers motivation to keep it — [The Decision Lab](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification) (search snippet only)
- Paid streak repair is catalogued as a deceptive pattern, on thin evidence (one 2022 user post; the site says entries are unverified submissions) — [Deceptive Patterns](https://www.deceptive.design/articles/when-a-user-uses-duolingo-on-a-series-of-consecutive-days-this-is-called-a-streak-if-users-miss-a-day-they-can-pay-to-repair-it)
- Timed XP boosts push users to rush lessons or avoid opening the app without a free block of time — [Android Authority, XP boosts](https://www.androidauthority.com/duolingo-xp-boost-ux-trap-3674572/)
- Duolingo's own restraint rule on notifications: "protect the channel", meaning notification volume could not rise without strong justification, citing another company that burned out its email channel — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)

Clutter and friction
- Duolingo acknowledged in 2026 that its tabs had grown inconsistent and carried decoration that used space without informing, and simplified them — [Duolingo blog, core tabs redesign](https://blog.duolingo.com/core-tabs-redesign)
- The 2026 onboarding places a subscription paywall, a tracking prompt, a notification prompt and a widget promo before the first lesson — [ScreensDesign walkthrough](https://screensdesign.com/apps/duolingo-language-lessons/)
- The 2022 path removed learner choice; the path is longer than the tree because levels are spread out and practice is inserted — [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- A parent-oriented guide advises against the main app for young children because the social features and league competition are too much for that age — [Screenwise](https://screenwiseapp.com/guides/duolingo-and-language-learning-apps-for-kids) (search snippet only)

Duolingo ABC (children's literacy app)
- Audience: ages 3 to 7 (pre-K to grade 1 in 2021; store listings later say through grade 2) — [Imagination Soup (sponsored, 2020/2021)](https://imaginationsoup.net/duolingo-abc-literacy-app/); [App Store listing](https://apps.apple.com/us/app/learn-to-read-duolingo-abc/id1440502568) (search snippet only)
- Placement by three plain choices (beginner; knows some letters and sounds; knows most) instead of a test — [Imagination Soup](https://imaginationsoup.net/duolingo-abc-literacy-app/)
- A step-by-step programme the child can navigate alone; daily lessons suggested but self-paced; a parent can skip the child ahead — [Imagination Soup](https://imaginationsoup.net/duolingo-abc-literacy-app/)
- Softened mistakes: a wrong answer costs part of a heart, the child can keep trying, and hearts refill when moving to the next lesson (no waiting, no purchase) — [Imagination Soup](https://imaginationsoup.net/duolingo-abc-literacy-app/)
- Reward: one star per completed lesson; lessons include game-like activities, letter tracing along arrows and speech recognition — [Imagination Soup](https://imaginationsoup.net/duolingo-abc-literacy-app/)
- Up to 8 child profiles on one install; no ads and no in-app purchases — [Imagination Soup](https://imaginationsoup.net/duolingo-abc-literacy-app/)
- Scale and efficacy claims: 700+ short lessons per store listing; a company-sponsored article reports a 28% improvement in literacy scores after 9 weeks, attributed to an external evaluation — [App Store listing](https://apps.apple.com/us/app/learn-to-read-duolingo-abc/id1440502568); [SmartBrief (sponsored)](https://www.smartbrief.com/original/strengthen-early-literacy-skills-with-duolingo-abc) (both search snippet only)

### Inferences
- The hearts-to-energy change shows the trade-off: a per-mistake penalty hurts beginners most, while a per-activity meter hurts accurate, motivated learners and reads as a paywall. Duolingo ABC's answer for children is a third option: a mild in-lesson penalty that resets every lesson and costs nothing.
- The children's product keeps the structure (ordered path, short lessons, immediate retry, one reward per lesson) and removes the monetisation and social-comparison layers. No source describes ABC as having streak pressure, leagues, gems or timed boosts.
- The criticised mechanics share one trait: they attach loss or time pressure to something outside the learning task (a streak number, a boost timer, an energy meter). The praised ones attach reward to completing the task.

### Gaps
- Current (2026) status and feature set of Duolingo ABC were not verified; the detailed source is a sponsored post from 2020/2021, and no primary Duolingo blog post about ABC's design was found. Whether ABC still uses hearts, and whether it has any streak, could not be confirmed.
- No source confirmed ABC's sign-up flow, parental gate, or the absence of leaderboards explicitly.
- No large quantitative study of streak anxiety at Duolingo was found; the evidence is qualitative.
- Exact energy cost per exercise and the recharge rate per unit are unpublished; sources conflict on whether energy drains per exercise or per mistake.
- Duolingo's Help Center pages were not reachable through search, so official wording for hearts/energy, streak, XP, league and quest rules is missing throughout these notes.
