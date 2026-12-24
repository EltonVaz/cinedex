# 0007: Release versioning

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decider:** Project owner

## Context

Releases need a consistent version format for Git tags, GitHub Releases, `package.json`, and the changelog. The original plan was semantic versioning, starting at `v0.1.0`.

## Options considered

| Option | Summary | Main downside |
|---|---|---|
| Semantic versioning (`v0.1.0`) | The number shows how big or breaking a change is; widely recognized | Less meaningful for an app that nobody installs as a dependency |
| **Calendar versioning (`v2027.1.0`)** | The number shows the year and which release it is | Doesn't show product maturity (e.g., that a release is an MVP) |

## Decision

**Calendar versioning, in the format `vYEAR.RELEASE.PATCH`.**

- `YEAR`: the four-digit year of the release.
- `RELEASE`: starts at 1 each year and goes up with each planned release.
- `PATCH`: starts at 0 and goes up with each fix to that release.

The first release, the deployed MVP, is **`v2027.1.0`**.

## Consequences

- Versions apply to releases, not commits. Commits and PR titles keep using Conventional Commits.
- Tags are created on `main` after the release PR merges (see 0006).
- `package.json` holds the version without the `v` (e.g., `2027.1.0`) and stays at `0.0.0` until the first release. No leading zeros, so npm accepts the version.
- Hotfixes raise only `PATCH` (e.g., `v2027.1.1`). A hotfix to an earlier year's release keeps that year.
- Release notes say what a release means for users (e.g., "MVP") and call out breaking changes, since the number doesn't.
