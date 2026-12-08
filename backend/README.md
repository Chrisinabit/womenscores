# womenscores backend

## Setup

Set the database credentials and `SPORTMONKS_API_TOKEN` in `.env`, then install dependencies with `npm install`.

Apply the database migrations before starting the server:

```powershell
npm run db:migrate
```

The migrations add Sportmonks-specific ID columns and a current season ID while preserving existing local IDs and API-Football/sample rows. Those legacy rows remain in the database but are excluded from API responses. Migration 004 adds match detail JSONB fields, Sportmonks-ID-keyed players/events/lineups, season player statistics, and poll vote counts. Migration 006 adds a nullable lineup player-name column for compatibility with legacy databases; player names are read from the normalized `players` table. Migration 007 consolidates duplicate player-season rows and ensures their upsert key is unique. The migrations also create the indexes needed for upserts and synchronize local ID sequences. If `standings` already has duplicate `(league_id, team_id)` pairs, reconcile them before applying migration 001.

Start the API and five-minute live-fixture job with:

```powershell
npm run dev
```

## Sync behavior

- `POST /api/sync` and `POST /api/sync/enrich` discover leagues available to your token from `GET /leagues?include=currentSeason;country`, follow cursor pagination, and whitelist the requested women's competitions. League and current-season IDs are stored in the database.
- On startup and for either manual sync endpoint, the service imports standings, top scorers/assists, and fixtures from 14 days ago through 14 days ahead. The fixtures-by-date endpoint returns a single date, so the service requests each date with a filter for the selected league IDs.
- Fixture sync requests `participants;scores;venue;referees;events;lineups;statistics.type;tvstations.tvstation`. If the combined optional includes are rejected, the service retries each optional include independently so one restricted include does not prevent event or lineup upserts. Sync logs report the upserted enriched-match, event, lineup, and top-scorer counts.
- Sportmonks event type IDs are normalized to readable event names. After fixture enrichment, current-season player totals are recalculated from played-match events and lineups without reducing higher provider totals.
- The adaptive live-sync loop requests in-play scores every 25 seconds while a match is live or scheduled to start within 10 minutes, and every five minutes otherwise. It fully enriches live fixtures every three minutes and immediately refreshes a fixture when it finishes.
- API requests are serialized with a default one-second minimum interval. Set `SPORTMONKS_MIN_INTERVAL_MS` to match your subscription limits.
- In development, the manual endpoint is available without a token. In production, set `SYNC_API_SECRET` and send `Authorization: Bearer <secret>`; if it is unset, the endpoint is disabled.

## News feed endpoints

- The backend caches women's football RSS articles from BBC Sport and The Guardian at startup and refreshes the cache every 45 minutes. It retains the 100 most recent articles.
- `GET /api/news?limit=24&source=BBC%20Sport` returns cached articles. `limit` is optional and capped at 50; `source` can be `BBC Sport` or `The Guardian`.
- `POST /api/news/sync` triggers a feed refresh on demand.
- Article images come from the feed's own media tags: the widest accessible copy wins, so the 620px Guardian `media:content` beats its 140px thumbnail. BBC thumbnails are stored at a card-sized 800px path. Re-run a sync to rewrite `image_url` on articles cached before that behavior existed.

## Match detail endpoints

- `GET /api/matches` includes scorer names and minutes grouped by home and away team for match cards and result lists.
- `GET /api/matches/:id` returns match metadata, events, home/away lineups, statistics, broadcast stations, and poll totals. The `:id` is the local match ID returned by `GET /api/matches`.
- `GET /api/matches/:id/potm` returns candidates, vote totals, percentages, leaders, and the requesting browser's vote when sent `X-Voter-Token`.
- `POST /api/matches/:id/potm` accepts `{ "playerId": 123 }` with the same `X-Voter-Token` header. Voting is accepted only after the match is `finished`, and a browser can vote once per match. Tokens are SHA-256 hashed before storage; requests are also rate-limited per token in the running API process.
- `GET /api/leagues/:id/leaders` returns the current season's top scorers and assist leaders.
- `GET /api/search?q=<text>` searches synced club and player names.
- `POST /api/matches/:id/vote` accepts `{ "choice": "home" | "draw" | "away" }` and atomically increments that match's public vote count. Votes are currently anonymous and are not deduplicated.

Migration 009 creates `match_potm_votes` with a unique `(match_id, voter_token_hash)` constraint. Candidates are sourced from that match's lineups and event players/assisters, falling back to current-season players on the two teams when no match-level player data exists. The widget stays hidden if no candidates are available.

## Calendar feeds

- `GET /api/calendar?leagueId=<id>` serves upcoming scheduled fixtures for a competition as `text/calendar; charset=utf-8`.
- `GET /api/calendar?teamId=<id>` serves upcoming fixtures for a team. Add `leagueId=<id>` to scope the feed to its competition.
- Feeds include UTC start/end times, stable match UIDs, a 30-minute display reminder, competition, broadcast listings when available, and a link to WomenLiveScores. Fixture data currently does not include matchday/stage information.
- Competition pages provide a `webcal://` subscription link and a copyable HTTPS feed URL. Each upcoming fixture also offers Google Calendar and `.ics` event actions; downloaded `.ics` events include a 30-minute display reminder.

The frontend WhatsApp Channel link defaults to the current channel URL. Set `VITE_WHATSAPP_CHANNEL_URL` in the frontend build environment to change it. Set `VITE_API_BASE_URL` to the deployed backend origin so the calendar feed links target the API.

Example development request:

```powershell
Invoke-RestMethod -Method Post http://localhost:3000/api/sync
```

Never commit `.env` or expose the Sportmonks token in frontend code.
