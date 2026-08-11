# Commands

> Tier: living · Owner: eng · Update when: any script is added, renamed, or removed

Every command an agent or a human may need. Keep the canonical short list in
`harness.config.md §3`; this file carries the full reference and the caveats.

**Rule:** if a command is not in this file or the config, an agent must not claim it exists or that
it passed. Add it here when you add it to the project.

The commands below are the harness's **React + Django defaults** (uv + pnpm). Replace any that
differ in this repo — a command listed here that doesn't run is worse than a blank.

## Setup

```bash
uv sync                                  # Python deps (api/)
pnpm install                             # JS deps (web/)
docker compose up -d                     # postgres (+ redis, if used)
cp .env.example .env                     # then fill in the secrets
uv run python api/manage.py migrate
```

Prerequisites: Python 3.12, Node 20+, pnpm 9+, Docker.

## Development

```bash
uv run python api/manage.py runserver    # backend  → http://localhost:8000
pnpm --dir web dev                       # frontend → http://localhost:5173
```

| App / scope | Command | URL |
|---|---|---|
| `api` | `uv run python api/manage.py runserver` | http://localhost:8000 |
| `web` | `pnpm --dir web dev` | http://localhost:5173 |
| API docs | — | http://localhost:8000/api/schema/swagger-ui/ |

## Quality gate

The one command that must pass before anything is called done. **Run both scopes** — a contract
change breaks the other side by design:

```bash
uv run ruff check api && uv run mypy api && uv run pytest api
pnpm --dir web lint && pnpm --dir web typecheck && pnpm --dir web test
```

Individually:

```bash
uv run ruff check api            # --fix to autofix
uv run ruff format api
uv run mypy api
pnpm --dir web lint              # --fix to autofix
pnpm --dir web typecheck         # tsc --noEmit
```

## Tests

```bash
uv run pytest api                          # backend unit + integration
uv run pytest api -k "test_name"           # one test
uv run pytest api --reuse-db               # faster reruns; drop it after a migration
pnpm --dir web test                        # Vitest
pnpm --dir web test path/to/File.test.tsx  # one file
pnpm --dir web test:e2e                    # prerequisites: app running, browsers installed
```

Backend tests need the database container running. `--reuse-db` skips schema setup — never use it on
the first run after a migration, or you'll test against the old schema.

## Database

```bash
uv run python api/manage.py makemigrations       # create — then READ the output
uv run python api/manage.py migrate              # apply
uv run python api/manage.py loaddata <fixture>   # seed
uv run python api/manage.py showmigrations       # what's applied
uv run python api/manage.py flush                # DESTRUCTIVE — wipes all data, never run unprompted
```

## Codegen

```bash
uv run python api/manage.py spectacular --file schema.yml   # emit OpenAPI from DRF
pnpm --dir web codegen                                      # schema.yml → typed TS client
```

Source of truth: the DRF serializers, via drf-spectacular. Never hand-edit the output — see
`harness.config.md §6` and `AGENTS.md §6`.

## Build & release

```bash
pnpm --dir web build                                     # production bundle
pnpm --dir web preview                                   # serve the built bundle
uv run python api/manage.py collectstatic --noinput
uv run python api/manage.py check --deploy               # production settings sanity check
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| Frontend types don't match the API | Regenerate: `spectacular` then `codegen`. Don't patch the client |
| `no such table` in tests | Migration not applied to the test DB — drop `--reuse-db` for one run |
| `makemigrations` wants a change you didn't make | Someone edited a model without committing its migration; regenerate and check the diff |
| Migration proposes a drop+add for a rename | Generated migrations get reviewed, not trusted — hand-write the `RenameField` |

Record the fix the second time someone hits the same problem.

