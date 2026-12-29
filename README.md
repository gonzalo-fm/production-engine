# Production Engine

Internal KPI dashboard for Tobio's. Next.js App Router, Supabase Postgres, Vercel.

The UI reads a snapshot from Supabase schema `production_engine`. Until a live sync writes real rows, that snapshot is sample data matching the 29 Dec 2026 spec, and every page labels it as sample.

## Local

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Data flow

Vercel Cron hits `/api/cron` every 15 minutes. The request must send `Authorization: Bearer $CRON_SECRET`. Each source has its own sync route. Results land in `production_engine`. Failures are written to `sync_runs` and `sync_alerts`, and posted to `ALERT_WEBHOOK_URL` when that is set.

Ad performance uses Atria until `META_ACCESS_TOKEN` and `META_AD_ACCOUNT_ID` are set. CSV/JSON import lives at `/api/import/ads`.

## Auth

Google sign-in through Supabase Auth. Only `@tobioshop.com` accounts are accepted. Enable the Google provider in Supabase and add the site URL plus `/auth/callback`.

`ALLOW_SAMPLE_PREVIEW` and `NEXT_PUBLIC_ALLOW_SAMPLE_PREVIEW` keep the sample dashboard visible before Google login is configured. Set both to `false` after that.
