# 0003: Tech stack (frontend, backend, backend-as-a-service)

- **Status:** Accepted. Updated 2027-01-02: search results use Next.js's fetch cache (#19).
- **Date:** 2026-12-18
- **Decider:** Project owner

## Context

The app needs a frontend framework and a backend, and we had to decide whether a backend-as-a-service (BaaS) should replace or sit alongside a custom backend. Requirements:

- Free tiers only, with no unbounded pay-per-use billing.
- A small MVP shipped solo between Dec 24, 2026 and Jan 3, 2027, with Claude Code doing much of the implementation.
- Develops well on macOS in VS Code.
- Resume value for Software Engineer I/II roles.
- Fits 0001/0002: TMDB and OMDb keys stay server-side, and the app uses one shared cache with refresh-on-read and rate-limit handling.
- Supports what the brief says the project should demonstrate: real auth, schema design, API integration with caching, tests, CI, and live deployment.

The owner's work stack (AngularJS + .NET Framework) was not treated as a constraint either way.

Database, auth, hosting, and CI/CD are separate decisions (#3–#6).

## Options considered

| Option | Summary | Main downside |
|---|---|---|
| **A. Next.js 16 full-stack (React + TypeScript)** | One app: UI plus server-side Route Handlers. One language, one repo, one deployment. | Complex framework (server/client boundary, caching rules); frequent security releases |
| B. React SPA + Express 5 API (TypeScript) | Classic split with an explicit REST API | Most setup work (two deployments, CORS, cross-origin auth); free always-on server hosting sleeps when idle |
| C. React SPA + Supabase (BaaS) | Hosted Postgres, auth, and Edge Functions | Pre-decides DB and auth; free projects pause after a week of low activity; less visible backend work |
| D. React SPA + ASP.NET Core API (.NET 10 LTS) | Deepest backend in the owner's strongest language | Same two-deployment overhead as B; no good free .NET host (Azure F1 is 60 CPU min/day and not for production; container hosts sleep or cap hours) |
| E. Angular 22 + ASP.NET Core | Coherent enterprise stack | Same hosting issue as D; smaller job market than React |

Also ruled out:
- **Firebase:** Cloud Functions require the pay-as-you-go Blaze plan, which breaks the free-tier constraint.
- **FastAPI:** two languages and the same hosting problem as B.
- **SvelteKit and Nuxt:** smaller job markets.

## Decision

**Option A: Next.js 16 (App Router) with React and TypeScript, as a single full-stack app.**

- Server-side code (Route Handlers and server-only modules) is the backend.
- **No BaaS as the application backend.** The TMDB caching and rate-limit layer is a centerpiece of the project and should be our own code. A provider's hosted database or auth can still be used as a component, to be decided in #3 and #4.

## Consequences

**Architecture**
- Layers:
  - `app/`: pages, UI, and thin Route Handlers
  - `lib/services/`: caching, refresh-on-read, and business rules
  - `lib/providers/`: TMDB adapter now, OMDb later (see 0001)
  - a data-access layer under the services
- Unit tests target `services` and `providers`.
- API keys live only in server environment variables. Provider modules import `server-only`, and keys never use the `NEXT_PUBLIC_` prefix.
- The shared cache lives in the database, because serverless instances don't share memory. MVP rate-limit handling is the DB cache plus retry with backoff on HTTP 429. A distributed rate limiter comes after the MVP.
- Search results are cached for one day with Next.js's built-in fetch cache, not in the database (#19). Movie details still use the database (#20).
- For the MVP, stick to Server Components and Route Handlers. Skip advanced features (Cache Components, PPR) until after the MVP release (`v2027.1.0`).
- Start on the latest patched 16.5.x release and enable Dependabot on day one. Next.js ships frequent security releases; the Dec 15, 2026 release fixed eight high-severity issues.

**Effects on open decisions**
- **#3 Database:** must work from serverless functions, through connection pooling or an HTTP driver.
- **#4 Auth:** needs a Next.js App Router integration. Decide it together with the database, since most auth libraries store users and sessions there.
- **#5 Hosting** (decided in 0008: Vercel Hobby): favors Vercel Hobby, but we're not locked in. Hobby is first-party, allows personal non-commercial use, includes 1M function invocations a month per the docs, and pauses instead of billing when limits are exceeded.
- **#6 CI/CD** (decided in 0009): GitHub Actions for lint, type-check, tests, migrations, and deployments. Per-PR preview deployments are off for the MVP (0008).

**Trade-offs accepted**
- Next.js has a steep learning curve. We mitigate it by keeping to simple patterns for the MVP.
- Some backend logic lives inside framework conventions. We mitigate it with the explicit `services` and `providers` layers.
- One language (TypeScript) shows less backend-language breadth than a C# API would.

**Unverified / to re-check**
- Vercel's pricing page and docs disagreed on Hobby function invocations (100k vs 1M a month). On 2026-12-24 the docs said 1M (0008). Check the dashboard after the first deploy.
