# Outreach (web app)

The MeetMinded-style app for the creator scout: Today, All creators, Where we look, Daily runs.
Same shell, fonts and colors as growth.meetminded.com and lookout.meetminded.com (only the brand color differs).

- Next.js 16 + Tailwind v4, Google sign-in for @meetminded.com only (Auth.js).
- Reads the `candidates` and `scout_runs` tables in Supabase that the daily GitHub Actions run (`.github/workflows/daily-scout.yml`) fills.
- Nothing is sent to creators from the app. You reach out yourself and set the status.

## Run locally

```bash
cd web
npm install
DEMO=1 AUTH_SECRET=dev AUTH_TRUST_HOST=1 npm run dev   # made-up data, no login
```

## Go live (Vercel, root directory `web`)

1. Supabase: run `../supabase/schema.sql` once.
2. Env vars from `.env.example` (Google OAuth client with redirect `https://<domain>/api/auth/callback/google`).
3. GitHub repo secrets for the daily run: `ANTHROPIC_API_KEY`, `APIFY_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
