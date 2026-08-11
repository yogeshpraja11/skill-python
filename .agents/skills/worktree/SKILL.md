---
name: worktree
description: Create, list, and remove isolated git worktrees for parallel feature work — branches from the base branch, generates isolated .env files with offset ports and namespaced containers, and installs dependencies. Use when the user wants to work on a story or feature in isolation, or to list/clean up worktrees.
---

# Worktree

Isolated git worktrees so several features (or several agents) can run a full stack in parallel
without port, container-name, or database collisions. Each worktree gets its own branch, its own
`.env` files with every port shifted by a per-worktree offset, and its own Docker compose project.

Nothing here is project-specific: the base branch, env files, and install command are detected from
the repo, and can be overridden per project.

All commands use the bundled scripts:

```bash
node .agents/skills/worktree/scripts/worktree.cjs <command> [flags]   # git mechanics
node .agents/skills/worktree/scripts/setup-worktree-env.cjs …         # env isolation (auto-run by create)
```

## Before you start

Run `info` once to see what will be used — it prints the detected base branch, worktree root, env
files, and install command:

```bash
node .agents/skills/worktree/scripts/worktree.cjs info
```

If a value is wrong, don't work around it in the command — fix it in the project config so the next
run is right too:

```jsonc
// .agents/worktree.config.json
{
  "baseBranch": "develop",        // default: origin/HEAD, else main/master/develop, else current
  "worktreeRoot": "../my-worktrees", // default: sibling <repo>-worktrees/
  "branchPrefixScope": "web",     // default: none -> feat/<slug>; set -> feat/web-<slug>
  "envFiles": [".env", "apps/api/.env"], // default: root .env + every apps|packages|services/*/.env
  "installCommand": "pnpm install"       // default: detected from the lockfile; false to skip
}
```

Cross-check `baseBranch` against `harness.config.md §4` — they must agree.

## Create a worktree

1. Derive the inputs from the user's request:
   - **slug** — kebab-case feature name, **omitting story IDs and indices**: story
     `US-1.4 auth & authz stub guards` → `auth-authz-stub-guards`, not `us-1-4-…`.
   - **prefix** — `fix` for bug work, `docs` for docs-only, `refactor` / `test` / `chore` / `perf`
     when the request says so; otherwise `feat`.
   - **scope** — only in a multi-scope repo, to keep branch names sortable (`--scope web`).
2. Run (add `--dry-run` first when the inputs are uncertain):

   ```bash
   node .agents/skills/worktree/scripts/worktree.cjs create "<slug>" --prefix <prefix> --json
   ```

3. Report the `worktreePath`, `branch`, and assigned `env` (offset, compose project, ports) back to
   the user. If `installed` is false, tell them to install dependencies in the worktree.

Flags: `--prefix <p>` · `--scope <name>` · `--base <branch>` · `--no-install` · `--no-env` ·
`--dry-run` · `--json`.

## Env isolation

`create` runs this automatically; run it standalone to (re)isolate an existing worktree:

```bash
node .agents/skills/worktree/scripts/setup-worktree-env.cjs --worktree <dir> [--slug <slug>] [--offset <n>] [--json]
```

It copies the main checkout's `.env` files into the worktree, rewriting them by **shape**, not by
name — so it works on any project:

- **Ports** — every `*_PORT` / `PORT` key with a numeric value is shifted by the offset, and any
  value containing a `scheme://host:port` URL has its embedded port shifted to match. The offset is
  the lowest free multiple of 100 (the main checkout is 0), allocated by scanning existing
  worktrees, so removing a worktree frees its offset for reuse.
- **Container names** — `*_CONTAINER_NAME` keys get a `-<slug>` suffix.
- **Compose project** — `COMPOSE_PROJECT_NAME=<repo>-<slug>` is set (added when absent), giving the
  worktree its own containers, network, and **data volumes**.
- Database names and credentials are left alone; isolation comes from separate containers.

If the project's root `.env` is the source of truth that gets copied into each app before `dev`,
the offset propagates automatically.

### Run the isolated stack

From inside the worktree directory:

```bash
docker compose up -d     # this worktree's own containers + volumes, on offset ports
<migrate command>        # migrates this worktree's own database
<dev command>            # serves on the offset ports
```

All of it runs in parallel with the main checkout.

## List / remove

```bash
node .agents/skills/worktree/scripts/worktree.cjs list --json
node .agents/skills/worktree/scripts/worktree.cjs remove <name-or-path> [--force]
```

`remove` deletes the worktree directory but **keeps the branch** — git is human-driven
(`AGENTS.md §7`), so never delete branches. Use `--force` only when the user has confirmed
discarding uncommitted changes; surface the dirty state to them first.

**Before removing**, tear down the worktree's Docker stack from inside it so containers and volumes
don't linger:

```bash
docker compose down -v   # drops only this worktree's containers + data volumes
```

## Guardrails

- Worktree create/remove is allowed; every other git mutation (commit, push, `branch -D`, …) stays
  human-driven per `AGENTS.md §7`.
- After creating a worktree, subsequent implementation work (e.g. `/story-impl`) runs **inside it** —
  adjust your paths accordingly.
- Never copy a `.env` into a worktree by hand; use the script, or the ports will collide.
