# 0004: Database and data access

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decider:** Project owner

## Context

The app needs a database for the shared TMDB cache (movie rows with `last_fetched_at`, watch-provider data with its own `fetched_at`; see 0001/0002) and for user data (accounts, ratings, watchlist). Requirements:

- Free tiers only, with no unbounded pay-per-use billing. A free database that pauses or expires between job applications is a real problem.
- Works from serverless functions in a Next.js 16 App Router app (0003): pooled connections or an HTTP driver.
- Relational queries and clean upserts for refresh-on-read.
- Learnable and shippable solo by Jan 3, 2027, with Claude Code doing much of the implementation.
- Develops well on macOS; tests and CI need a database.
- Resume value for Software Engineer I/II roles.

Auth is decided separately in 0005, but it shares this database.

## Options considered

**Database provider (all Postgres)**

| Option | Free tier | At the limit | Inactivity | Main downside |
|---|---|---|---|---|
| **A. Neon** | Per project: 100 CU-hours/month, ~1 GB storage, 10 branches | Compute suspends until next month; no billing | No pause; scales to zero after 5 min, wakes in a few hundred ms | Cold-start latency; Free archives idle non-default branches; 10-branch cap |
| B. Supabase | 500 MB DB, 2 active projects | Upgrade needed | Pauses after 7 days of low activity | Needs a keep-alive cron to keep the portfolio link alive |
| C. Prisma Postgres | 200k operations/month, 2 GB | Stops accepting queries until the month resets | Scales to zero | A traffic burst can take the site down; docs inconsistent on limits |

Ruled out: PlanetScale (no free tier since April 2024), Turso (SQLite, conflicting inactivity-archiving docs).

**Data-access layer**

| Option | Summary | Main downside |
|---|---|---|
| **A. Drizzle** | TypeScript schema, SQL-like queries, SQL migration files via drizzle-kit | 1.0 is a release candidate with breaking changes; smaller job-posting presence than Prisma |
| B. Prisma 7 | `.prisma` schema DSL, generated client, mature Migrate | v7 setup changes (driver adapters, config file); most tutorials still show v6 |

## Decision

**Neon Postgres, accessed with Drizzle ORM, migrations managed by drizzle-kit.**

- Engine: PostgreSQL. Keep the local Docker major version the same as the Neon project's.
- ORM: `drizzle-orm` pinned to the stable **0.45.x** line (with the matching `drizzle-kit` 0.x). Don't adopt 1.0 until it's stable.
- Driver: `pg` (node-postgres) everywhere. Production connects to Neon's **pooled** connection string; local and CI connect to plain Postgres with the same driver.

## Consequences

**Schema and migrations**
- Schema lives in TypeScript under the data-access layer (e.g., `lib/db/schema.ts`).
- Workflow: `drizzle-kit generate` → review and commit the SQL migration files → `drizzle-kit migrate`. Use `drizzle-kit push` only for throwaway local experiments.
- Production migrations run as an explicit step (CI job or build step), to be decided in #6.
- Initial tables (outline, finalized in the backlog):
  - `movies`: `tmdb_id` PK, `imdb_id`, metadata columns, `last_fetched_at`
  - `movie_watch_providers`: `tmdb_id` + `region` key, provider payload, `fetched_at`
  - `ratings`: `user_id`, `tmdb_id`, score, timestamps; unique (`user_id`, `tmdb_id`)
  - `watchlist_items`: `user_id`, `tmdb_id`, `added_at`; unique (`user_id`, `tmdb_id`)
  - Auth tables from Better Auth (0005), generated as Drizzle schema
- Refresh-on-read uses `INSERT ... ON CONFLICT DO UPDATE` (Drizzle `onConflictDoUpdate`).

**Local development, tests, CI**
- Local: Postgres in Docker Compose (Docker Desktop or OrbStack on macOS); connection string in `.env.local`, never committed.
- Tests: Vitest unit tests for `services`/`providers`; integration tests against a real Postgres with migrations applied first.
- CI: GitHub Actions `services: postgres` container. No cloud database is needed for CI.

**Neon operations**
- Free plan: hitting a monthly limit suspends compute until the next month. Accepted for a portfolio project; check usage in the Neon console after launch.
- First request after 5 minutes idle pays a cold start of a few hundred ms. Accepted.
- Don't enable automatic per-preview Neon branches for the MVP (the 10-branch cap can block deployments). Revisit with cleanup after the MVP release (`v2027.1.0`).

**Effects on open decisions**
- **#5 Hosting** (decided in 0008: Vercel Hobby, with separate Neon projects for QA and production): Neon is host-agnostic. The Vercel Marketplace integration is optional convenience, not lock-in.
- **#6 CI/CD:** CI uses a Postgres service container; production migrations need a defined step.

**Unverified / to re-check**
- Resolved 2026-12-24: Free storage is 1 GB per project, raised from 0.5 GB.
- Resolved 2026-12-24: Neon's docs list no archiving exemption for the default branch. See the trade-offs in 0008.
- Record the exact pinned versions of `drizzle-orm` and `drizzle-kit` at setup, and put them in `CLAUDE.md` so Claude Code doesn't mix 0.x and 1.0 APIs.
