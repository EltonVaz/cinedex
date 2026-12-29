# 0006: Branching strategy and environments

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decider:** Project owner

## Context

The project needs a branching model that supports PRs, versioned releases, and two deployed environments: QA (lab) for testing and production for the live app. It has to stay manageable for one developer and must not delay the MVP (target Jan 3, 2027).

## Options considered

| Option | Summary | Main downside |
|---|---|---|
| A. `main` only (GitHub Flow) | Feature PRs into `main`; releases are tags | No long-lived branch to map to a QA environment |
| **B. `dev` + `main`** | Feature PRs into `dev` (QA); a release PR moves `dev` to `main` (production) | One extra PR per release; two branches to keep in step |
| C. `dev` + release branches + `main` (Git Flow) | A release branch is cut and stabilized before `main` | Two extra merges per release; little benefit for a solo developer |

## Decision

**Option B: two long-lived branches, each mapped to one environment.**

| Branch | Environment | How code gets there |
|---|---|---|
| `feat/*`, `fix/*`, `docs/*`, `chore/*` | Local | Branch from `dev` |
| `dev` (default branch) | QA | Squash-merged PR |
| `main` | Production | Release PR from `dev`, merged with a merge commit, then tagged |

Release branches are not used for now. Add them if we need to test one version while building the next.

## Consequences

**Everyday work**
- One issue per branch, branched from `dev`, with a PR back into `dev`. The PR title uses Conventional Commits because it becomes the squash commit.

**Releases**
1. Test the release candidate in QA.
2. Update the version and changelog through a PR into `dev`.
3. Open a release PR from `dev` to `main` and merge it with a merge commit. Don't squash it: squashing between long-lived branches causes repeated conflicts. Merging starts the production deployment, which waits for approval (0009).
4. Tag the merge commit on `main` (e.g., `v2027.1.0`; format in 0007) and publish a GitHub Release.

**Production hotfixes**
- Branch from `main`, open a PR into `main`, tag a patch release, then merge `main` back into `dev` through a PR using a merge commit.

**GitHub settings**
- `dev` is the default branch: new PRs target it, "Closes #N" works when a PR merges into it, and Dependabot PRs go through QA first.
- `main` and `dev` both require PRs, and block force pushes and deletion. Rulesets name the branches explicitly instead of targeting the default branch.
- `main` allows merge commits only. `dev` allows squash merges, plus merge commits for hotfix back-merges.

**Environments**
- QA and production each get their own database and secrets (including `BETTER_AUTH_SECRET`).
- If time gets tight, production ships first and QA follows.

**Effects on open decisions**
- **#5 Hosting** (decided in 0008: Vercel Hobby): must support a stable QA URL for `dev` alongside production, on a free tier.
- **#6 CI/CD** (decided in 0009): checks run on PRs into `dev` and `main`; each environment needs its own migration step.

**Trade-offs accepted**
- Visitors see `dev` first on GitHub, which can be ahead of production.
- GitHub doesn't enforce that PRs into `main` come only from `dev` or a hotfix branch. That is a convention until CI can check it.

**Unverified / to re-check**
- Resolved in 0008: Vercel Hobby gives `dev` a stable QA URL.
- Resolved in 0008: QA uses a separate Neon project, not a Neon branch.
