# Tech Stack

> Tier: living · Owner: eng · Update when: a dependency or stack choice changes (+ an ADR if architectural)

What this project is built from, and the rule for adding to it.

## The stack

The values below are this harness's **React + Django defaults**. Confirm each one against what the
repo actually uses and correct it — a stale row here is worse than an empty one.

| Layer | Choice | Why / decision |
|---|---|---|
| Language(s) | Python 3.12 · TypeScript 5 | |
| Frontend framework | React 18 | |
| Build tool | Vite | |
| Routing | React Router | path constants in `shared/config/routes` |
| Server state / data layer | TanStack Query over the generated API client | never `useEffect` + `useState` for server data |
| UI / design system | `—` | ADR `—` — pick one and stay on it |
| Forms & validation | React Hook Form + Zod | one schema feeds resolver **and** request body |
| Backend framework | Django 5 + Django REST Framework | |
| Database | PostgreSQL | |
| ORM / data access | Django ORM; querysets built in `selectors/` | ADR `—` |
| API schema / codegen | drf-spectacular → OpenAPI → typed TS client | serializer is the source of truth (`AGENTS.md §6`) |
| Cache / queue | `—` | Redis + Celery only when a transaction and an index genuinely won't do |
| Auth | `—` | ADR `—` |
| Testing | pytest + pytest-django · Vitest + Testing Library | |
| Lint / format / types | ruff + mypy · ESLint + `tsc` | the linter is the executable standard |
| Package manager | uv (Python) · pnpm (JS) | |
| CI / CD | `—` | |
| Hosting | `—` | |

## Adding a dependency

Before adding anything, in order:

1. **Can the existing stack do it cleanly?** If yes, use that. "Cleanly" means without a hack you'd
   have to explain twice. Django in particular ships a lot of what people reach for a package to do.
2. **Is it already a transitive dependency you could depend on directly?** Check before adding a
   second library that does the same job.
3. **What does it cost?** Bundle size for frontend, maintenance burden, security surface, and how
   hard it would be to remove in a year. For Django packages, also: does it add middleware, a
   migration, or a settings requirement that every future developer inherits?
4. **Does it overlap something we already have?** Two libraries solving one problem is how a
   codebase ends up with three date formatters. Replace, don't accumulate.

Then: propose it to the user with the alternatives you rejected and why. A dependency that changes
the architecture (a new state manager, a task queue, a second ORM, a new router) needs an **ADR**,
not just approval.

## Banned / discouraged

| Thing | Status | Why |
|---|---|---|
| Hand-written TS types mirroring a DRF serializer | banned | Generate them; a hand-written copy drifts silently. `AGENTS.md §6` |
| Business logic in Django signals | discouraged | Use a service — readers look for the operation where it's invoked |
| `useEffect` + `useState` for server data | banned | No dedupe, no cache, no retry, races on fast navigation. Use the query layer |
| `os.environ` outside `settings/` | banned | Config has one home (`AGENTS.md §2.1`) |
| `—` | | |

Record these as you make them. A ban with no recorded reason gets reversed by the next agent.

## Version policy

- `<how you handle major upgrades, LTS, and lockfile updates>`
- Django and DRF move together — upgrade them in one change, with the test suite as the proof.
- `<who decides, and what proof is required>`

