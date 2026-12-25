# 0008: Hosting and deployment

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decider:** Project owner

## Context

The app is a single Next.js 16 app (0003) with Neon Postgres (0004) and Better Auth (0005). It needs hosting that:

- Runs on a free tier with no unbounded pay-per-use billing.
- Gives `dev` a stable QA URL alongside production on `main`, each with its own secrets and database (0006).
- Can run Better Auth's default password hashing (0005).
- Is quick to set up, for an MVP by Jan 3, 2027.

We also had to decide whether to buy a custom domain, which would unlock auth email.

## Options considered

Limits checked on 2026-12-24.

| Option | QA and production | Free limits | Main downside |
|---|---|---|---|
| **A. Vercel Hobby** | One project: `main` is production, `dev` is a preview branch with a fixed URL and its own variables | 1M function invocations, 4 CPU-hours, 100 GB transfer a month; 100 deployments a day | Non-commercial use only; a paused account must be resumed by hand |
| B. Netlify Free | Two sites, because per-context environment variables need a paid plan | 300 credits a month, 15 per production deploy | At most 20 production deploys a month, before any traffic; both sites share the credits |
| C. Cloudflare Workers Free | Two Workers, through the OpenNext adapter | 100,000 requests a day, 10 ms CPU per request | 10 ms is too little for scrypt password hashing, so email/password sign-in would fail |

## Decision

**Vercel Hobby, as one Vercel project, with a separate Neon project for each environment. No custom domain for the MVP.**

| Environment | Branch | URL | Database |
|---|---|---|---|
| Production | `main` | `<project>.vercel.app` | Neon project for production |
| QA | `dev` | `<project>-git-dev-<scope>.vercel.app` | Neon project for QA |
| Local | any | `http://localhost:3000` | Postgres in Docker |

- Feature and Dependabot branches don't deploy during the MVP.
- Revisit a custom domain after `v2027.1.0`.

## Consequences

**Vercel setup**
- Set the production branch to `main`. A new project's first deployment is always a production deployment and uses the Production variables, whichever branch it comes from.
- Put production secrets in the Production environment. Add QA secrets as Preview variables limited to the `dev` branch.
- Each environment gets its own `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and GitHub OAuth credentials.
- Limit deployments to the two long-lived branches in `vercel.json`:

  ```json
  {
    "$schema": "https://openapi.vercel.sh/vercel.json",
    "git": {
      "deploymentEnabled": {
        "**": false,
        "main": true,
        "dev": true
      }
    }
  }
  ```

- Keep Vercel's default protection on, so QA requires a Vercel login. Production stays public.

**Auth**
- The production and QA GitHub OAuth apps use the URLs above for their callbacks. Renaming the Vercel project changes the QA URL, so update the callback and `BETTER_AUTH_URL` if that happens.

**Database**
- Two Neon projects keep QA from using production's compute and storage allowance.

**Custom domain**
- Auth email (verification, reset, magic links) stays deferred (0005).
- Adding a domain later means updating the production OAuth callback, `BETTER_AUTH_URL`, and `trustedOrigins`.

**Effects on open decisions**
- **#6 CI/CD:** Vercel builds and deploys from Git; GitHub Actions runs the checks. Still to decide: how migrations run for each environment. Automated tests against QA would need Vercel's protection bypass.

**Trade-offs accepted**
- No per-PR preview deployments. PRs rely on CI and local testing until they reach QA.
- QA and production share one Hobby allowance. CPU time is probably the tightest limit; check usage after launch.
- If a limit is exceeded, the account can be paused, usually for 30 days, and doesn't resume by itself.
- Neon can archive a branch that is over 14 days old and unused for 24 hours, with no documented exemption for the default branch. It wakes on access, but the first request is slower.
- Hobby allows only personal or non-commercial use. Monetizing the app would mean changing plan or host.

**Unverified / to re-check**
- Vercel's terms don't specifically address portfolios used for job applications. This looks like personal, non-commercial use.
- Confirm that the `**` pattern blocks branch names containing a slash (e.g., `feat/search`) when `vercel.json` is added.
- Whether a shorter `*.vercel.app` name can be assigned to `dev`. The generated branch URL works either way.
- Current domain prices, if we revisit buying one.
