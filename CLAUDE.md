@AGENTS.md

# Cinedex

Movie tracking app. Context: `docs/project-brief.md`. Decisions: `docs/decisions/`.

## Commands

- `nvm use`: switch to Node 24
- `npm install`: install dependencies
- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm run lint`: ESLint
- `npm run typecheck`: generate Next.js route types, then type-check
- `npm test`: unit tests (Vitest), no database
- `docker compose up -d --wait`: start local Postgres 18 (databases `cinedex` and `cinedex_test`)
- `npm run db:migrate`: apply migrations to `DATABASE_URL_UNPOOLED`
- `npm run db:types`: generate types for the SQL queries from the migrated database
- `npm run db:check`: fail if a query doesn't fit the database or its types are out of date. It leaves the regenerated files in place to review and commit
- `npm run test:integration`: integration tests, needs local Postgres

## Architecture (0003)

Single full-stack Next.js app. Create the `lib/` layers as features need them.

- `app/`: pages, UI, and thin Route Handlers
- `lib/services/`: caching, refresh-on-read, and business rules
- `lib/providers/`: external API adapters (TMDB now, OMDb later)
- `lib/db/`: connection code and integration tests. Get the connection pool with `getPool()`; importing it must not connect or throw
- `database/` (0010): `migrations/`, `queries/` (SQL and generated `.queries.ts` files), `scripts/`, and `init/` (creates the local test database)

## Key rules

- Secrets live only in server environment variables. Provider modules import `server-only`.
- Never use the `NEXT_PUBLIC_` prefix for keys or secrets.
- Use Server Components and Route Handlers. No Cache Components or PPR before the MVP release (`v2027.1.0`).
- Dark only. Use the shared color and font names from `app/globals.css`, not new color values (0011).
- Ask the owner before choosing any username, password, or other credential, even for local use.
- Keep these pinned to exact versions: `postgrator` 8.0.1, `@pgtyped/runtime` 2.6.0, `@pgtyped/cli` 2.6.0, `pg` 8.23.1, `@types/pg` 8.23.1.
- When added, keep `better-auth` on 1.7.x (not 1.8) and record its exact version here.

## Database changes (0010)

- Write migrations by hand in `database/migrations/`: `NNNN.do.ddl-description.sql` for structure, `NNNN.do.dml-description.sql` for data. Use two files if a change needs both.
- Always use the next number. Never edit, rename, or delete a migration after it is merged; fix mistakes with a new one. There are no "undo" migrations.
- All pending migrations run in one transaction, so don't write `BEGIN`, `COMMIT`, or statements that can't run in one.
- Schema changes must work with the previous app version: add first, remove in a later release.
- Give each query its own file: `database/queries/<table>/<query-name>.sql`, such as `movies/find-movie.sql`. Use snake_case columns and camelCase aliases (`tmdb_id AS "tmdbId"`). Leave PgTyped's `camelCaseColumnNames` off: it changes only the types.
- After changing a migration or query, run `db:migrate` and `db:types`, and commit the generated files. Never edit them by hand.
- No stored procedures. Business rules live in `lib/services/`.

## Workflow

- Branches (0006): `dev` is the default branch (QA); `main` is production.
- One issue per branch, created from `dev`; PRs into `dev`, squash-merged. Never commit directly to `dev` or `main`.
- Only release PRs from `dev` and hotfixes go into `main`, using a merge commit.
- Use Conventional Commits, one line only; details go in the PR description. Don't add `Co-Authored-By` lines.
- Releases are tagged on `main` as `vYEAR.RELEASE.PATCH` (0007). `package.json` stays at `0.0.0` until the first release.
- Never commit `.env` files. Only `.env.example` is tracked, and it holds no values.
- Never run `git commit` or `git push`. Leave changes in the working tree, then list the changed files and suggest a commit message. The owner commits and pushes.

## Hosting (0008)

- Vercel Hobby, one project: `main` deploys to production, `dev` to QA. Other branches don't deploy.
- Production: https://cinedex-app.vercel.app (public).
- QA: https://cinedex-app-qa.vercel.app (assigned to `dev` in Vercel, requires a Vercel login).
- QA and production have separate Neon projects and secrets. Neon URLs use `sslmode=verify-full`.
- Functions run in `iad1` (`vercel.json`), next to the databases.

## CI/CD and testing (0009)

- `.github/workflows/ci.yml` runs three jobs on PRs into `dev` and `main`: `checks` (lint, type-check, unit tests), `build` (no database), and `integration` (`db:migrate`, `db:check`, and `test:integration` on a Postgres 18 service). Don't add path filters or rename the jobs.
- `.github/workflows/deploy.yml` runs on pushes to `dev` and `main`: it calls `ci.yml`, then builds and deploys with the Vercel CLI. Vercel's Git deployments are off (`vercel.json`).
  - `deploy-qa` (`dev`, `QA` GitHub environment) starts automatically after the checks pass. Never use `--prod` in it.
  - `deploy-production` (`main`, `PROD` GitHub environment) waits for the owner's approval.
  - Both deploy jobs run `db:migrate` after the build and before the deploy, so a failed migration stops the deploy. Set `DATABASE_URL_UNPOOLED` from the matching GitHub environment, on that step only. Never run `db:check` against Neon.
  - Each branch has its own concurrency group. Never cancel a deploy in progress.
- The Vercel CLI version is pinned in `deploy.yml`. Bump it by hand.
- Vitest projects: `unit` (`*.test.ts`) and `integration` (`*.integration.test.ts`). `server-only` is aliased to an empty module in `vitest.config.mts`.
- Integration tests always use `cinedex_test` at the fixed URL in `lib/db/test-setup.ts`, never an environment variable. The setup applies migrations first.
- Remove `--passWithNoTests` from the `test` script when adding the first service test.
- Pages must not read the database at build time.
- No end-to-end tests before the MVP release.

## MVP scope

The agreed scope and order are in `docs/project-brief.md`. Build only what the current issue asks for. GitHub sign-in and a demo account are not planned. If something isn't covered by the issue, the brief, or a decision record, ask first.
