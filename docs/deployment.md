# AdaptiveFit deployment guide

This project contains a Next.js website, an Expo mobile app, and a Supabase database. Deploy each part separately: Vercel for the website, Expo Application Services (EAS) for mobile builds, and Supabase for authentication and PostgreSQL.

## Before deployment

- Use Node.js 22.13 or newer. The repository pins Node 22.23.3 in `.nvmrc`, which also matches the SDK 58 EAS build profile.
- Keep the root `package-lock.json`; install from the repository root with `npm ci` so npm resolves all three workspaces consistently.
- Create a Git repository and push it to a private or public GitHub repository before connecting Vercel or EAS Build. This folder currently has no Git history or remote.
- Apply every SQL file in `supabase/migrations` in filename order to the production Supabase project. Confirm that Row Level Security is enabled and test with a non-admin account.
- Put only the project URL and publishable key in app configuration. Never use a Supabase service-role key in either client app.

## Website on Vercel

1. Import the repository into Vercel and choose `apps/web` as the Root Directory. Keep **Include files outside the root directory** enabled because the app depends on `packages/shared` and the root npm lockfile.
2. Select Next.js as the framework. Use the root npm workspace install command `cd ../.. && npm ci` if Vercel does not select it automatically. Set the Build Command to `cd ../.. && npm run build:web`; leave the Next.js output directory at its default.
3. In Vercel Project Settings → Environment Variables, add these values for Production and Preview:

   - `NEXT_PUBLIC_SUPABASE_URL` — the production Supabase project URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the matching publishable key.

4. Deploy a preview first. In Supabase Auth → URL Configuration, set the Site URL to the final website origin and add the callback URL `https://YOUR_DOMAIN/auth/callback` to Redirect URLs. Add the production and preview origins you will use.
5. Verify sign-in, sign-out, profile saving, workout saving, goals, progress, and community membership on the deployed URL.

Do not put environment files in Git. Local `.env.local` is for development; Vercel needs its own environment variable entries.

## Mobile builds with EAS

The app has EAS profiles for development, internal Android preview, and production store builds. Before a build:

1. From `apps/mobile`, run `npx eas-cli login` and then `npx eas-cli build:configure` if EAS asks to create a project. Keep any generated `extra.eas.projectId` in `app.json`.
2. In Expo project environment settings, create `development`, `preview`, and `production` environments. Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to each with the corresponding Supabase values.
3. Create the internal Android APK with `npx eas-cli build --profile preview --platform android`.
4. When ready for store review, build with `npx eas-cli build --profile production --platform all` and submit only after completing store metadata, screenshots, privacy details, and signing setup.

The current app identifiers are `com.adaptivefit.mobile` for both platforms. Treat these as provisional until you confirm your team owns the identifiers and that they have not already been registered by another app. App store identifiers cannot be casually changed after publication.

## Local release checks

Run these from the repository root before deployment:

```powershell
npm ci
npm run typecheck
npm run build:web
npm exec --workspace @adaptivefit/mobile -- expo config --type public
```

Expo Go is for development. Use an EAS development or preview build to verify native pedometer behavior, especially on Android. Background step tracking is not implemented, so describe step syncing as active while the app is open.

The GitHub Actions workflow at `.github/workflows/ci.yml` runs the same typecheck, website build, and Android bundle checks on pushes to `main` and pull requests. It uses placeholder public Supabase values for build-time checks; configure real project values in Vercel and Expo environments for interactive use.

Run `npm audit` before release. The current SDK 58 dependency tree has three moderate `minimatch` advisories through Expo's `@expo/fingerprint` package. npm's automatic forced fix would downgrade Expo to SDK 52, so do not use `npm audit fix --force`; revisit this after Expo publishes a patched SDK 58 fingerprint dependency.

## Rollback and operations

- Keep the last known good Vercel deployment available for rollback.
- Apply future database changes only through a new timestamped migration; do not edit a migration that has already been applied to production.
- Use separate Supabase projects for preview and production when possible. If you use one project, clearly label test data and avoid real personal data in demos.
- Rotate a publishable key only through Supabase and update both web and Expo environment settings. Never expose a service-role key in browser or mobile configuration.
