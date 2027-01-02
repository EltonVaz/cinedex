# Project Brief: Movie Tracking App (Letterboxd-style)

## Goal
A portfolio project, built as if it were a small startup: sprints, backlog, PRs, releases.

## Target outcome
A deployed, basic initial MVP. Jan 3, 2027 is a goal, not a hard deadline. It doesn't need to be big. A small, working, live version is the goal. Everything else goes in the backlog for later.

## Planning approach
Don't assume fixed weekly hours. Plan by release, sized by scope, and keep the backlog strictly prioritized so there is always a shippable MVP.

## Timeline
- Dec 18-23, 2026: planning and decisions (data sources, stack, database, auth, hosting, MVP scope, backlog).
- From Dec 24: repo setup, hello-world deploy, then build and release `v2027.1.0`, followed by `v2027.2.0`. No hard deadlines.

## MVP scope
Agreed on 2026-12-24, updated on 2027-01-01.

First release, `v2027.1.0`, in this order:
1. CI: lint, type-check, unit tests, build (#8)
2. Hello-world deploy to production (#9)
3. QA environment on `dev` (#10)
4. Database setup and tests against Postgres (#17), then migrations in the QA and production pipeline (#18)
5. Site layout and shared styles (#33)
6. Movie search (#19)
7. Movie data and caching (#20), then the movie details page (#21)
8. TMDB attribution: footer and About page (#22)
9. Error, loading, and not-found states (#23)
10. Mobile and accessibility pass (#24)
11. Final QA, README, and the release (#25)

Next release, `v2027.2.0`. Finish #29 first: stop migration errors from printing row values in public logs. Then, in this order (issues not written yet):

12. Email/password accounts
13. Rate movies (our own ratings)
14. "My ratings" page
15. Watchlist

Accounts and ratings ship together.

Later:
- Streaming platforms on the details page
- Trending movies on the home page: this week's top 5 from TMDB, below the search box (idea from #19)
- Search suggestions: a dropdown of matching movies while typing; choosing one opens its details page. Wait for a pause in typing to limit TMDB calls, and support the keyboard and screen readers. Needs #21 (idea from #19)
- Director in search results, using directors already saved in our database (#20) where possible (idea from #19)
- More than 20 search results: load the next 20 automatically when scrolling. Keep the TMDB credit reachable, and keep the scroll position when going back (idea from #19)
- Sort search results by rating: TMDB's or our own users' ratings, falling back to TMDB's default order. TMDB's search can't sort, so decide how to sort beyond the movies already loaded (idea from #19)
- Light mode. The MVP is dark only
- See ratings from popular external sources (e.g., IMDb, Rotten Tomatoes). This also adds the `imdb_id` column to `movies` (0001)
- Side-by-side comparison of external ratings and community ratings
- Reviews and a watch diary
- Create lists and rankings
- Filter the watchlist by my streaming services
- Import from a Letterboxd export
- Password reset and email verification (needs a domain)
- End-to-end tests
- Shared "movie night" list for groups
- Recommendations
- "Find tickets" link for movies in theaters: links out to a ticketing site, no in-app purchase (check the site's linking terms first)

Not planned: GitHub sign-in and a demo account.

TMDB's own user score isn't shown in the MVP. It stays the fallback for external ratings later (0001).

## Fixed constraints
- Everything on free tiers. Not commercial.
- GitHub for repo, Issues, Projects board, milestones, and Releases. Public repo.
- VS Code for frontend and backend. Claude Code for implementation.
- Solo developer.
- Development machine: Mac (macOS). Tools and setup steps must work on macOS.

## Open decisions
1. ~~Data/API sources~~: decided in 0001 and 0002.
2. ~~Tech stack~~: decided in 0003.
3. ~~Database~~: decided in 0004 and 0010.
4. ~~Authentication~~: decided in 0005.
5. ~~Hosting and deployment~~: decided in 0008.
6. ~~CI/CD and testing~~: decided in 0009.

## What this project should demonstrate
Real user auth, sensible schema design, third-party API integration with caching and rate-limit handling, tests, CI, live deployment, clear README and decision records, and a visible process (issues, PRs, releases).

## Process
- Sprint 0: research and decisions, repo setup, CI, hello-world deploy, templates
- One milestone per release (e.g., `v2027.1.0`); work through its issues in priority order
- Branching: feature branches → `dev` (QA) → `main` (production). See 0006.
- Releases use calendar versioning, `vYEAR.RELEASE.PATCH` (see 0007). The first release (`v2027.1.0`) is the deployed MVP.

## Current status
Updated 2027-01-02. Update this section when a work item is finished.

- **Live:** https://cinedex-app.vercel.app (starter page). Deployed by GitHub Actions from `main` after approval in the `PROD` environment.
- **QA:** https://cinedex-app-qa.vercel.app (home page with movie search, and a temporary page for each movie; requires a Vercel login). Deployed automatically from `dev` after the checks pass.
- **Released:** nothing yet. The first release is `v2027.1.0`.
- **Databases:** separate Neon projects for QA and production. Both have an empty `movies` table. No page reads the database yet.
- **Done from the MVP scope:** items 1-6 (#8, #9, #10, #17, #18, #33, #19). Migrations run automatically before each QA and production deploy, and a failed migration stops the deploy.
- **Next:** #20, movie data and caching. It gets a movie's details from TMDB and saves them in the database.
- **Before accounts (`v2027.2.0`):** #29 must be finished before any personal data is stored.
- **On hold:** no more merges to `main` until TMDB attribution is done (#22).
- **Open follow-ups:**
  - #15, confirm Dependabot updates deploy to QA.
  - Dependabot's `glob` alert. Postgrator 8.0.1 doesn't allow the fixed version, but it doesn't use the affected options. Don't downgrade Postgrator to fix it.

- [ ] Accounts created as needed
- [x] Data sources researched and chosen
- [x] Framework stack chosen (frontend, backend, BaaS)
- [x] DB and auth chosen
- [x] Hosting chosen
- [x] CI/CD chosen
- [x] MVP scope defined
- [x] Backlog written for `v2027.1.0` (#8-#10, #17-#25, #33)
- [x] Release plan drafted
- [x] Repo set up (scaffold, docs, Dependabot, branch protection)
- [ ] GitHub Projects board, labels, and issue templates set up
- [x] Hello-world deploy (2026-12-29)

## Decisions made
- 0001 (2026-12-18): TMDB for movie metadata and posters (MVP); OMDb for external ratings (post-MVP), with TMDB's score as fallback. See `docs/decisions/0001-movie-metadata-and-ratings-sources.md`.
- 0002 (2026-12-18): TMDB watch providers (JustWatch data) for streaming availability; links go to TMDB's watch page, no deep links. "Which platforms carry this movie" was an MVP stretch item; moved to "Later" on 2026-12-29. See `docs/decisions/0002-streaming-availability-source.md`.
- 0003 (2026-12-18): Next.js 16 (App Router, React, TypeScript) as a single full-stack app; no BaaS as the application backend. Favors Vercel for hosting and a serverless-friendly database. See `docs/decisions/0003-tech-stack.md`.
- 0004 (2026-12-24): Neon Postgres (free plan); `pg` driver on Neon's pooled URL; local Docker Postgres and a Postgres service container in CI. See `docs/decisions/0004-database-and-data-access.md`.
- 0005 (2026-12-24): Better Auth (1.7.x), connected through `pg`; sign-in is email/password without verification; database sessions. GitHub sign-in and the demo account were dropped during scope planning. Email verification, reset, and magic links wait for a verified sending domain. See `docs/decisions/0005-authentication.md`.
- 0006 (2026-12-24): Two long-lived branches mapped to environments: `dev` (default, QA) and `main` (production). Feature PRs squash into `dev`; release PRs merge `dev` into `main` and are tagged. No release branches for now. See `docs/decisions/0006-branching-and-environments.md`.
- 0007 (2026-12-24): Calendar versioning for releases, `vYEAR.RELEASE.PATCH`; the MVP is `v2027.1.0`. See `docs/decisions/0007-release-versioning.md`.
- 0008 (2026-12-24): Vercel Hobby, one project: `main` is production, `dev` is QA on a fixed preview URL; other branches don't deploy. Separate Neon projects for QA and production. No custom domain for the MVP. See `docs/decisions/0008-hosting-and-deployment.md`.
- 0009 (2026-12-24): GitHub Actions runs checks, then migrations, then deploys to Vercel with the CLI; Vercel's Git deployments are off. QA deploys automatically; production waits for approval. Vitest for unit and integration tests; end-to-end tests come after the MVP. See `docs/decisions/0009-ci-cd-and-testing.md`.
- 0010 (2026-12-29): Plain SQL instead of Drizzle. Postgrator runs numbered migrations in `database/migrations/`; PgTyped generates typed functions from SQL query files. See `docs/decisions/0010-sql-migrations-and-queries.md`.
- 0011 (2027-01-01): Dark only, red-orange accent, and the Sora font, with one shared header. See `docs/decisions/0011-visual-design.md`.
