# AdaptiveFit mobile

Expo React Native app with Supabase email/password sign-in, pedometer step tracking, and manual workout logging.

## Connect Supabase

Copy the Project URL and Publishable key from the same Supabase project used by the web app into this app's `.env` file:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

These values are public app configuration keys. Do not add a service-role key to a mobile app.

## Start the app

From the repository root, run `npm run dev:mobile`. Sign in with the same AdaptiveFit account used on the web. Use **Enable step tracking** to grant motion permission, or use **Log a workout** to save an activity, date and time, duration, and optional notes to your account.

On iPhone, you can open the project in Expo Go to try step tracking. On Android, Expo Go does not include the permission required by the pedometer, so the app opens but step tracking needs a development build. Install Android Studio and its Android SDK, then from `apps/mobile` run `npx expo run:android` to build and install AdaptiveFit. For later sessions, start Metro with `npx expo start --dev-client` and open the installed AdaptiveFit development app.

Step summaries are saved for the local calendar day. The app syncs while it is open and reloads the day's total after midnight or when you return to the app. Pedometer events stop while the app is in the background, so background step totals are not included yet.
