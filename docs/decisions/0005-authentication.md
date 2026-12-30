# 0005: Authentication

- **Status:** Accepted. Sign-in methods reduced on 2026-12-24 during MVP scope planning: GitHub OAuth and the demo account were dropped. Updated 2026-12-29: connects through `pg` instead of the Drizzle adapter (0010).
- **Date:** 2026-12-24
- **Decider:** Project owner

## Context

The brief requires real user auth. The app is Next.js 16 App Router on serverless functions (0003), with Neon Postgres (0004) and plain SQL (0010). Requirements: free tiers only, a current App Router integration, sound security basics (password hashing, session expiry, CSRF), and shippable by Jan 3, 2027.

Constraint found during research: free transactional email (e.g., Resend: 100/day, 3,000/month) can only send to arbitrary recipients from a **verified domain you own**. The project has no domain yet (#5), so email verification, password reset, and magic links can't ship in the MVP.

## Options considered

| Option | Summary | Main downside |
|---|---|---|
| **A. Better Auth** | Open-source (MIT) TypeScript library; users and sessions live in our Postgres; built-in App Router handler | We own more setup; acquired by Vercel in July 2026 (still MIT and maintained) |
| B. Clerk | Hosted auth with prebuilt UI; free up to 50k monthly retained users | Users live in Clerk (webhook sync); shows less of our own auth work; production may need a custom domain (docs conflict) |
| C. Supabase Auth | Hosted auth, 50k MAU free | Only sensible with Supabase's database, which pauses after 7 days idle |

Ruled out: Auth.js / NextAuth (security-patch maintenance only; its maintainers point new projects to Better Auth), Neon Auth (managed Better Auth, still beta).

## Decision

**Better Auth (stable 1.7.x), connected to our Neon database through `pg`.**

**Sign-in method**
- **Email + password, without email verification.**

**Dropped on 2026-12-24**
- GitHub OAuth and a seeded demo account. Both were in the original decision, but the owner chose a smaller scope.

Accounts ship together with ratings in `v2027.2.0` (updated 2026-12-29).

**Deferred until a verified sending domain exists (post-MVP)**
- Email verification, password reset, magic links (Resend free tier).
- Google OAuth (optional).

**Session strategy**
- Database sessions (revocable), referenced by an httpOnly, Secure, SameSite=Lax cookie.
- Defaults: 7-day expiry, extended when a session in use is more than 1 day old.
- Cookie cache off for the MVP (simpler; every check reads the DB). Revisit if latency matters.

## Consequences

**Security baseline (Better Auth defaults, kept on)**
- Passwords hashed with scrypt; minimum length 8.
- CSRF: origin checks against `trustedOrigins` plus Fetch Metadata checks. Never set `disableCSRFCheck` or `disableOriginCheck`.
- `BETTER_AUTH_SECRET` (32+ characters) lives only in server environment variables.
- Sign-in rate limiting: use database-backed storage, since in-memory limits are per serverless instance.

**Implementation**
- `lib/auth.ts` (server config) and `lib/auth-client.ts` (client); route handler at `app/api/auth/[...all]/route.ts` via `toNextJsHandler`.
- Generate Better Auth's tables (`user`, `session`, `account`, `verification`) as SQL with its command-line tool, and add them as a numbered migration (0010). Don't use its `migrate` command, which changes the database directly.
- Check sessions on the server (Server Components / Route Handlers). Treat the Next.js 16 `proxy.ts` only as an optimistic redirect, never the only check.
- App tables (`ratings`, `watchlist_items`) reference `user.id`.
- Tests: integration tests for sign-up, sign-in, sign-out, and protected-route access.

**Environments**
- Local, QA, and production each have their own `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` (0006, 0008).
- `trustedOrigins` lists only the current environment's own origin; don't leave localhost in the QA or production list.

**Trade-offs accepted**
- Visitors must sign up to try signed-in features. Search and details stay open to everyone.
- Until password reset exists, a user who forgets their password can't get back in.

**Effects on open decisions**
- **#5 Hosting** (decided in 0008: no custom domain for the MVP): a custom domain would unlock auth email (verification, reset, magic links). Decide there whether to buy one (~$10/yr, outside the free-tier rule) or stay on the host's free subdomain.
- **#6 CI/CD** (decided in 0009): CI needs a test `BETTER_AUTH_SECRET` and a Postgres service container.

**Unverified / to re-check**
- Exact Better Auth option name for database-backed rate-limit storage: confirm in the 1.7 docs at setup.
- Whether to put Better Auth's tables in their own `auth` schema (0010). It would keep them apart from our tables, and `user` is a reserved word in Postgres. Decide when building accounts, and check that it works with Neon's pooled connection.
- Pin the exact `better-auth` version at setup and note it in `CLAUDE.md` (1.8 is in beta).
