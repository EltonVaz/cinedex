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

## MVP scope
Agreed on 2026-12-24. The first release is `v2027.1.0`.

Must ship, in this order:
1. CI: lint, type-check, unit tests, build
2. Hello-world deploy to production
3. QA environment on `dev`
4. Database setup, migrations, and tests against Postgres
5. Movie search
6. Movie details page, cached in our database
7. TMDB attribution: footer and About page
8. Error and empty states
9. Mobile layout
10. Final QA, README, and the release

If there's time before the release, in this order:

11. Email/password accounts
12. Rate movies (our own ratings)
13. "My ratings" page
14. Watchlist
15. Streaming platforms on the details page

Accounts and ratings ship together or not at all. Anything unfinished moves to the next release.

Later:
- Popular movies on the home page
- See ratings from popular external sources (e.g., IMDb, Rotten Tomatoes)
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
3. ~~Database~~: decided in 0004.
4. ~~Authentication~~: decided in 0005.
5. ~~Hosting and deployment~~: decided in 0008.
6. ~~CI/CD and testing~~: decided in 0009.

## What this project should demonstrate
Real user auth, sensible schema design, third-party API integration with caching and rate-limit handling, tests, CI, live deployment, clear README and decision records, and a visible process (issues, PRs, releases).

## Process
- Sprint 0: research and decisions, repo setup, CI, hello-world deploy, templates
- One milestone for the whole MVP (`v2027.1.0`); after it, flexible-length sprints with one milestone each
- Branching: feature branches → `dev` (QA) → `main` (production). See 0006.
- Releases use calendar versioning, `vYEAR.RELEASE.PATCH` (see 0007). The first release (`v2027.1.0`) is the deployed MVP.

## Current status
Updated 2026-12-29. Update this section when a work item is finished.

- **Live:** https://cinedex-app.vercel.app (starter page). Deployed by GitHub Actions from `main` after approval in the `PROD` environment.
- **Released:** nothing yet. The first release is `v2027.1.0`.
- **Done from the MVP scope:** items 1-2 (#8, #9).
- **Next:** item 3, QA (#10). Then write the issues for items 4-10, starting with the database.

- [ ] Accounts created as needed
- [x] Data sources researched and chosen
- [x] Framework stack chosen (frontend, backend, BaaS)
- [x] DB and auth chosen
- [x] Hosting chosen
- [x] CI/CD chosen
- [x] MVP scope defined
- [ ] Backlog written (items 1-3 are issues #8-#10)
- [x] Release plan drafted
- [x] Repo set up (scaffold, docs, Dependabot, branch protection)
- [ ] GitHub Projects board, labels, and issue templates set up
- [x] Hello-world deploy (2026-12-29)

## Decisions made
- 0001 (2026-12-18): TMDB for movie metadata and posters (MVP); OMDb for external ratings (post-MVP), with TMDB's score as fallback. See `docs/decisions/0001-movie-metadata-and-ratings-sources.md`.
- 0002 (2026-12-18): TMDB watch providers (JustWatch data) for streaming availability; links go to TMDB's watch page, no deep links. "Which platforms carry this movie" becomes an MVP stretch item. See `docs/decisions/0002-streaming-availability-source.md`.
- 0003 (2026-12-18): Next.js 16 (App Router, React, TypeScript) as a single full-stack app; no BaaS as the application backend. Favors Vercel for hosting and a serverless-friendly database. See `docs/decisions/0003-tech-stack.md`.
- 0004 (2026-12-24): Neon Postgres (free plan) with Drizzle ORM (pinned 0.45.x) and drizzle-kit SQL migrations; `pg` driver on Neon's pooled URL; local Docker Postgres and a Postgres service container in CI. See `docs/decisions/0004-database-and-data-access.md`.
- 0005 (2026-12-24): Better Auth (1.7.x) with the Drizzle adapter; sign-in is email/password without verification; database sessions. GitHub sign-in and the demo account were dropped during scope planning. Email verification, reset, and magic links wait for a verified sending domain. See `docs/decisions/0005-authentication.md`.
- 0006 (2026-12-24): Two long-lived branches mapped to environments: `dev` (default, QA) and `main` (production). Feature PRs squash into `dev`; release PRs merge `dev` into `main` and are tagged. No release branches for now. See `docs/decisions/0006-branching-and-environments.md`.
- 0007 (2026-12-24): Calendar versioning for releases, `vYEAR.RELEASE.PATCH`; the MVP is `v2027.1.0`. See `docs/decisions/0007-release-versioning.md`.
- 0008 (2026-12-24): Vercel Hobby, one project: `main` is production, `dev` is QA on a fixed preview URL; other branches don't deploy. Separate Neon projects for QA and production. No custom domain for the MVP. See `docs/decisions/0008-hosting-and-deployment.md`.
- 0009 (2026-12-24): GitHub Actions runs checks, then migrations, then deploys to Vercel with the CLI; Vercel's Git deployments are off. QA deploys automatically; production waits for approval. Vitest for unit and integration tests; end-to-end tests come after the MVP. See `docs/decisions/0009-ci-cd-and-testing.md`.
