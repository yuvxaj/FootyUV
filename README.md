# FootyUV

A football-first dashboard built with Next.js 14, React and TypeScript.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local` and add your provider credentials to enable live football data and Supabase features.

## Data freshness and live behaviour

- The dashboard requests the selected match dates on load and polls the match endpoint every **60 seconds** while it is open. The football-data.org match request is configured with a **30-second** Next.js revalidation window. This is near-live polling, not a guaranteed second-by-second live feed; provider plan limits and provider update speed still apply.
- League, team, player and match detail requests use server-side revalidation windows in `lib/provider.ts` (typically 30 seconds to 1 day depending on the data).
- Headlines are merged from BBC Sport football, Premier League, European football and Champions League RSS feeds, deduplicated, and cached for **5 minutes**. The home feed and News page refresh automatically every **5 minutes** while open; the News page also has a manual refresh control.
- Without `FOOTBALL_DATA_TOKEN`, the app intentionally displays labelled **DEMO** fixtures and generated sample data. These are not real-world scores or fixtures, even though their simulated match states evolve with time.

## Environment

See `.env.example` for the required keys. Never commit `.env.local` or API secrets.

## Supabase

Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`, then run `supabase/schema.sql` in the Supabase SQL Editor.

## Search coverage

The news-page search matches story headlines and RSS summaries among the latest fetched stories; it cannot guarantee a result for a player if the current RSS feeds have no story mentioning that player. The global navigation search covers the available competition/team/fixture records and is not a global player database. football-data.org v4 does not provide a general name-search endpoint for every player, so arbitrary names such as Neymar or Messi are not guaranteed to resolve as player profiles. Demo player records are fictional.

## Match date navigation

The match centre provides Yesterday, Today and Tomorrow quick selectors plus a compact dark calendar popup for choosing any date. The selected date is shown with the surrounding day before and day after.
