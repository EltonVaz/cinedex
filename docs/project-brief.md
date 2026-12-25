# Project Brief: Movie Tracking App (Letterboxd-style)

## Goal
A portfolio project, built as if it were a small startup: sprints, backlog, PRs, releases.

## Target outcome
A deployed, basic initial MVP by Jan 3, 2027. It doesn't need to be big. A small, working, live version is the goal. Everything else goes in the backlog for later.

## Planning approach
Don't assume fixed weekly hours. Use flexible-length sprints sized by scope, and keep the backlog strictly prioritized so there is always a shippable MVP.

## Timeline
- Dec 18-23, 2026: planning and decisions (data sources, stack, database, auth, hosting, MVP scope, backlog).
- Dec 24 - Jan 3: repo setup, hello-world deploy, then build and deploy the MVP.
- After Jan 3: polish and later features, no fixed deadline.

## Feature ideas (to be prioritized into MVP vs. later)
Likely MVP candidates, to be confirmed during scope planning:
- Search for movies and view details
- User accounts
- Rate movies
- Watchlist

Likely after the MVP:
- Create lists and rankings
- See ratings from popular external sources (e.g., IMDb, Rotten Tomatoes)
- See which streaming platforms carry a movie, with a link to watch it
- Side-by-side comparison of external ratings and community ratings
- Filter the watchlist by my streaming services
- Import from a Letterboxd export
- Shared "movie night" list for groups
- Recommendations
- "Find tickets" link for movies in theaters: links out to a ticketing site, no in-app purchase (check the site's linking terms first)

Challenge this split if the research suggests a different one. For example, if a data source makes streaming info easy, it could move up.

## Fixed constraints
- Everything on free tiers. Not commercial.
- GitHub for repo, Issues, Projects board, milestones, and Releases. Public repo.
- VS Code for frontend and backend. Claude Code for implementation.
- Solo developer.
- Development machine: Mac (macOS). Tools and setup steps must work on macOS.

## Open decisions
1. ~~Data/API sources~~: decided in 0001 and 0002.
2. ~~Tech stack~~: decided in 0003.
3. ~~Database~~: decided in 0004.
4. ~~Authentication~~: decided in 0005.
5. ~~Hosting and deployment~~: decided in 0008.
6. ~~CI/CD and testing~~: decided in 0009.

## What this project should demonstrate
Real user auth, sensible schema design, third-party API integration with caching and rate-limit handling, tests, CI, live deployment, clear README and decision records, and a visible process (issues, PRs, releases).

## Process
- Sprint 0: research and decisions, repo setup, CI, hello-world deploy, templates
- Flexible-length sprints, one milestone each
- Branching: feature branches → `dev` (QA) → `main` (production). See 0006.
- Releases use calendar versioning, `vYEAR.RELEASE.PATCH` (see 0007). The first release (`v2027.1.0`) is the deployed MVP.

## Current status
- [ ] Accounts created as needed
- [x] Data sources researched and chosen
- [x] Framework stack chosen (frontend, backend, BaaS)
- [x] DB and auth chosen
- [x] Hosting chosen
- [x] CI/CD chosen
- [ ] MVP scope defined
- [ ] Backlog written
- [ ] Sprint and release plan drafted
- [ ] Repo and board set up
- [ ] Hello-world deploy

## Decisions made
- 0001 (2026-12-18): TMDB for movie metadata and posters (MVP); OMDb for external ratings (post-MVP), with TMDB's score as fallback. See `docs/decisions/0001-movie-metadata-and-ratings-sources.md`.
- 0002 (2026-12-18): TMDB watch providers (JustWatch data) for streaming availability; links go to TMDB's watch page, no deep links. "Which platforms carry this movie" becomes an MVP stretch item. See `docs/decisions/0002-streaming-availability-source.md`.
- 0003 (2026-12-18): Next.js 16 (App Router, React, TypeScript) as a single full-stack app; no BaaS as the application backend. Favors Vercel for hosting and a serverless-friendly database. See `docs/decisions/0003-tech-stack.md`.
- 0004 (2026-12-24): Neon Postgres (free plan) with Drizzle ORM (pinned 0.45.x) and drizzle-kit SQL migrations; `pg` driver on Neon's pooled URL; local Docker Postgres and a Postgres service container in CI. See `docs/decisions/0004-database-and-data-access.md`.
- 0005 (2026-12-24): Better Auth (1.7.x) with the Drizzle adapter; MVP sign-in is GitHub OAuth plus email/password without verification (plus a seeded demo account); database sessions. Email verification, reset, and magic links wait for a verified sending domain. See `docs/decisions/0005-authentication.md`.
- 0006 (2026-12-24): Two long-lived branches mapped to environments: `dev` (default, QA) and `main` (production). Feature PRs squash into `dev`; release PRs merge `dev` into `main` and are tagged. No release branches for now. See `docs/decisions/0006-branching-and-environments.md`.
- 0007 (2026-12-24): Calendar versioning for releases, `vYEAR.RELEASE.PATCH`; the MVP is `v2027.1.0`. See `docs/decisions/0007-release-versioning.md`.
- 0008 (2026-12-24): Vercel Hobby, one project: `main` is production, `dev` is QA on a fixed preview URL; other branches don't deploy. Separate Neon projects for QA and production. No custom domain for the MVP. See `docs/decisions/0008-hosting-and-deployment.md`.
- 0009 (2026-12-24): GitHub Actions runs checks, then migrations, then deploys to Vercel with the CLI; Vercel's Git deployments are off. Vitest for unit and integration tests; end-to-end tests come after the MVP. See `docs/decisions/0009-ci-cd-and-testing.md`.
