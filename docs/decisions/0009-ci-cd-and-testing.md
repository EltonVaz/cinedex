# 0009: CI/CD and testing

- **Status:** Accepted. Updated 2026-12-29: production deployments wait for manual approval; QA deploys automatically. Test commands agreed for #17, and migrations moved to plain SQL (0010).
- **Date:** 2026-12-24
- **Decider:** Project owner

## Context

`dev` deploys to QA and `main` to production (0006), hosted on Vercel Hobby with a separate Neon project for each environment (0008). We need automated checks on pull requests, a test setup, and a safe way to run database migrations. Requirements:

- Free tiers only.
- Migrations finish before the new code goes live, and a failed migration stops the deployment.
- Small enough to set up alongside the MVP, due Jan 3, 2027.

## Options considered

**Migrations and deployment**

| Option | Migrates before go-live? | Secrets | Main downside |
|---|---|---|---|
| A. Vercel's build command runs migrations | Yes | Vercel only | Deploys on merge without waiting for checks on the merged commit |
| B. GitHub Actions migrates while Vercel deploys from Git | No, they race | GitHub and Vercel | Vercel's Deployment Checks can hold production, but not QA |
| **C. GitHub Actions migrates, then deploys with the Vercel CLI** | Yes | GitHub and Vercel | A pipeline and a Vercel token to maintain |

**End-to-end tests**

| Option | Main downside |
|---|---|
| **After the MVP** | Async Server Components have no automated tests at first, because Vitest doesn't support them |
| One Playwright test in the MVP | Takes time from features before Jan 3 |
| Playwright against QA | Needs Vercel's protection bypass, and only finds problems after merging |

## Decision

**Option C: GitHub Actions runs the checks, applies migrations, and deploys with the Vercel CLI. Vercel's automatic Git deployments are turned off.** This changes how 0008 deploys, not where.

**Vitest for unit and integration tests. End-to-end tests wait until after the MVP.**

A was simpler and gives the same migration order. C was chosen because it deploys only after checks pass on the merged commit and shows the whole release in one place.

## Consequences

**Pull request checks**

The same checks run on PRs into `dev` and `main`, and all are required to merge:

| Job | Runs | Added |
|---|---|---|
| `checks` | Lint, type-check, unit tests | First |
| `build` | `next build`, with no database or secrets | First |
| `integration` | Migrations and integration tests on a Postgres service container, plus a check that the query types match the database | With the first schema PR |

- Make a check required only after its job exists, or it blocks every PR.
- Don't use path filters on these workflows. A skipped required workflow also blocks the PR.
- Don't require branches to be up to date. Release merge commits exist only on `main`, so the rule would block the next release PR.

**Deployment**

A push to `dev` or `main` runs these steps in order, stopping at the first failure:

1. Run the same checks on the merged commit.
2. Production only: wait for the owner to approve the deployment in GitHub.
3. Pull the environment's settings and build with the Vercel CLI.
4. Apply migrations to that environment's database.
5. Deploy the finished build.

- Production requires approval, so nothing goes live only because of a merge. It uses GitHub's required reviewers setting, which is free for public repositories. The owner is the reviewer, so leave "Prevent self-review" off.
- QA needs no approval, so it always follows `dev`. Its separate database keeps production data out of reach.
- Reject a waiting production deployment that isn't wanted. Until it is approved or rejected, newer ones wait behind it.
- The checks run through a reusable workflow: the deploy workflow calls `ci.yml`. The app therefore builds twice per deploy, once in the checks and once with the Vercel CLI.
- Turn off Git deployments in `vercel.json`, and set the install command to `npm ci`. Vercel's default, `npm install`, rewrites `package-lock.json`:

  ```json
  {
    "$schema": "https://openapi.vercel.sh/vercel.json",
    "git": {
      "deploymentEnabled": false
    },
    "installCommand": "npm ci",
    "regions": ["iad1"]
  }
  ```

- Each branch has its own concurrency group, so a production deployment waiting for approval doesn't block QA. Run one deployment at a time per environment, and never cancel one in progress. GitHub keeps only one run waiting, so a newer push replaces an older waiting run.
- Pin the Vercel CLI version in the workflow and bump it by hand. Dependabot doesn't track it.
- QA deployments pass the branch name to the CLI (`--git-branch` when pulling, `githubDeployment=1` and `githubCommitRef` metadata when deploying) so `dev`'s variables and domain apply.
- Give QA a fixed `*.vercel.app` address by assigning a project domain to the `dev` branch. The GitHub repository is connected to the Vercel project for this. Vercel's GitHub app can access only this repository.
- Deploy `main` first. A new Vercel project's first deployment is always production.

**Production checklist**

One approval covers the build, the migrations, and the deploy, so check everything before approving.

- Before merging `dev` into `main`: the latest QA deploy passed, QA works, and the new migrations are the expected ones and only add things. Use a merge commit.
- Before approving: the run is for that merge on `main`, and all its checks passed.
- After it finishes: the log lists the expected migrations, and the live site works.

**Rollback**

- The normal way is a PR that reverts the change. QA redeploys automatically; production needs approval.
- For a quick QA rollback, re-run the last good deploy run in GitHub Actions. The next merge to `dev` replaces it.
- For a quick production rollback, use Vercel's Instant Rollback. Hobby can go back only to the previous production deployment, and new deployments don't reach the live address until the rollback is undone.
- None of these undo migrations.

**Migrations**

- Migrations are SQL files written by hand. A short script using Postgrator applies them everywhere: locally, in CI, and in both environments. It shows the failing SQL (0010).
- `npm run db:check` runs after the migrations. It fails if a query no longer fits the database, or if the committed query types are out of date (0010).
- Migrations use Neon's direct connection (`DATABASE_URL_UNPOOLED`). The app keeps using the pooled one.
- If a migration fails, all pending migrations roll back, nothing deploys, and the old version stays live. Fix it through a new PR.
- The old code runs briefly on the new schema, and stays on it if the deploy step fails. Schema changes must therefore work with the previous version: add first, remove in a later release.
- If the migrations succeed but the deploy step fails for a temporary reason, re-run the failed job. Migrations that already ran are skipped. If the code is the problem, fix it through a new PR and leave the database as it is.
- Rolling back a deployment doesn't undo its migrations.
- A failed migration prints the full database error, which can include values from the failing row, and this repo's Actions logs are public. Before accounts ship (`v2027.2.0`, #29), change the script so it doesn't print row values.
- Pages must not read the database at build time, because the build runs before migrations.

**Secrets**

| Where | What |
|---|---|
| GitHub environment `QA` (only `dev` can use it) | QA `DATABASE_URL_UNPOOLED`, `VERCEL_TOKEN` |
| GitHub environment `PROD` (only `main` can use it) | Production `DATABASE_URL_UNPOOLED`, `VERCEL_TOKEN` |
| Vercel | The app's runtime secrets, as listed in 0008 |

- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` aren't secret. Store them as variables in the same GitHub environments.
- Use a separate Vercel token for each environment. Limit each one to this project and give it an expiry date.
- Pull request workflows use no real secrets, only test values.

**Tests**

- Vitest 5 for unit tests of `services` and `providers`, and for integration tests against Postgres.
- Importing `server-only` fails in Vitest, so the config needs an alias to the package's empty module.
- Two commands, split by file name: `npm test` runs `*.test.ts` with no database, and `npm run test:integration` runs `*.integration.test.ts` against Postgres.
- `passWithNoTests` applies only to `npm test`, until the first service test is added. The integration job must fail if it finds no tests.
- Keep logic in `services`, where it can be tested. Check pages by hand in QA before each release.

**Tooling**

- Pin TypeScript to `~6.0.3`. The linter requires a version below 6.1.
- Stay on ESLint 10. Version 9 is no longer supported. The install warnings come from plugins that don't list version 10 yet.
- The type-check script is `next typegen && tsc --noEmit`. Plain `tsc` fails on a fresh checkout.
- Keep Google Fonts. The build needs network access, which GitHub's runners have. Self-host the fonts if downloads make builds unreliable.

**Scope**

- For the MVP: the three checks, the deployment workflow, the migration script, and tests for services. Auth tests ship with accounts in `v2027.2.0` (0005).
- Later: one Playwright test against a local build in CI, coverage reports, per-PR previews, a separate database role for the app that can't change tables, and a check that only `dev` or hotfix branches target `main`.

**Trade-offs accepted**

- More setup before the MVP than option A, and a pipeline to maintain.
- The Vercel tokens stored in GitHub must be replaced before they expire.
- Until a deployment is approved, production is behind `main`.
- A merge to `dev` changes QA right away. Hold other merges during final QA for a release.
- QA and production share one Vercel project, so the token in `QA` can also deploy to production. The separate GitHub environments isolate the database credentials, not Vercel access. With no approval on QA, the `dev`-only limit on that environment is the main protection.
- For the MVP, the app and migrations use the same database role, so the app's own credential can also change tables.
- Vercel's system variables, such as `VERCEL_URL`, aren't available during the build.

**Unverified / to re-check**

- Resolved 2026-12-30 (#18): migrations work on Neon in QA and production. A missing database secret stopped the first QA deploy at the migration step, and nothing was deployed. Rolling back a migration that fails partway was tested only on local Postgres.
- Resolved 2026-12-30 (#18): the build works when Vercel secrets can't be read back. No page uses them yet, so check again when one does.
- Whether Hobby blocks CLI deployments when the latest commit's author is Dependabot. Vercel documents an author check for private repositories; one third-party report describes it for CLI deployments too. Tracked in #15.
