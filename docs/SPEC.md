# Glynn Gains: Specification

Version 0.4, 28 November 2026. Based on the original spec (v0.1) plus the owner's decisions in conversation. Where the two differ, this version wins.

## 0. Requirement statement

Glynn Gains must include every feature in this document. Section 1.1 is the baseline taken from Hevy; Sections 3 to 9 are the owner's requirements on top of it. Nothing is optional unless it is marked as a default the owner can change. Section 10 lists what is out of scope for version 1, and anything not listed here is also out of scope.

Every default in this document can be changed by the user.

## 1. Overview

Glynn Gains is a personal strength-training tracker. It is a web app installed on the phone's home screen with a **"GG"** icon that opens to the full name **"Glynn Gains"**. Black and gold theme.

- **Primary device:** Android phone.
- **Secondary:** also usable in a browser on the Chromebook; not a priority.

It is modelled on Hevy, with these differences:
- a much larger exercise library, with an image for every exercise
- very specific exercise variations
- built-in training methods: rep-target progression (mission critical), RPE, and a rotating conjugate-style programme built around upper/lower sessions.

### 1.1 Baseline features (from Hevy)

- **Workout logging:** log sets quickly; mark warm-up, working, drop and failure sets; automatic rest timers; notes on each exercise.
- **Routines:** the Upper and Lower plans are the routines. They are built and changed from the session screens (Sections 4.2 and 7); there is no separate programme section.
- **Stats:** exercise charts, personal records, one-rep max calculator, full exercise history.
- **Exercise library:** images for each exercise, plus custom exercises.
- Community features are out of scope for version 1 (Section 10).

## 2. Design

- Black background with gold accents. Gold for primary buttons, headings and active states.
- Mobile-first layout, designed for the phone; it also works on a Chromebook screen.
- Installable as a home-screen web app (PWA) with the "GG" icon and the name "Glynn Gains".

## 3. Exercise library

### 3.1 Browsing and search
- Large built-in library, with search and filters by muscle group, equipment and movement pattern.
- Each exercise has an image, a short description and notes.

### 3.2 Images
- Every exercise has an original illustration of a **muscular figure performing the movement** (lying on the bench, hinged over a row, under the bar in a squat, and so on), built from individual muscle shapes along each limb. The worked muscles are lit on the figure.
- The exercise page also shows an anatomical chart: a muscular figure, front and back, built from the individual muscles (pecs, delts, lats, traps, abs, obliques, biceps, triceps, forearms, glutes, quads, hamstrings, adductors, calves) with fibre texture.
- The exercise's **main muscle** is lit in solid gold with a soft glow; **supporting muscles** are lit in muted gold.
- Small thumbnails zoom to the upper or lower body and show the view (front or back) where the main muscle is.
- The user can replace any image with an uploaded photo.

### 3.3 Adding and editing
- Add a new exercise with name, image upload, muscle groups, equipment and notes.
- Edit any exercise, including built-in ones; changes are saved to the user's own library. Built-in entries are never deleted.

### 3.4 Variations
- Each exercise can have many named variations, for example incline bench press, wide-grip bench press, narrow-grip bench press, reverse-grip bench press, and neutral-grip bench press on a safety squat bar.
- A variation is linked to its parent exercise and carries its own image, notes, progression state and personal records.
- Variations can be created on the fly during a session.

## 4. Sessions

### 4.1 Starting a session
- There is no fixed weekly schedule and no sessions are tied to days.
- Sessions alternate **Upper → Lower → Upper → Lower → …** The app only ever labels them **Upper** or **Lower**, never "chest focus", "shoulder focus" or "quads".
- The home screen shows **Next session: Upper** (or Lower) with a start button. A *Change to lower/upper* link switches it, and the rotation carries on from there.
- Typical week: 2 upper and 2 lower sessions.
- The app works out the session's content from what was done last time (Sections 4.2 and 4.3).

### 4.2 Upper sessions
- Upper sessions alternate their **focus** between **chest** and **shoulders**. If the last upper session was shoulder-focused, the next one is chest-focused, and so on.
- The user chooses which session comes next on the home screen (Section 4.1).
- The first exercise is always the **primary strength lift** for that focus, for example bench press on chest days or overhead press on shoulder days.
- After the primary lift, exercises interleave the focus muscle with back and the other pressing muscle:
  - **Chest-focused:** chest (primary) → back → shoulders → back → chest → back → tertiary (for example, lateral raises)
  - **Shoulder-focused:** shoulders (primary) → back → chest → back → shoulders → back → tertiary
- These orders are defaults and can be edited.
- Behind the scenes, upper days alternate between a shoulder-led day and a chest-led day, each with its own exercises and rotation counters. The app does not label them; the start screen offers *Use the other upper day instead* if needed.
- **Extra exercises (for example arms):** during any session, *Add exercise* includes a tick box, **Keep it in my upper/lower plan**. Ticked, the exercise is added to that day's plan, comes back every time, and rotates like the rest. The exercise menu has **Remove from my plan** to take one out. History is always kept.

### 4.3 Lower sessions
- Lower sessions are always quad-focused. They do not alternate.
- Order: quad exercise 1 → quad 2 → quad 3, then hamstring exercise 1 → hamstring 2 → hamstring 3.
- The first quad exercise is the **primary strength lift** for lower sessions.

### 4.4 Blocks and targets
- A session is made of ordered, named blocks, such as "Strength" and "Hypertrophy". Each block has its own exercises, set and rep schemes, RPE targets and progression method.
- Default strength block: 4 sets of 6 reps at RPE 8.
- Default hypertrophy block: 2 or 3 sets in a rep range (for example 8 to 12) at RPE 9 to 9.5.
- Rep ranges can be any range, for example 4–6, 6–8, 6–10 or 8–12.
- Block order, number of blocks and all targets can be changed.

### 4.5 Working up to a top single, double or triple
- Before the main sets of a primary strength lift, the user can log attempts working up to a single, double or triple.
- Each attempt logs weight, reps and RPE.
- These attempts count towards personal records (Section 8) but do not affect progression.

### 4.6 Logging a set
- Log reps, weight, RPE and set type (warm-up, working, drop, failure).
- RPE is entered at the end of each set.
- A rest timer starts automatically after each set. Rest length can be edited per exercise.
- While logging, the app shows the target (weight, rep range, RPE) and the previous result for that exercise.

## 5. Progression

Rep targets are mission critical. Every exercise has a rep target, and weight goes up only when the target is hit. The **target** is the top of the rep range, on every working set.

Progression state belongs to the exercise (or variation), not to the week. When an exercise comes back, whether in the next session or in a later rotation cycle weeks later, it picks up exactly where it left off.

At the end of each exercise, the app works out next time's weight and shows it. About 90% of the time the user just accepts it. There is always an **"Input weight increase for next session"** field underneath, so the user can override the suggestion.

### 5.1 Primary strength lifts
Applies to the first exercise of every session: chest or shoulder lift on upper days, quad lift on lower days.

- At the start of each rotation cycle (Section 7), the user chooses the sets, reps and RPE target, for example 4 × 6 at RPE 8.
- **If every set hits the target reps:** next session's weight is suggested at **+2.5 kg total (1.25 kg a side)**. **+5 kg total (2.5 kg a side)** is offered as an alternative.
- **If any set misses the target reps:** next session's weight is suggested at **the same weight**. The app also asks whether to go **down 2.5 kg** or **down 5 kg** instead. The user can accept or carry on at the same weight.
- The user can always type a different figure.

### 5.2 Double and triple progression (secondary and tertiary exercises)
- **Double progression** = 2 working sets. **Triple progression** = 3 working sets. Both work within a rep range, for example 6 to 8 or 8 to 12, at RPE 9 to 9.5.
- Each working set has its own weight. Sets can be at different weights.
- **If any set misses the target:** no weights change. Example: target 2 × 8 at 30 kg; result 8 then 6. Next time: 30 kg / 30 kg again.
- **If every set hits the target and all sets are at the same weight:** the app asks:
  - **All sets up**, or
  - **First set only** (the first set goes up and the others stay at the current weight).
  
  Then it asks how much to increase by:
  - quick options: **+2 kg**, **+2.5 kg**, **+5 kg**, or a typed figure
  - minimum increase: 2 kg
  - the last increase used for that exercise is pre-selected.
- **If every set hits the target and the sets are staggered:** the next set that is behind moves up to match the set ahead of it, one set per successful session. No question is asked.
  - Double: 32/30 → 32/32.
  - Triple: 32/30/30 → 32/32/30 → 32/32/32.
- Once all sets are level again, the "all sets up or first set only" question returns.

**Worked example (double progression, 6 to 10 reps, 30 kg dumbbells):**

| Session | Weights | Result | Next time |
|---|---|---|---|
| 1 | 30 / 30 | 10, 8 | 30 / 30 (missed) |
| 2 | 30 / 30 | 10, 10 | asks: user picks *first set only*, +2 kg → 32 / 30 |
| 3 | 32 / 30 | 10, 10 | 32 / 32 (catch-up) |
| 4 | 32 / 32 | 10, 9 | 32 / 32 (missed) |
| 5 | 32 / 32 | 10, 10 | asks again |

### 5.3 Manual progression
- Can be switched on for any exercise.
- No automation. The user types the target weight and reps for that exercise every session.

### 5.4 Assigning methods
- Every exercise has a progression method: primary strength (5.1), double (5.2), triple (5.2) or manual (5.3).
- **Every exercise after the primary starts on double progression.** Triple progression is only ever the user's choice, made when choosing an exercise for a new cycle (typically for the last push and pull exercises, when fatigued, to add volume at a lower weight). The app never assumes triple.
- Double and triple progression can be mixed in the same session.
- **Method lock:** once a secondary or tertiary exercise starts a rotation cycle on double or triple progression, its method is locked until that cycle ends (Section 7). To change it early, the user swaps the exercise on the start screen, which starts a new cycle and asks for the method again. It is not offered during a session.

## 6. RPE
- RPE is logged per set from 1 to 10 in steps of 0.5.
- Each block can have an RPE target, shown while logging.
- RPE history is kept for each exercise, so the user can see how a weight felt over time.

## 7. Rotation programme (conjugate-style)

Rotation sets how often exercises change, so the same movements are not overused.

### 7.1 Categories and default intervals (all editable)
- **Primary** exercises change every **3 sessions of that focus**.
  - Upper: the chest primary rotates after 3 chest-focused sessions; the shoulder primary rotates after 3 shoulder-focused sessions.
  - Lower: the quad primary rotates after 3 lower sessions.
- **Secondary** exercises change every **4 sessions** of that focus.
- **Tertiary** exercises change every **5 sessions** of that focus.
- Each slot counts only the sessions of its own template. For example, on shoulder-focus days the primary shoulder lift, the secondary chest exercise and the tertiary shoulder exercise all count shoulder-focus sessions only.

### 7.2 Behaviour
- **The user chooses every exercise.** The programme templates hold only the structure (slots for chest, back, shoulders, quads, hamstrings, with their category, method and targets). The app never pre-fills or suggests an exercise.
- Exercises are chosen from the full library (filtered to the slot's muscle group, with search across everything). New exercises and variations can be added from the same picker.
- When a cycle ends, the app shows **Time to change this exercise** and opens the library for the user to choose the replacement. The user can also keep the same exercise for another cycle.
- At the start of each new cycle, the user sets the targets for that exercise (sets, rep range, RPE and, for secondary/tertiary, double or triple progression).
- The user can set the interval for each category and assign each exercise to a category.
- The app shows when each exercise is next due to change.
- When an exercise rotates back in, its progression state is restored (Section 5).

## 8. Records and strength tracking

### 8.1 Personal records
- A PR is kept for each exercise and each variation.
- PRs are kept for singles, doubles, triples and every other rep count.
- Each PR shows the date, weight, reps and RPE.
- **Double-progression and triple-progression records are kept completely separately** and are never compared with each other, because set counts differ.

### 8.2 Strength over time
- Charts show progress for singles, doubles and triples over time, for each exercise.
- Estimated one-rep max is shown alongside, as an optional view.
- The user can compare doubles and triples across sessions even when mostly training in those ranges.

### 8.3 Statistics
- Weekly volume per muscle group.
- Session history, with the ability to view and edit past sessions. Editing a past session also lets the user edit the next-time targets it produced.

## 8.4 Records section
- A **Records** section in the main menu lists new PRs from the last 30 days (with the previous best) and all records by exercise: best single, double and triple, and estimated 1RM. Tapping one opens the exercise's full records, charts and history.
- A PR means a heavier weight than ever before for the same exercise, rep count and method. Double and triple progression records are kept apart.

## 9. Data, accounts and hosting
- The user signs in with their personal Google account. Data is stored in that account, not on the device.
- Data syncs between devices (phone and Chromebook) and is backed up automatically.
- The app works offline in the gym and syncs when a connection returns.
- The user can export all their data (JSON and CSV).
- The app is hosted on **GitHub Pages**. On a free GitHub plan the repository must be public for this to work. Training data lives in the database, not the repository.
- No social or sharing features in version 1.

## 10. Out of scope for version 1
- Community features, following other users, sharing workouts.
- Paid tiers.
- Native app store release.
- Coaching features.

## 11. Decisions log
| Question | Decision |
|---|---|
| Suggest progression automatically or only on request? | Automatically, at the end of each exercise, with an override field always shown. |
| Main device | Android phone. Chromebook is supported but not a priority. |
| Exercise images | Original muscular silhouette illustrations, drawn per movement pattern with muscles highlighted. |
| Hosting | GitHub Pages. |
| Progressive / linear double progression | Not a separate method. Part of double/triple progression as the "first set only" choice. |
| Missed strength targets | Same weight suggested; the user is offered a 2.5 kg or 5 kg reduction. |
| Who picks exercises? | The user, always, from the library. No pre-filled programme and no rotation suggestions. |
| Cycle lengths | Primary 3, secondary 4, tertiary 5 sessions of that focus. |
| Session order | Upper → Lower → Upper → Lower, labelled only Upper or Lower, with the next session changeable on the home screen. |
| Programme section | Removed. Plans are edited from sessions; extra exercises such as arms are added with "Keep it in my plan". Records replaces it in the menu. |
| Back-led day | Removed. |

## 12. Open questions
1. **Database service:** Supabase or Firebase for sign-in, sync and backup. Both have free tiers and support Google sign-in. Recommendation: Supabase.
