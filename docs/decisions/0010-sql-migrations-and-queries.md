# 0010: SQL migrations and queries

- **Status:** Accepted. Replaces the Drizzle parts of 0004.
- **Date:** 2026-12-29
- **Decider:** Project owner

## Context

0004 chose Drizzle ORM, where TypeScript code describes the tables and generates the SQL. It compared Drizzle only with Prisma, not with writing SQL directly. While building #17, before anything was merged, the owner chose to make SQL the source of truth for the database: it is the language they are most comfortable maintaining.

Requirements:

- Migrations and queries are plain SQL files, with migrations numbered from 0001.
- Mistakes such as a misspelled or renamed column are caught before the code is deployed.
- It works with `pg`, Neon (0004), and Better Auth (0005), and it's free.

## Options considered

Tested on 2026-12-29 against a local Postgres 16.

**Running migrations**

| Option | Summary | Main downside |
|---|---|---|
| **A. Postgrator** | Runs numbered SQL files. Stops if a migration that already ran was edited, or if two share a number | Needs a short script. Silently skips a lower-numbered migration added late |
| B. node-pg-migrate | Has its own command line, accepts any file name, and rolls back the whole run on failure | Doesn't notice edits to a migration that already ran |
| C. dbmate | Plain SQL, works with several databases | Versions files by timestamp |

**Queries and types**

| Option | Summary | Main downside |
|---|---|---|
| **A. PgTyped** | Queries live in `.sql` files. It asks Postgres for the types and generates TypeScript functions | Needs a running database to generate types; its API may still change |
| B. SQL inside TypeScript, types by hand | No extra tool | Nothing catches a type that doesn't match the table |
| C. Kysely | Popular and well typed | Queries are written in TypeScript, not SQL |
| D. Drizzle (0004) | Working setup, types from the schema | SQL is generated from TypeScript; 1.0 will bring breaking changes |

## Decision

**Plain SQL: Postgrator runs the migrations, and PgTyped generates typed functions from SQL query files.**

The app still connects with `pg`.

## Consequences

**Layout**

```
database/
  migrations/   numbered SQL files that change the database
  queries/      one folder per table, one SQL file per query, each with a generated .queries.ts file
  scripts/      the script that runs migrations
  init/         creates the local test database
lib/db/         connection code and integration tests
```

**Migrations**

- File names are `NNNN.do.ddl-description.sql` for structure changes and `NNNN.do.dml-description.sql` for data changes, starting at 0001. `do` is required by Postgrator. Use two files if a change needs both.
- Never edit a migration after it is merged. Add a new one.
- The migration script:
  - runs all pending migrations in one transaction, so a failure undoes the whole run
  - shows the failing file and SQL, and exits with an error
  - stops if a migration was skipped because a higher number already ran, if an older applied file is missing, or if a file name doesn't match the pattern (Postgrator silently ignores those)
- There are no "undo" migrations. Fix a mistake with a new one (0009).

**Queries**

- Each query gets its own file: `database/queries/<table>/<query-name>.sql`, such as `movies/find-movie.sql`. Queries for one special area, such as an admin page, can have their own folder instead of a database schema.
- Queries use snake_case column names and return camelCase with aliases, such as `tmdb_id AS "tmdbId"`.
- Commit the generated files, but never edit them. ESLint ignores them, because they use `any`.
- Set `failOnError` in the PgTyped config. It is off by default.
- `npm run db:types` regenerates the types. `npm run db:check` fails if they don't match the committed files or a query no longer fits the database.

**Schemas**

- All our tables use Postgres's default `public` schema. With fewer than ten tables planned, custom schemas would add setup without much benefit.

**Stored procedures**

- Not used for now. Business rules live in `lib/services/`, where they are easier to test and deploy with the code. If a real need comes up, add one as a numbered migration.

**Trade-offs accepted**

- We maintain a small migration script.
- PgTyped is less common than an ORM, and generating types needs local Postgres running.
- PgTyped brings in `@scarf/scarf`, which reports installs to its makers. It is turned off with `scarfSettings` in `package.json`.
- The Drizzle work for #17 was replaced before it was merged.

**Effects on other decisions**

- 0004: Neon, `pg`, and the local setup stay. Drizzle and `drizzle-kit` are removed.
- 0005: Better Auth connects through `pg` directly. Its command-line tool generates SQL, which we add as a numbered migration. Tested with 1.7.32: sign-up and sign-in work.
- 0009: the migration script and `db:check` change; the pipeline doesn't.

**Unverified / to re-check**

- Resolved 2026-12-30: Postgrator and PgTyped both work on Postgres 18.7.
- Resolved 2026-12-30: migrations work on Neon's direct connection (#18).
