# Production Engine

Internal KPI dashboard for Tobio's. Next.js App Router, Supabase Postgres, Vercel.

The UI currently renders sample data that matches the 29 Dec 2026 spec. Live rows replace that sample after a successful sync.

## Local

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Data flow

Vercel Cron hits `/api/cron` every 15 minutes. Each source has its own sync route. Results land in the Supabase schema `production_engine`. Failures are written to `sync_runs` and `sync_alerts`, and posted to `ALERT_WEBHOOK_URL` when that is set.

Ad performance uses Atria until `META_ACCESS_TOKEN` and `META_AD_ACCOUNT_ID` are set. CSV/JSON import lives at `/api/import/ads`.

## Auth

Google sign-in through Supabase Auth. Only `@tobioshop.com` accounts are accepted. Enable the Google provider in Supabase and add the site URL plus `/auth/callback`.
