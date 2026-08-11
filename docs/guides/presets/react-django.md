# Preset — React + Django

> Tier: append-only · Owner: eng · Update when: never in place — fork it into `docs/guides/coding-standards.md` and edit there

The default rule set for this harness: a **Django + Django REST Framework backend** and a **React +
TypeScript frontend**, talking over a generated API client. Written against Django 5 / DRF 3 /
PostgreSQL and React 18 / Vite / TanStack Query, but most of it holds for any Django + React shape.

**To adopt:** set `Active preset: react-django` in `harness.config.md §8`, copy the rules you want
into `docs/guides/coding-standards.md`, and lift the handful that must never be violated into
`AGENTS.md §2.2`. Delete what doesn't apply — a rule nobody follows is worse than no rule.

---

## The one-line summary

**Django owns the truth; React owns the experience; the OpenAPI schema is the only thing that
crosses between them.** Almost every rule below is a consequence of that sentence.

---

## Backend — Python & Django

### Layering inside a Django app

A Django app is not just `models.py` + `views.py`. Use four named seams:

```text
urls.py  →  views.py  →  services/  →  models.py
                ↑            ↑
          serializers/    selectors/
```

| Layer | Owns | Must never |
|---|---|---|
| `views.py` | HTTP: routing, auth, status codes, delegation | Contain business rules or multi-step writes |
| `serializers/` | Shape validation, field-level rules, representation | Contain policy ("can this user do this?") |
| `services/` | Business operations, transactions, side effects | Import from `views` or know about HTTP |
| `selectors/` | Read queries, annotations, permissions-aware querysets | Mutate anything |
| `models.py` | Invariants, computed properties, `Meta` constraints | Call out to services or fire HTTP requests |

**Never import upward.** A service that imports a serializer is a smell; pass plain values or a
dataclass.

### Django rules

1. **Fat models, thin views, real services.** A view method should read as: parse → authorise →
   call one service → return. If a view has a `for` loop over model writes, it belongs in a service.
2. **Every write path that touches two rows is wrapped in `transaction.atomic()`.** No exceptions —
   a partial write is worse than a failed one.
3. **Constraints live in the database.** Uniqueness, check constraints, and non-null go in
   `Meta.constraints`, not only in a serializer. Serializer validation is a UX affordance; the
   database is the guarantee.
4. **Querysets are built in `selectors/`, never inline in a view.** This is what makes
   `select_related` / `prefetch_related` reviewable, and what lets you assert query counts.
5. **N+1 is a bug, not a performance nit.** Every list endpoint has a test asserting its query count
   with `assertNumQueries` (or `django_assert_num_queries`). A new related field that bumps the count
   fails that test — which is the point.
6. **No business logic in signals.** Signals are for decoupled side effects (cache busting, audit
   rows). Anything a reader needs to understand the operation goes in the service, where they'll
   look for it.
7. **Migrations ship with the model change**, in the same change. Never edit an applied migration —
   add a new one. Data migrations are separate from schema migrations.
8. **`settings/` is a package**, not a 400-line module: `base.py`, `local.py`, `production.py`,
   `test.py`. Environment values are read **only** there, through one typed settings helper.
9. **No bare `except:`, and no `except Exception: pass`.** Catch the exception you can actually
   handle; let the rest reach the error reporter.
10. **Custom exceptions carry their HTTP mapping once**, in an exception handler — not re-translated
    at every call site.

### Python style

- **Type hints on every function that crosses a module boundary.** `mypy` runs in the quality gate;
  a module that can't be typed is usually a module that's doing too much.
- **`ruff` is the executable standard** — formatting and lint. A rule that can be linted should be
  linted, not written down here.
- **Line limits** — a module over ~300 lines wants splitting; a function over ~40 lines wants a name.
- **No magic strings.** Status values, role names, and cache-key prefixes are `TextChoices` or module
  constants.
- **Comment only the non-obvious "why"** — an invariant, a race, a workaround. Never restate the
  code.

### Tests (pytest + `pytest-django`)

- `pytest` with `pytest-django`, factories over fixtures-with-literals (`factory_boy`).
- **Test the service, not the view**, for business rules. Test the view for auth, status codes, and
  serialisation.
- `@pytest.mark.django_db` is deliberate — a test that doesn't need the database shouldn't take it.
- **No `US-x.y` / `AC n` refs in test names.** Story traceability lives in the story packet; ticket
  refs in test names go stale. Name the rule: `test_archived_facilities_excluded`, not
  `test_us_8_9_ac_1`.

---

## Frontend — React & TypeScript

### Component rules

1. **Thin route components** — composition only. A route/page component that contains business logic
   is a route component that can't be tested.
2. **`Readonly` props** — `({ label }: Readonly<ButtonProps>)`.
3. **No nested ternaries**, especially for `className` — use a lookup map or a helper with a name.
4. **No `any`.** `unknown` plus a narrowing check is the honest version.
5. **Extract types** into a `.types.ts` beside the component once they're shared by two files.
6. **Line limits** — `.ts` under 250 lines, `.tsx` under 400. Over the limit → extract.
7. **Named exports** for reusable modules; default exports only where a framework demands them.
8. **No magic strings** — route paths, query keys, and storage keys come from a constants module.

### State — the rule that prevents the most bugs

**Server state and client state are different things and never share a mechanism.**

| Kind of state | Where it goes |
|---|---|
| Data that lives in Postgres | The data-fetching layer (TanStack Query / RTK Query). Never `useState` + `useEffect` |
| "Is this dropdown open" | `useState`, local to the component |
| Form values | The form library's own state (React Hook Form), not `useState` per field |
| Cross-screen client state (theme, sidebar) | One small store or context — not a global bucket for everything |

A `useEffect` that fetches and `setState`s is a bug report waiting to be filed: it has no dedupe,
no cache, no retry, and a race on fast navigation.

### Server cache

Lean on lifecycle refetch rather than an exhaustive invalidation map: enable refetch on mount, on
window focus, and on reconnect **globally**, so a query refreshes whenever its screen is re-entered.
A missed invalidation then degrades to a slightly-late refetch instead of a silent stale-data bug.

Still invalidate the specific entity a mutation writes, so the *current* screen updates instantly (a
deleted row vanishes without a remount). You do not need a cross-entity tag map.

### Forms

One schema (Zod) feeds both the form resolver and the request body. Don't maintain two definitions
of the same shape — and don't hand-write a third that mirrors the DRF serializer (see below).

### Frontend layering

Strictly top-down; never import upward:

```text
app → routes/pages → widgets → features → entities → shared
```

- **`shared` must never import a business layer.**
- **Cross-slice imports go through the slice's `index.ts`** — never reach into another slice's
  internals.
- Use path aliases (`@/shared/…`, `@/entities/…`) rather than deep relative chains.
- The generated API client lives in the entity API layer and is never handwritten.

---

## The contract between them

**The DRF serializer is the source of truth. The frontend's types are generated from it.**

- Annotate views with `drf-spectacular` (`@extend_schema`) so the emitted schema is accurate —
  client codegen is only as good as the annotations.
- **A hand-written TypeScript interface that mirrors a serializer is a bug.** It will drift, and the
  drift will be silent until a user hits it.
- On a contract change, follow `AGENTS.md §6` in order: change the serializer → regenerate the
  schema → regenerate the client → fix the type errors → run both quality gates. The type errors
  *are* the blast radius; don't suppress them to get green.
- Pagination, error envelope, and date encoding are decided **once**, globally, in DRF settings —
  not per endpoint. The frontend gets to make exactly one assumption about response shape.

## Generated code

Never hand-edit generated clients, models, or schema types. Regenerate. List the exact paths in
`harness.config.md §6` so the rule is enforceable rather than aspirational. Django's
`makemigrations` output is generated too — review it, don't hand-author it.

## Environment & configuration

- One `.env` at the root is the source of truth; per-scope env files are derived, not hand-maintained.
- **Backend reads env only in `settings/`** — never `os.environ` in a view, service, or model.
- **Frontend env reads funnel through one `shared/config` module** — never `import.meta.env`
  scattered across components.
- Secrets never land in `settings/base.py` defaults. A missing required secret should fail loudly at
  boot, not silently default to something insecure.

## What not to do

- Don't put business logic in a serializer's `validate()` because it was convenient.
- Don't add a second source of truth for a shape the OpenAPI schema already describes.
- Don't reach for Celery when a transaction and a database index would do.
- Don't create a parallel architecture inside one Django app.
- Don't introduce a second component library alongside the existing one.
- Don't add a dependency the existing stack can already handle cleanly — see
  `docs/guides/tech-stack.md`.
