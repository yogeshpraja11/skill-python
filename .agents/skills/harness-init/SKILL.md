---
name: harness-init
description: Adopt this agent harness for the current project — inspect the repo, interview the user, and fill in harness.config.md plus the project-specific slots in AGENTS.md. Use when setting up the harness in a new repo, when harness.config.md is still full of placeholder dashes, or when the user asks to configure/adopt the harness.
---

# Harness Init

Turn the blank harness into **this** project's harness. Output: a filled-in `harness.config.md`,
a truthful `AGENTS.md §2.2`, and a coding-standards preset selection. One run should be enough to
make every other skill work without asking the user where things live.

## Step 1 — Read the repo before asking anything

Do the cheap detection first; only ask about what you genuinely cannot infer.

| Infer | From |
|---|---|
| Package manager | lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lockb`, `uv.lock`, `poetry.lock`, `Gemfile.lock`, `go.sum`, `Cargo.lock`) |
| Repo shape | workspace config (`pnpm-workspace.yaml`, `turbo.json`, `nx.json`, workspaces field, `apps/` + `packages/`) → monorepo, else single-app |
| Scopes | top-level `apps/*` / `packages/*` / `services/*`, or the single app root |
| Commands | `scripts` in `package.json` (root + each app), `Makefile`, `justfile`, `Taskfile.yml`, `pyproject.toml`, `composer.json` |
| Languages & frameworks | manifest dependencies + file extensions |
| Base branch | `git symbolic-ref refs/remotes/origin/HEAD`, else the current branch |
| Generated code | `**/__generated__/**`, `*.gen.*`, `openapi*.{json,yaml}`, `schema.d.ts`, `migrations/`, codegen config files |
| Local services | `docker-compose.yml` / `compose.yaml` |
| Test layers | test config files and directory names (`*.spec.*`, `*.test.*`, `e2e/`, `tests/integration/`) |

Read the existing `harness.config.md` too — anything already filled in is the user's answer; don't
re-ask it.

## Step 2 — Interview only the gaps

Ask about what inspection cannot settle. One question at a time, max 3 options, flag the
recommended one. Typical genuine gaps:

- **Scope boundaries** — which apps are one workable slice vs separate ones (a FE + BE pair for the
  same product is usually *one* scope).
- **The quality gate** — which single command must pass before anything is called done. If none
  exists, say so and record `—` rather than inventing one.
- **Story-first and contract-first toggles** — how much process the user actually wants.
- **Git posture** — human-driven (default) or agents commit directly.
- **Rules that bite** — "what does a new engineer get wrong here in week one?" This is the highest
  value question in the interview; it becomes `AGENTS.md §2.2`.

Never invent a command. If you cannot find it and the user does not know it, leave `—` and note it
in `docs/HARNESS_BACKLOG.md`.

## Step 3 — Verify the commands you found

Before writing a command into the config, prove it exists — the script is defined in the manifest,
or the binary resolves. Do **not** run destructive ones (migrate, seed, deploy, build in CI mode) to
check; existence is enough. Mark anything unverified with a trailing `(unverified)` note.

## Step 4 — Write it

1. **`harness.config.md`** — fill in every section you can. Leave `—` where the answer is genuinely
   unknown; a wrong value is worse than a blank one.
2. **`AGENTS.md §2.2`** — replace the placeholder block with the real rules from the interview.
   If there are none yet, write `No project-specific rules recorded yet.` rather than leaving the
   `<fill in>` line.
3. **Coding standards** — if a preset in `docs/guides/presets/` fits the stack, name it in
   `harness.config.md §8` and have `docs/guides/coding-standards.md` point at it. Otherwise write
   the rules directly into `docs/guides/coding-standards.md`.
4. **Guides** — fill in `docs/guides/commands.md` from the commands you verified, and
   `docs/guides/folder-structure.md` from the real tree. Leave the rest as templates.
5. **Scope guides** — for a monorepo with more than one scope, offer to create
   `<SCOPE>.AGENTS.md` from `SCOPE.AGENTS.template.md`.

## Step 5 — Report

Tell the user, concretely:

- What you inferred vs what they told you.
- Which config rows are still `—`, and what each one blocks.
- The next command they should run (`/epic-init` for a fresh backlog, `/story-authoring` when the
  epic already exists).

## Rules

- **Interview first, write once** — don't write a half-config and iterate over it in front of the user.
- **Detection beats asking; asking beats guessing.** Never fill a row with a plausible-looking guess.
- **Don't scaffold.** This skill writes config and docs. It does not create app folders, CI, or tests.
- **Don't touch `examples/`** — it is a frozen sample, not this project's config.
