# Cinedex

A movie tracking web app for finding, rating, and saving movies to watch.

**Status:** early development. The starter page is live at <https://cinedex-app.vercel.app>.

## Planned MVP

- Search for movies
- View movie details

If time allows before the first release: user accounts, movie ratings, a watchlist, and streaming platforms. See the [project brief](docs/project-brief.md) for the full scope.

## Tech stack

- Next.js 16 (App Router), React, and TypeScript
- Tailwind CSS
- Neon Postgres (chosen, not yet added)
- Drizzle ORM (chosen, not yet added)
- Better Auth (chosen, not yet added)
- Vercel (production and QA hosting)
- GitHub Actions (pull request checks and deployments)
- Vitest (unit tests)

## Getting started

Requires Node 24.

```bash
nvm use
npm install
npm run dev
```

Then open <http://localhost:3000>.

Other commands:

```bash
npm run lint       # ESLint
npm run typecheck  # generate route types, then type-check
npm test           # unit tests
npm run build      # production build
```

Pull requests into `dev` and `main` run all four in GitHub Actions.

[.env.example](.env.example) lists the variables needed by upcoming features.

## Documentation

- [Project brief](docs/project-brief.md)
- Decision records:
  - [0001: Movie metadata, posters, and external ratings sources](docs/decisions/0001-movie-metadata-and-ratings-sources.md)
  - [0002: Streaming availability source](docs/decisions/0002-streaming-availability-source.md)
  - [0003: Tech stack](docs/decisions/0003-tech-stack.md)
  - [0004: Database and data access](docs/decisions/0004-database-and-data-access.md)
  - [0005: Authentication](docs/decisions/0005-authentication.md)
  - [0006: Branching strategy and environments](docs/decisions/0006-branching-and-environments.md)
  - [0007: Release versioning](docs/decisions/0007-release-versioning.md)
  - [0008: Hosting and deployment](docs/decisions/0008-hosting-and-deployment.md)
  - [0009: CI/CD and testing](docs/decisions/0009-ci-cd-and-testing.md)

## Workflow

Feature branches merge into `dev` (QA) through pull requests. Releases merge `dev` into `main` (production) and are tagged.

Merging to `dev` deploys to QA once the checks pass. Production deploys also wait for manual approval.

## Data attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

Streaming availability data will come from JustWatch, via TMDB.

## License

No license is granted. All rights reserved.
