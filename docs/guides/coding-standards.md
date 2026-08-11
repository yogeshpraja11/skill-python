# Coding Standards

> Tier: living · Owner: eng · Update when: a stack or library choice changes, or a new ADR lands
> Scope: repo-wide. The non-negotiable subset lives in `AGENTS.md §2` — keep the two in sync.

The implementation rules code in this repository must follow. This is the **detail**; `AGENTS.md §2`
carries only the handful an agent must never violate.

## How to fill this in

1. The active preset is [`react-django`](./presets/react-django.md), named in `harness.config.md §8`.
   It is the long form of everything below — read it once, then keep this file as the project's
   edited version.
2. Delete what doesn't apply. A rule nobody follows trains agents to ignore the whole file.
3. Prefer a lint rule over a written rule wherever a linter can express it — written rules are for
   what tooling can't check.

---

## Global rules

- **Executable standards:** `ruff` (format + lint) and `mypy` for Python; ESLint and `tsc` for
  TypeScript. If a linter can express a rule, it belongs in the linter, not in this file.
- **Keep generated code untouched.** Regenerate instead of editing. Paths: `harness.config.md §6`.
  This includes the generated API client and Django migrations produced by `makemigrations`.
- **Reuse the existing structure** before introducing a new abstraction.
- **Avoid new dependencies** unless the existing stack cannot solve the problem cleanly — see
  `docs/guides/tech-stack.md`.
- **File size** — Python module over ~300 lines wants splitting; `.ts` over 250 and `.tsx` over 400
  want extracting.
- **No magic strings** — Python uses `TextChoices` or module constants; TypeScript uses a constants
  module. Route paths, status values, and query keys are never inline literals.

### Comments

- **Comment only the non-obvious "why"** — an invariant, a race, a workaround. Never restate what
  the code, types, or names already say.
- **No story/ticket IDs in code or test names.** Traceability lives in the story packet; refs in
  comments go stale. Name the rule, not the ticket.

## Frontend conventions (React + TypeScript)

- **Architecture & layering:** `app → routes → widgets → features → entities → shared`, strictly
  top-down; never import upward. See `docs/guides/folder-structure.md`.
- **Components:** thin route components (composition only); `Readonly` props; no nested ternaries,
  especially for `className`; no `any` — use `unknown` plus a narrowing check.
- **Routing:** React Router, with path constants in one module — never a string literal in a `Link`.
- **Server state:** TanStack Query over the generated client. Refetch on mount / focus / reconnect is
  enabled globally; a mutation invalidates the entity it writes. **Never** `useEffect` + `useState`
  to fetch.
- **Client state:** `useState` for local UI, the form library for form values, one small store for
  genuinely cross-screen state. These three are not interchangeable.
- **Forms & validation:** React Hook Form + Zod. One schema feeds both the resolver and the request
  body — and never a third hand-written copy of a serializer's shape.
- **Imports:** path aliases (`@/shared/…`, `@/entities/…`); cross-slice imports go through the
  slice's `index.ts`.

## Backend conventions (Django + DRF)

- **Architecture:** four seams per app — `views.py` (HTTP) → `services/` (business operations) and
  `selectors/` (read queries) → `models.py` (invariants), with `serializers/` for shape. A view
  parses, authorises, calls one service, and returns.
- **Transactions:** any write path touching two rows is wrapped in `transaction.atomic()`.
- **Constraints in the database.** `Meta.constraints` is the guarantee; serializer validation is the
  UX affordance. Both, not either.
- **Querysets in `selectors/`**, with explicit `select_related` / `prefetch_related`. Every list
  endpoint has a query-count assertion — N+1 is a bug, not a performance nit.
- **No business logic in signals.** Signals are for decoupled side effects only.
- **API contracts:** the DRF serializer is the source of truth; the frontend client is generated from
  the drf-spectacular schema. Change order is fixed — see `AGENTS.md §6`.
- **Error handling:** domain exceptions map to HTTP once, in a custom exception handler. No bare
  `except:`; no `except Exception: pass`.

## Environment & configuration

- One `.env` at the root is the source of truth; per-scope env files are derived, not hand-maintained.
- **Backend:** env is read only inside `settings/` (a package: `base` / `local` / `production` /
  `test`). Never `os.environ` in a view, service, or model. A missing required secret fails loudly at
  boot rather than defaulting to something insecure.
- **Frontend:** env reads funnel through one `shared/config` module — never `import.meta.env`
  scattered across components.

## Testing & quality

- **Cheapest layer that proves the claim.** Business rules → service-level pytest. Auth, status
  codes, serialisation → API test. Component behaviour → Vitest + Testing Library. Full user flow →
  E2E, sparingly.
- `@pytest.mark.django_db` is deliberate — a test that doesn't need the database shouldn't take it.
- Factories over literal fixtures (`factory_boy`).
- **Before a task is done:** run the quality gate from `harness.config.md §3` — both scopes, not just
  the one you edited. A contract change breaks the other side by design.

## What not to do

- Don't create a parallel architecture system inside one Django app.
- Don't put business logic in a serializer's `validate()` because it was convenient.
- Don't bypass shared modules with copy-pasted logic.
- Don't move generated files into handwritten folders.
- Don't suppress the type errors a client regeneration surfaces — they are the change's blast radius.
- `<the project-specific footgun that keeps happening>`

