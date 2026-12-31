# 0008: Hosting and deployment

- **Status:** Accepted. Deployment method changed by 0009: GitHub Actions deploys instead of Vercel's Git integration.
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
| Production | `main` | `https://cinedex-app.vercel.app` | Neon project for production |
| QA | `dev` | `https://cinedex-app-qa.vercel.app`, assigned to `dev` (0009) | Neon project for QA |
| Local | any | `http://localhost:3000` | Postgres in Docker |

- Feature and Dependabot branches don't deploy during the MVP.
- Revisit a custom domain after `v2027.1.0`.

## Consequences

**Vercel setup**
- Set the production branch to `main`. A new project's first deployment is always a production deployment and uses the Production variables, whichever branch it comes from.
- Put production secrets in the Production environment. Add QA secrets as Preview variables limited to the `dev` branch.
- Each environment gets its own `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `TMDB_API_READ_ACCESS_TOKEN`.
- Turn off Vercel's automatic Git deployments in `vercel.json`. GitHub Actions deploys `main` and `dev` (0009).
- Set the function region to `iad1` in `vercel.json`, so it stays next to the databases. If the databases move, change it too.
- Keep Vercel's default protection on, so QA requires a Vercel login. Production stays public.

**Auth**
- If either URL above changes, update that environment's `BETTER_AUTH_URL`.

**Database**
- Two Neon projects keep QA from using production's compute and storage allowance.
- The projects are `cinedex-prod` and `cinedex-qa`, both on Postgres 18 in AWS US East 1 (N. Virginia). That is the same region as Vercel's `iad1`, where the app's functions run. A Neon project's region can't be changed later.

**Custom domain**
- Auth email (verification, reset, magic links) stays deferred (0005).
- Adding a domain later means updating production's `BETTER_AUTH_URL` and `trustedOrigins`.

**Effects on open decisions**
- **#6 CI/CD** (decided in 0009): GitHub Actions runs the checks, migrations, and deployments. Automated tests against QA would need Vercel's protection bypass.

**Trade-offs accepted**
- No per-PR preview deployments. PRs rely on CI and local testing until they reach QA.
- QA and production share one Hobby allowance. CPU time is probably the tightest limit; check usage after launch.
- If a limit is exceeded, the account can be paused, usually for 30 days, and doesn't resume by itself.
- Neon can archive a branch that is over 14 days old and unused for 24 hours, with no documented exemption for the default branch. It wakes on access, but the first request is slower.
- Hobby allows only personal or non-commercial use. Monetizing the app would mean changing plan or host.

**Unverified / to re-check**
- Vercel's terms don't specifically address portfolios used for job applications. This looks like personal, non-commercial use.
- Current domain prices, if we revisit buying one.
