# Web app

Start the development server from the repository root with `npm run dev:web`.

For Supabase email/password authentication, copy the root `.env.example` values into `apps/web/.env.local`, fill in the Supabase Project URL and Publishable key, then restart the server. In Supabase Auth URL settings, set the local Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL.
