@AGENTS.md

# Cinedex

Movie tracking app. Context: `docs/project-brief.md`. Decisions: `docs/decisions/`.

## Commands

- `nvm use`: switch to Node 24
- `npm install`: install dependencies
- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm run lint`: ESLint

## Architecture (0003)

Single full-stack Next.js app. Create the `lib/` layers as features need them.

- `app/`: pages, UI, and thin Route Handlers
- `lib/services/`: caching, refresh-on-read, and business rules
- `lib/providers/`: external API adapters (TMDB now, OMDb later)
- Data-access layer under the services (e.g. `lib/db/`)

## Key rules

- Secrets live only in server environment variables. Provider modules import `server-only`.
- Never use the `NEXT_PUBLIC_` prefix for keys or secrets.
- Use Server Components and Route Handlers. No Cache Components or PPR before v0.1.0.
- When added, keep `drizzle-orm` on 0.45.x (not 1.0) and `better-auth` on 1.7.x (not 1.8). Record the exact pinned versions here, including `drizzle-kit`.

## Workflow

- One issue per branch; PRs into `main`.
- Use Conventional Commits.
- Never commit `.env` files. Only `.env.example` is tracked, and it holds no values.

## Undecided: do not assume

Hosting, CI/CD, and MVP scope are not decided. Don't add code, config, or docs that presume a choice; ask first.
