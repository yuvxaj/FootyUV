# FootyUV

**Football, all in one place.**

[FootyUV](https://footyuv.netlify.app/) is a football dashboard built to bring match updates, fixtures, results, leagues, teams, players and football news together in one place.

**Live:** https://footyuv.netlify.app/

## What it offers

- **Matches:** Browse upcoming fixtures, recent results and ongoing matches.
- **Leagues:** Explore competitions, league tables and top scorers.
- **Teams & Players:** Check team information, squads and player profiles.
- **Football News:** Read the latest headlines from multiple football news sources.
- **Search:** Find available leagues, teams, fixtures and news stories.
- **Match Calendar:** Move between yesterday, today and tomorrow, or pick a specific date.
- **User Accounts:** Sign in and manage followed teams, leagues and players.

## Tech Stack

- **Frontend:** Next.js 14, React, TypeScript
- **Styling:** CSS
- **Football Data:** football-data.org API
- **Authentication & Database:** Supabase
- **News:** RSS feeds from BBC Sport, Premier League and other football sources
- **Deployment:** Netlify

## Getting Started

To run FootyUV locally:

```bash
git clone https://github.com/YOUR_USERNAME/footyuv.git
cd footyuv
npm install
```

Create a `.env.local` file in the project root and add the required environment variables.

```env
FOOTBALL_DATA_TOKEN=your_football_data_token

NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Supabase Setup

FootyUV uses Supabase for authentication and user-specific features.

1. Create a Supabase project.
2. Add your project URL and publishable/anon key to `.env.local`.
3. Open the SQL Editor in your Supabase dashboard.
4. Run the SQL script from `supabase/schema.sql`.

## Football Data & Updates

FootyUV uses football-data.org to fetch football information.

- Match data is checked every 60 seconds while the dashboard is open.
- Match requests use a 30-second server-side revalidation window.
- Other football data uses different cache durations depending on the request.
- News headlines are collected from multiple RSS feeds and refreshed every 5 minutes.
- News can also be refreshed manually from the News page.

Live updates depend on the football data provider, its API limits and how quickly it publishes new information. The dashboard is not a second-by-second live data service.

**Running without an API key:** If `FOOTBALL_DATA_TOKEN` is not configured, FootyUV uses clearly labelled demo fixtures and sample player data. Demo scores and match states are simulated and should not be treated as actual football results.

## A Note on Search

Search is based on the data currently available to the application.

- News search checks article headlines and summaries from the fetched RSS stories.
- Global search covers available leagues, teams and fixtures.
- Player profiles depend on records supported by the football data provider. Searching for any arbitrary player name is not guaranteed to return a result.

## Environment & Security

Use `.env.example` as a reference when configuring the project.

Never commit `.env.local`, private API tokens or other secret credentials to GitHub.

---

**FootyUV** — Made for the love of football.
