# AdaptiveFit pitch kit

Use this as the copy, speaker notes, and live-demo plan for a short college project pitch. Replace the presenter line before presenting. Keep the known limits visible so the demo matches the implementation.

**Presenter:** [Your name and team]  
**Project:** AdaptiveFit  
**Pitch length:** 4 to 6 minutes, including a short demo

## Project summary for a handout

**AdaptiveFit** is a fitness platform that helps a user keep workout logs, mobile step summaries, progress, goals, and community challenges together under one account. It includes a Next.js website and an Expo mobile app backed by Supabase authentication and PostgreSQL.

**Project objectives**

- Let users create a profile and record workouts from web or mobile.
- Track daily steps with a phone pedometer and sync summaries to the account.
- Show recent activity and a transparent suggestion for a weekly workout goal.
- Let users join fitness groups and challenges.

**Technical approach**

- Next.js App Router for the website.
- Expo React Native for mobile.
- Supabase Auth and PostgreSQL for shared account data.
- PostgreSQL Row Level Security for user-owned records.

**Current validation**

Web and mobile TypeScript checks pass, and Expo resolves the SDK 58 app configuration. The project has not had a formal user study. Device behavior still needs a final smoke check on the presentation device.

**Known limits**

Mobile step totals sync while the app is open. Background step tracking is not implemented. Android pedometer access requires a development build. The recommendation is a simple rule and has not been clinically or experimentally evaluated.

## 60-second opening

AdaptiveFit is a fitness platform for people who want to build a routine around the way they already move. It combines manual workout logging, phone step tracking, progress analytics, flexible goals, and community challenges. The website and mobile app use the same account, so a workout recorded on a phone appears in the same fitness history as one recorded on the website. Its first goal recommendation uses a clear rule: compare the last seven days of workouts with the user's current weekly target, then suggest adding one session if they met it or reducing the target by one if they did not. The user decides whether to accept the suggestion. We built AdaptiveFit with Next.js, Expo React Native, and Supabase.

## Slide plan and speaker notes

### 1. AdaptiveFit

**On slide**

AdaptiveFit  
Fitness goals that adapt to real routines  
Presented by [name/team]

**Say**

“We built AdaptiveFit to help people record movement, see their progress, and set a weekly goal that can adjust to their recent activity.”

**Visual**

Use the product's green and cream palette. Show one genuine screenshot of the dashboard or mobile app. Do not use a generated image as if it were a real product screenshot.

### 2. The design challenge

**On slide**

One fitness history across the week

- Manual workouts and daily steps are easy to record in separate places.
- A fixed target can feel out of step with a changing routine.
- Progress is easier to act on when it is visible.

**Say**

“Our design challenge was to bring common activity records into one account and make the next goal understandable. These are the needs the prototype addresses. We have not run a user study yet.”

### 3. One account, two ways to record movement

**On slide**

- Website: profile, workout logging, goals, progress, groups, and challenges.
- Mobile app: step tracking and manual workout logging.
- Both apps save to the same Supabase account.

**Say**

“A user can log a session from the website or phone. The mobile app can also sync a daily step total from the device pedometer.”

### 4. A recommendation the user can understand

**On slide**

Recent workouts + current weekly target -> suggested next target

- Met the target: suggest one more session.
- Missed the target: suggest one fewer session.
- The user chooses whether to save it.

**Say**

“The recommendation is a starter rule, not machine learning. We show why the target changed, and the user stays in control.”

### 5. Product and data flow

**On slide**

Website: Next.js  
Mobile: Expo React Native  
Authentication and database: Supabase  
User-owned rows: protected with PostgreSQL Row Level Security

**Say**

“Both apps use Supabase authentication. PostgreSQL stores profiles, workout logs, daily step summaries, goals, group memberships, and challenge participation. Row Level Security limits account records to their owner.”

### 6. Live demo

**On slide**

One account. A workout. A goal. Visible progress.

**Say**

“I'll show the same account across the website and mobile app, then follow one workout through the goal and progress screens.”

Use the demo sequence below. Keep this slide simple so attention stays on the live product.

### 7. Current scope and next step

**On slide**

Working college-project prototype

- Core website and mobile flows are implemented.
- Step updates sync while the mobile app is open.
- Next: test with classmates and improve step syncing outside the foreground.

**Say**

“This prototype covers the main user flows. Background step tracking is not implemented, and Android step tracking needs a development build. Our next step is device testing and feedback before expanding the tracking integration.”

### 8. Close

**On slide**

AdaptiveFit  
Make progress visible. Keep goals flexible.

**Say**

“AdaptiveFit brings daily movement, flexible goals, and community challenges into one account. Thank you. We would like feedback on whether the recommendation feels useful and what activity people want to track next.”

## Live demo runbook

Aim for 2 minutes. Use a test account with non-personal demo data.

1. Open the website and sign in. Show the dashboard's weekly activity and current goal.
2. Open **Workouts** and save a short sample session with a past date and time.
3. Open **Goals**. Point out the recent-workout explanation and save or accept the suggestion.
4. Open **Progress**. Show workout history and daily step analytics. If the account has no synced steps, say so and skip that chart rather than implying data exists.
5. Open **Community**. Join a sample group or challenge and show its progress view.
6. Open the mobile app with the same account. Show the workout logger and, on a supported device, step tracking.

If a network or device issue interrupts the live demo, use screenshots captured from the real app beforehand. Do not invent activity counts or present sample data as real user results.

## Prepare before presenting

- Confirm that Supabase migrations have been applied in timestamp order.
- Copy the Supabase URL and publishable key into the local web and mobile environment files. Never show keys on screen.
- Confirm web sign-in, profile saving, workout saving, goal saving, community joining, and progress loading.
- Prepare a demo account with one or two sample workouts and a saved goal. Avoid using your personal workout history.
- Keep the website already open on the dashboard. Have the mobile app open and signed in before the pitch.
- For Android step tracking, install the AdaptiveFit development build. Expo Go can open the app, but Android pedometer access needs the development build.
- Keep a browser screenshot of the dashboard and a mobile screenshot ready in case the live network fails.
- Replace `[Your name and team]` and confirm that the wording matches what your team built.

## Likely questions

**What makes the goal adaptive?**  
It uses the user's logged workouts from the last seven days and compares that count with their current weekly workout goal. Meeting the goal raises the suggestion by one. Missing it lowers the suggestion by one. The user must accept it.

**Does the app use AI?**  
No. The current recommendation is a transparent rule. We chose it because the user can understand and review it.

**How do you protect user data?**  
Supabase Auth identifies the account. Row Level Security policies restrict personal rows to that account. Mobile apps contain only the public publishable key, never the service-role key.

**Does step tracking continue in the background?**  
Not in the current prototype. The app syncs pedometer updates while it is open and refreshes when the user returns. Android step tracking also needs a development build.

**What happens if a user misses a goal?**  
The prototype suggests a smaller weekly workout target. Users can keep their current goal or edit the target themselves.

**What would you build next?**  
Test the app on more devices, gather feedback on the goal rule, and evaluate Health Connect support for Android background step history.

## Claims to avoid

- Do not quote user growth, health outcomes, market size, or accuracy figures. The project has not supplied evidence for those claims.
- Do not call the recommendation AI or machine learning.
- Do not say steps sync while the app is closed.
- Do not describe the community as a chat or social feed. The current feature supports groups and challenges.
- Do not call the prototype production-ready or medically validated.
