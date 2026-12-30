# 0002: Streaming availability source

- **Status:** Accepted
- **Date:** 2026-12-18
- **Decider:** Project owner

## Context

The brief lists "see which streaming platforms carry a movie, with a link to watch it" and "filter the watchlist by my streaming services" as post-MVP features, and asked whether any free source gives direct links to the services. Constraints: free tiers only, non-commercial public repo, respect source terms. TMDB is already the metadata source (see 0001).

## Options considered

| Option | Summary | Main downside |
|---|---|---|
| **A. TMDB watch providers** | Per-country stream/rent/buy/free providers with logos, powered by JustWatch. Comes in the same details call as metadata (`append_to_response=watch/providers`). | No deep links: the `link` goes to TMDB's watch page, 2–3 hops from the service |
| B. TMDB providers + Movie of the Night deep links | Option A plus a direct "Watch on X" button from the Streaming Availability API | Second source; free plan is 1,000 requests/month |
| C. Movie of the Night only | Availability, deep links, quality, price, leaving dates. Free plan has all features, 1,000 requests/month; commercial use allowed with attribution. | Tight quota for every page view; separate integration |
| D. Watchmode | Availability; free Developer plan 2,500 credits/month | Non-commercial, 3 countries, 30-day cache limit; app deep links appear paid-only |

JustWatch's own API is partner-only (no self-serve free tier), so it wasn't an option.

## Decision

**Option A: TMDB watch providers only.** For a personal resume project, showing where a movie streams is enough; a one-click deep link isn't worth a second source and a monthly quota.

## Consequences

**Terms we must follow**
- Credit JustWatch as the source of watch-provider data wherever it's shown (e.g., "Streaming data by JustWatch" next to the provider logos, and on the About page). TMDB says it will revoke API access for non-compliant use.
- All TMDB terms from 0001 apply (attribution, 6-month cache ceiling, non-commercial).

**Design**
- Fetch providers in the existing TMDB details call; no extra request or key.
- Store provider data with its own `fetched_at` and a short refresh window (about 1–7 days), since availability changes often. This is much shorter than the metadata refresh window.
- Region: default to `US` for the MVP; keep the region as a parameter so a user setting can be added later.
- "Watch" links point to the TMDB watch page from the `link` field. Don't build or scrape service deep links.
- Keep TMDB provider IDs; they're what a future "filter my watchlist by my services" feature would use.
- Provider data sits behind the same backend provider interface as metadata, so a deep-link source can be added later without UI rewrites.

**Scope**
- "Which platforms carry this movie" was an MVP stretch item, since it costs no extra API calls. It moved to "Later" on 2026-12-29.
- "Filter watchlist by my services" stays post-MVP.
- Movie of the Night deep links stay in the backlog as an optional enhancement (revisit its quota and terms first).

**Unverified / to re-check**
- TMDB provider data is daily from JustWatch and can lag or have regional gaps; show it as "may vary" rather than guaranteed.
