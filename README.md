# AdaptiveFit

AdaptiveFit is a beginner-friendly fitness platform with a Next.js web app, an Expo mobile app, and Supabase for authentication and PostgreSQL.

## Project layout

- `apps/web`: Next.js App Router website
- `apps/mobile`: Expo application using Expo Router
- `packages/shared`: framework-independent types and business rules
- `supabase/migrations`: database changes kept as SQL migrations

## Current features

- Supabase email/password authentication and profile setup.
- Manual workout logging on the website and mobile app.
- Mobile pedometer tracking with daily step summaries.
- Account-saved activity goals and a simple, explainable workout recommendation.
- Progress analytics for workouts and synced steps.
- Community groups and fitness challenges.

## Getting started

Use Node.js 22.13 or newer (22.23.3 is pinned in `.nvmrc`). Install dependencies from the project root with `npm ci`. Copy `.env.example` into the app-specific environment files and add your own Supabase project URL and publishable key. Never put a service-role key in either app or commit local environment files.

Start the website with `npm run dev:web` and the Expo app with `npm run dev:mobile`. Run `npm run typecheck` and `npm run build:web` before publishing. See `apps/mobile/README.md` for the Android development-build requirement for pedometer support. Apply the SQL migrations in timestamp order using the instructions in `supabase/README.md`.

See `docs/architecture.md` for the current system design and known platform limits.
See `docs/deployment.md` for Vercel, Supabase, and Expo EAS setup.

For a presentation tonight, open `docs/pitch-deck.html` in a browser and use the arrow keys. Presenter copy, demo steps, setup checks, and likely questions are in `docs/pitch-kit.md`.
