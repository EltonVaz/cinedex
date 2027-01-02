# Cinedex

A movie tracking web app for finding, rating, and saving movies to watch.

**Status:** early development. The starter page is live at <https://cinedex-app.vercel.app>.

## Planned MVP

- Search for movies
- View movie details

The next release adds user accounts, movie ratings, and a watchlist. See the [project brief](docs/project-brief.md) for the full scope.

## Tech stack

- Next.js 16 (App Router), React, and TypeScript
- Tailwind CSS
- Postgres 18 (local Docker; Neon for QA and production)
- Plain SQL migrations (Postgrator) and typed SQL queries (PgTyped)
- Better Auth (chosen, not yet added)
- Vercel (production and QA hosting)
- GitHub Actions (pull request checks and deployments)
- Vitest (unit and integration tests)

## Getting started

Requires Node 24, plus Docker (OrbStack or Docker Desktop) for the database.

```bash
nvm use
npm install
npm run dev
```

Then open <http://localhost:3000>. The app doesn't use the database yet.

Search needs a free TMDB [API Read Access Token](https://www.themoviedb.org/settings/api). Add it to `.env.local`, then restart the dev server:

```bash
TMDB_API_READ_ACCESS_TOKEN=your-token
```

### Local database

1. Start Postgres. The first start creates two databases: `cinedex` for development and `cinedex_test` for integration tests.

   ```bash
   docker compose up -d --wait
   ```

2. Add these lines to `.env.local` (throwaway local credentials):

   ```bash
   DATABASE_URL=postgresql://cinedex:cinedex@localhost:5432/cinedex
   DATABASE_URL_UNPOOLED=postgresql://cinedex:cinedex@localhost:5432/cinedex
   ```

3. Apply the migrations:

   ```bash
   npm run db:migrate
   ```

`docker compose down` stops Postgres and keeps the data. `docker compose down -v` also deletes the data.

To change the database:

1. Add the next numbered file to [database/migrations/](database/migrations/), such as `0002.do.ddl-add-movie-details.sql`. Use `ddl` for structure changes and `dml` for data changes. Never edit a migration after it is merged.
2. Run `npm run db:migrate`.
3. Update the queries in [database/queries/](database/queries/) if needed, then run `npm run db:types`.
4. Commit the SQL and the generated `.queries.ts` files together.

See [decision record 0010](docs/decisions/0010-sql-migrations-and-queries.md) for the full rules.

### Commands

```bash
npm run lint       # ESLint
npm run typecheck  # generate route types, then type-check
npm test           # unit tests, no database needed
npm run build      # production build

# Database: these need Postgres running
npm run db:migrate        # apply migrations
npm run db:types          # generate types for the SQL queries
npm run db:check          # fail if the query types are out of date
npm run test:integration  # integration tests
```

Pull requests into `dev` and `main` run all of these except `db:types` in GitHub Actions.

[.env.example](.env.example) lists all environment variables. Some are for upcoming features.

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
  - [0010: SQL migrations and queries](docs/decisions/0010-sql-migrations-and-queries.md)
  - [0011: Visual design](docs/decisions/0011-visual-design.md)

## Workflow

Feature branches merge into `dev` (QA) through pull requests. Releases merge `dev` into `main` (production) and are tagged.

Merging to `dev` deploys to QA once the checks pass. Production deploys also wait for manual approval. Both apply database migrations after the build and before the deploy, and a failed migration stops the deploy.

## Data attribution

This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

Streaming availability data will come from JustWatch, via TMDB.

## License

No license is granted. All rights reserved.
