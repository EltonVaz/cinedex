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
- `npm test`: unit tests (Vitest)

## Architecture (0003)

Single full-stack Next.js app. Create the `lib/` layers as features need them.

- `app/`: pages, UI, and thin Route Handlers
- `lib/services/`: caching, refresh-on-read, and business rules
- `lib/providers/`: external API adapters (TMDB now, OMDb later)
- Data-access layer under the services (e.g. `lib/db/`)

## Key rules

- Secrets live only in server environment variables. Provider modules import `server-only`.
- Never use the `NEXT_PUBLIC_` prefix for keys or secrets.
- Use Server Components and Route Handlers. No Cache Components or PPR before the MVP release (`v2027.1.0`).
- When added, keep `drizzle-orm` on 0.45.x (not 1.0) and `better-auth` on 1.7.x (not 1.8). Record the exact pinned versions here, including `drizzle-kit`.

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
- QA and production have separate Neon projects and secrets.

## CI/CD and testing (0009)

Set up:

- `.github/workflows/ci.yml` runs two jobs on PRs into `dev` and `main`: `checks` (lint, type-check, unit tests) and `build`. Don't add path filters or rename the jobs.
- `.github/workflows/deploy.yml` runs on pushes to `dev` and `main`: it calls `ci.yml`, then builds and deploys with the Vercel CLI. Vercel's Git deployments are off (`vercel.json`).
  - `deploy-qa` (`dev`, `QA` GitHub environment) starts automatically after the checks pass. Never use `--prod` in it.
  - `deploy-production` (`main`, `PROD` GitHub environment) waits for the owner's approval.
  - Each branch has its own concurrency group. Never cancel a deploy in progress.
- The Vercel CLI version is pinned in `deploy.yml`. Bump it by hand.
- Vitest for unit tests. `server-only` is aliased to an empty module in `vitest.config.mts`.
- Remove `passWithNoTests` from `vitest.config.mts` when adding the first service test.

Not set up yet: migrations and integration tests. When adding them:

- Both deploy jobs apply migrations after the build and before the deploy.
- Vitest for integration tests too. No end-to-end tests before the MVP release.
- Generate migrations with `drizzle-kit generate`; apply them with the migration script, not `drizzle-kit migrate`.
- Schema changes must work with the previous app version: add first, remove in a later release.
- Pages must not read the database at build time.

## MVP scope

The agreed scope and order are in `docs/project-brief.md`. Build only what the current issue asks for. GitHub sign-in and a demo account are not planned. If something isn't covered by the issue, the brief, or a decision record, ask first.
