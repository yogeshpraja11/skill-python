# Contributing Guide

> Tier: living · Owner: eng · Update when: the branch model, release flow, or deploy verification changes

**Template.** The flow below is a promote-by-merge model that works for most full-stack projects.
Replace the placeholders with your real branches, environments, and URLs, or delete the sections
that don't apply (a trunk-based project only needs "Day-to-day workflow" and "Version bump").

Keep this in sync with `harness.config.md §4`.

---

## Branch → Environment mapping

| Branch | Environment | Auto-deploys | Version tag on success |
|---|---|---|---|
| `<develop>` | dev | ✅ | ❌ |
| `<uat>` | uat / staging | ✅ | `v<version>+<build>-uat` |
| `<release>` | prod | ✅ | `v<version>+<build>` |

Feature and bugfix branches **never** deploy automatically.

---

## Day-to-day workflow

```text
                    ┌→ <develop>  (dev env)
feature/my-work  ───┼→ <uat>      (uat env)
  (from <release>)  └→ <release>  (prod env)

hotfix/urgent    ──────────────→ <release>  (prod env, bypasses UAT)
  (from <release>)  └→ <develop>  (backport)
```

Merge the feature branch **directly** into each environment branch in sequence rather than cascading
`develop → uat → release`. Each environment then gets only what you explicitly promote, instead of
carrying every other developer's in-progress work along for the ride.

### Normal feature

1. Branch off `<release>`:
   ```bash
   git checkout <release> && git pull && git checkout -b feature/my-feature
   ```
2. Work, commit, push — open a PR targeting `<develop>`. Verify in dev after it merges.
3. When ready for UAT, merge the **feature branch** into `<uat>` and push.
4. When UAT passes, bump the version, merge the **feature branch** into `<release>`, and push.

### Hotfix (bypass UAT)

For a production issue that cannot wait for the UAT gate:

1. Branch off `<release>` → `hotfix/urgent-fix`.
2. Fix, bump the patch version, commit, push.
3. Merge **directly** into `<release>`.
4. **Backport** into `<develop>` so the fix isn't lost on the next promote.

Do this sparingly — UAT exists to catch regressions. If there is time for a quick UAT pass, take it.

---

## Version bump

| Change type | Example | Bump |
|---|---|---|
| New feature | new endpoint, new UI surface | `minor` |
| Bug fix | error handling, data fix | `patch` |
| Breaking change | contract change, migration needing data backfill | `major` |

Bump **before** merging to `<uat>` or `<release>` so the deploy tag is meaningful.

```bash
<version bump command>          # e.g. bump2version minor · uv version --bump minor · pnpm version minor
```

Monorepos: decide whether the root version or each app's version is authoritative, and say so here.
If a version-bump command creates a local tag, note whether to delete it — the pipeline usually
creates the canonical tags itself.

---

## Pipeline-created tags

| Tag | When |
|---|---|
| `deployed-<env>` *(force-updated)* | every successful deploy — used by change detection to diff against the last deploy |
| `v<version>+<build>-uat` *(immutable)* | successful UAT deploy |
| `v<version>+<build>` *(immutable)* | successful prod deploy |

The build number comes from `<CI build number variable>`. The commit SHA should be baked into every
build artifact so a running deploy can be traced back to a commit.

### Forcing a full redeploy

If the pipeline only builds changed apps, document the escape hatch here — e.g. a `DEPLOY_ALL`
pipeline variable, or `[deploy-all]` in the commit message.

---

## Checking what is deployed

### Backend

Expose a public, unauthenticated health endpoint that reports the build:

```bash
curl <https://api.<env>.example.com>/health
```

```json
{ "status": "ok", "version": "0.1.0", "build": "142", "commit": "a3f1b2c9…" }
```

### Frontend

Publish a `version.txt` alongside the built assets:

```bash
curl <https://app.<env>.example.com>/version.txt
```

```text
version=1.0.1+142
commit=a3f1b2c
build=142
```

Expose the same values to the running app through build-time env vars so a bug report can name the
exact build.

---

## Useful commands

Keep the canonical list in `harness.config.md §3` and `docs/guides/commands.md`; only add
release-specific ones here.

```bash
<run all tests>
<build all>
<lint>
git diff deployed-dev...HEAD --name-only   # what change detection would pick up
```
