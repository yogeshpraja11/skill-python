# Harness Config

> Tier: living · Owner: eng · Update when: the project's name, scopes, commands, paths, or branch model change

**The one file you fill in to adopt this harness.** Every skill and guide resolves project-specific
values from here instead of hardcoding them.

The **Default** column carries this harness's React + Django assumptions. Leave a row as `—` and
agents fall back to that default. If a row is `—` and the default clearly doesn't fit this repo, an
agent must **ask** rather than guess.

> Running something other than Django + React? Nothing in the skills assumes Python or React —
> overwrite the defaults below, and point §8 at a different preset (or `none`).

---

## 1. Project

| Key | Value | Default if `—` |
|---|---|---|
| Project name | `—` | the repo directory name |
| One-line description | `—` | — |
| Repo shape | `—` | `single-app` · other options: `monorepo`, `multi-repo` |
| Package manager | `—` | `uv` for Python + `pnpm` for JS; otherwise detected from the lockfile (`uv.lock` → uv, `poetry.lock` → poetry, `requirements.txt` → pip, `pnpm-lock.yaml` → pnpm, `package-lock.json` → npm) |
| Primary languages | `—` | Python + TypeScript |

## 2. Scopes

A **scope** is an independently workable slice of the repo — one product, one app, or the whole
repo when it is small. Scopes are what `/story-authoring`, `/story-impl`, `/epic-init`,
`/commit-proposal`, and `/worktree` are parameterised by.

Single-app project: collapse this to one row named `app` covering `.`.

| Scope | Code paths | Story root | Dev command | Quality gate |
|---|---|---|---|---|
| `api` | `api/` | `docs/stories/` | `uv run python api/manage.py runserver` | `uv run ruff check api && uv run mypy api && uv run pytest api` |
| `web` | `web/` | `docs/stories/` | `pnpm --dir web dev` | `pnpm --dir web lint && pnpm --dir web typecheck && pnpm --dir web test` |

> A story that changes the API contract touches **both** scopes — run both gates, not just the one
> you edited. That's the whole point of the split.

## 3. Commands

Commands agents may run unattended. Anything not listed is not assumed to exist — an agent must
never claim a gate passed by running a command it invented. Full reference and caveats:
`docs/guides/commands.md`.

| Purpose | Command | Notes |
|---|---|---|
| Install | `uv sync && pnpm install` | |
| Run the app | `uv run python api/manage.py runserver` · `pnpm --dir web dev` | :8000 · :5173 |
| Quality gate (must pass before "done") | `uv run ruff check api && uv run mypy api && uv run pytest api && pnpm --dir web lint && pnpm --dir web typecheck && pnpm --dir web test` | Both scopes — a contract change breaks the other side by design. `.claude/hooks/quality-gate.sh` reads this exact row, so it must stay a runnable command |
| Lint | `uv run ruff check api` · `pnpm --dir web lint` | `--fix` to autofix |
| Format | `uv run ruff format api` · `pnpm --dir web format` | |
| Typecheck | `uv run mypy api` · `pnpm --dir web typecheck` | |
| Unit tests | `uv run pytest api` · `pnpm --dir web test` | |
| Integration tests | `uv run pytest api -m integration` | needs the postgres container up |
| E2E tests | `—` | fill in before setting §6 Browser validation to `yes` |
| Build | `pnpm --dir web build` | |
| DB migrate | `uv run python api/manage.py migrate` | create with `makemigrations` — then read the output |
| DB seed | `uv run python api/manage.py loaddata <fixture>` | |
| Codegen (API client, types) | `uv run python api/manage.py spectacular --file schema.yml && pnpm --dir web codegen` | serializer → OpenAPI → typed client. See §6 |

## 4. Branch & commit model

| Key | Value | Default if `—` |
|---|---|---|
| Base branch for new work | `—` | the repo's default branch |
| Branch naming | `—` | `<type>/<slug>` where type ∈ feat, fix, refactor, docs, test, chore, perf |
| Ticket ID in branch | `—` | none — omit the ticket scope from commit titles |
| Commit convention | `—` | Conventional Commits: `<type>(<scope>): <subject>` — scope is `api` or `web` |
| Git is human-driven | `yes` | `yes` — agents propose commits and never push; set `no` only if you want agents committing directly |
| Worktree directory | `—` | sibling `<repo>-worktrees/` |

## 5. Documentation roots

| Concern | Path | Default if `—` |
|---|---|---|
| Product contracts | `—` | `docs/product/` (one file per domain) |
| Story packets | `—` | `docs/stories/` (per-scope override in §2) |
| Story-authoring rules | `docs/guides/story-authoring.md` | |
| Story template | `docs/templates/story.md` | |
| High-risk story template | `docs/templates/high-risk-story/` | |
| Architecture decisions (ADRs) | `—` | `docs/decisions/` (conventions in its README) |
| ADR template | `docs/templates/decision.md` | |
| Requirements (BRD/FRD/PRD) | `—` | `docs/requirements/` |
| Domain language | `CONTEXT-MAP.md` → per-context `CONTEXT.md` | |
| Test matrix | `docs/TEST_MATRIX.md` | |
| Harness backlog | `docs/HARNESS_BACKLOG.md` | |
| Issue tracker | `—` | local markdown under `.scratch/<feature>/` — see `docs/agents/issue-tracker.md` |

## 6. Workflow toggles

| Toggle | Value | What it changes |
|---|---|---|
| Story-first | `ask` | `always` · `ask` · `never`. Whether a feature needs a written story before implementation. |
| Contract-first | `yes` | The DRF serializer is designed and approved before backend logic and React work start in parallel. Sets the task vocabulary in stories — see `docs/guides/implementation-workflow.md`. |
| Generated code | `web/src/**/__generated__/`, `schema.yml`, `api/apps/*/migrations/` | Never hand-edited. Regenerate instead. Migrations are the nuance: generated by `makemigrations`, reviewed before running, and never edited once applied. |
| Browser validation | `—` | `yes` if user-facing stories must be verified in a real browser. Requires an E2E command in §3 — this harness ships no browser skill. |
| Test strategy doc | `docs/TEST_MATRIX.md` | Which test layer proves what. |

## 7. Environment & services

| Key | Value |
|---|---|
| Env file layout | One `.env` at the repo root is the source of truth; per-scope files are derived, not hand-maintained |
| Config access rule | Backend reads env **only** inside `api/config/settings/` — never `os.environ` in a view, service, or model. Frontend reads env **only** through `web/src/shared/config` — never `import.meta.env` in a component |
| Local services | `docker compose up -d` → postgres (+ redis if used) |
| API docs URL | `http://localhost:8000/api/schema/swagger-ui/` |

## 8. Coding standards preset

Which rule set applies. Presets live in `docs/guides/presets/`; the active one is summarised in
`AGENTS.md §2.2` and detailed in `docs/guides/coding-standards.md`.

| Key | Value |
|---|---|
| Active preset | `react-django` |
| Deviations from the preset | `—` |

---

## Filling this in

Two ways:

- **Interview** — ask an agent to run `/harness-init` (or just "set up the harness config"); it will
  read the repo, propose values, and ask about anything it cannot infer.
- **By hand** — replace every value that differs from the defaults above. Partial is fine; agents
  ask about the gaps.
