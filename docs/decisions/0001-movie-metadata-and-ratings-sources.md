# 0001: Movie metadata, posters, and external ratings sources

- **Status:** Accepted. Updated 2026-12-29: `imdb_id` is added with external ratings, not in the MVP. Updated 2027-01-02: checked against TMDB's full API terms (#19).
- **Date:** 2026-12-18
- **Decider:** Project owner

## Context

The app needs movie search, details, and posters for the MVP, and IMDb / Rotten Tomatoes / Metacritic scores later ("external ratings" is a post-MVP feature in the project brief). Constraints: free tiers only, non-commercial public repo, respect each source's terms (attribution, rate limits, caching), and a scope one person can ship by Jan 3, 2027.

## Options considered

| Option | Summary | Main downside |
|---|---|---|
| A. TMDB only | Full metadata, posters, credits, external IDs, community rating. Free for non-commercial use with attribution. | No IMDb / RT / Metacritic scores |
| **B. TMDB + OMDb** | TMDB as the backbone; OMDb adds IMDb, RT, and Metacritic scores keyed by IMDb ID | Second key, 1,000 requests/day cap on OMDb's free key |
| C. OMDb only | Simple lookups with multi-source ratings | Weak search, high-res posters need Patreon, thin catalog |

Also noted:
- **MDBList** returns per-source ratings (IMDb, RT critics and audience, Metacritic, Letterboxd, Trakt, and more) plus its own blended score, and can be looked up by TMDB ID. Not chosen: its API usage terms (docs.mdblist.com/docs/api_usage, checked 2026-12-18) require a paid VIP 20 supporter tier to show ratings publicly to visitors without their own MDBList account. The free plan covers only personal/household use, and the free "users connect their own account" setup would leave most visitors with no ratings.
- **IMDb's non-commercial datasets** were not chosen because they have no posters or search API.

## Decision

**Option B.**

- **TMDB** is the source of truth for movie metadata and posters (MVP).
- **OMDb** is the source for external ratings (IMDb, Rotten Tomatoes, Metacritic), built after the MVP per the brief. TMDB's own `vote_average` is the fallback when OMDb has no score.

## Consequences

**Terms we must follow**
- TMDB: non-commercial only; show the TMDB logo (less prominent than our own branding) plus the notice from section 3 of its [API terms](https://www.themoviedb.org/api-terms-of-use), not the shorter one in its FAQ; never keep TMDB data longer than 6 months, so refresh or delete older rows instead of only hiding them; no derivative APIs; no AI or machine learning features that use TMDB data, including training; don't use TMDB as general image hosting.
- OMDb: content is CC BY-NC 4.0, so credit OMDb and no commercial use. Free key: 1,000 requests/day. No high-res poster API on the free key, so posters always come from TMDB.

**Design**
- `tmdb_id` is the stable external key for movies. `imdb_id` (from TMDB external IDs) joins OMDb; add it as an optional column with the external ratings feature, because nothing uses it before then.
- Cache movie rows with `last_fetched_at`; refresh on read when stale (target 30–90 days, hard ceiling under 6 months).
- Fetch OMDb ratings lazily (when a user opens a movie), cache them, and stop calling OMDb once the daily cap is near; show TMDB's score or "unavailable" instead of failing the page.
- Each source sits behind a small provider/adapter interface in the backend so sources can be swapped or added without touching UI code.
- Posters load from TMDB's image CDN; don't copy images into our storage.
- API keys live in server-side environment variables, never in the frontend bundle or the repo.
- Attribution for TMDB and OMDb goes in the footer and an About page.

**Unverified / to re-check**
- OMDb's rights to redistribute RT and Metacritic scores, and its caching rules, aren't documented. Re-check omdbapi.com before building the ratings feature. Accepted risk for a non-commercial project: label each score with its source wherever it's shown.
- TMDB's rate limit is a soft limit that can change without notice; build backoff on HTTP 429.
- Resolved 2027-01-02 (#19): the full TMDB API terms (last updated 2023-10-20) were checked against our plans. They list "search engine" among examples of commercial use. We read that as not covering a free, non-commercial portfolio app, but TMDB hasn't confirmed it.
