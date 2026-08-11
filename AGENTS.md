# Agent Operating Guide

> Tier: stable · Owner: eng · Update when: routing, hard rules, or the maintenance protocol change

Read this file at the start of every session. It is the **agent entry point**: where to look
(routing), the non-negotiable rules, and how to keep the docs current. It deliberately holds **no
long-form reference** — that lives in `docs/`.

Project-specific values — name, scopes, commands, paths, branch model — are **not** in this file.
They live in [`harness.config.md`](./harness.config.md). Read it before acting on anything below
that mentions a command or a path. If a value you need is `—` there and no default fits, **ask**
rather than guess.

---

## 1. Where to look (routing)

Read the doc that owns the concern. Do not re-derive what a doc already states.

| Your task is about… | Read |
|---|---|
| Project name, scopes, commands, paths, branch model | `harness.config.md` |
| Project overview / quick start | `README.md` |
| Setup, skill invocation, the build flow end to end | `USAGE.md` |
| How humans and agents collaborate here | `docs/HARNESS.md` |
| Turning a prompt into work (risk lanes) | `docs/FEATURE_INTAKE.md` |
| System topology, layering, boundaries | `docs/ARCHITECTURE.md` |
| Where new code goes | `docs/guides/folder-structure.md` |
| Implementation style & rules | `docs/guides/coding-standards.md` |
| React component conventions, hooks, state, styling | `docs/guides/coding-standards.md § Frontend` |
| Django app layout, models, DRF serializers/views | `docs/guides/coding-standards.md § Backend` |
| Allowed libraries / adding a dependency | `docs/guides/tech-stack.md` |
| Repo commands / local setup | `docs/guides/commands.md` |
| DB migrations, seeds, contract regeneration | `docs/guides/migration.md` |
| Writing a story packet | `docs/guides/story-authoring.md` |
| Building a feature end to end | `docs/guides/implementation-workflow.md` |
| What the product does today, by domain | the product-contract root in `harness.config.md §5` (default `docs/product/`) |
| A past architectural decision | the ADR root in `harness.config.md §5` (default `docs/decisions/`) |
| Domain language | `CONTEXT-MAP.md` → per-context `CONTEXT.md` |
| Requirements (BRD/FRD/PRD) | the requirements root in `harness.config.md §5` |
| Story packets / backlog | the story root for the scope (`harness.config.md §2`) |
| What is proven and what is not | `docs/TEST_MATRIX.md` |
| How docs are organised + maintained | `docs/guides/documentation-structure.md` |

**When working inside one app of a monorepo**, read that app's local `AGENTS.md` first
(e.g. `apps/web/AGENTS.md`) if it exists — it holds app-specific commands and conventions and wins
on anything app-local. Start one from `SCOPE.AGENTS.template.md`.

---

## 2. Hard rules (non-negotiable)

You **MUST ALWAYS FOLLOW** these. They override generic framework best practices.

### 2.1 Rules that hold on every project

- **Never hand-edit generated code.** Anything listed under `harness.config.md §6` (generated
  clients, route trees, schema types, migrations produced by a generator) is read-only. Change the
  source and regenerate.
- **Centralised config.** Application code reads configuration through the project's config layer,
  never from raw environment access scattered through the codebase. The rule for this project is in
  `harness.config.md §7`.
- **Parse unknown input at the boundary.** HTTP bodies, query params, env vars, webhooks, tokens,
  and provider payloads get validated into typed values before they reach inner layers.
  See `docs/ARCHITECTURE.md`.
- **Respect the layering direction.** Inner layers must not import outer layers; the concrete
  direction for this project is in `docs/guides/folder-structure.md`. Never import upward.
- **Do not invent a new architecture** when the existing structure already covers the case.
- **Do not scaffold ahead of a story.** Create folders, configs, CI, and infrastructure when a
  story needs them — not speculatively.

### 2.2 Project-specific rules

The active coding-standards preset is named in `harness.config.md §8` and detailed in
`docs/guides/coding-standards.md`. The default preset here is **`react-django`**
(`docs/guides/presets/react-django.md`).

<!-- Replace this block with the 5–10 rules that actually bite on this project — the ones a
     competent engineer would otherwise get wrong. Keep them short and testable. The defaults below
     come from the react-django preset; delete any that don't apply and add the ones that do. -->

- **Business logic never lives in a view or a serializer.** DRF views parse, authorise, and delegate;
  the work happens in the app's service layer. Serializers validate shape, not policy.
- **No ORM queries in React-facing view code paths that can N+1.** Use `select_related` /
  `prefetch_related` at the queryset, and assert query counts in tests for list endpoints.
- **Every model change ships with its migration** in the same change. Never edit an applied
  migration — add a new one.
- **The frontend never hand-writes API types.** They are generated from the DRF OpenAPI schema
  (`AGENTS.md §6`); a hand-written interface mirroring a serializer is a bug.
- **Server state belongs in the data-fetching layer** (TanStack Query or equivalent), not in
  `useState` + `useEffect`. Local UI state stays local.
- **No `any` in React code**, and no bare `except:` in Python. Both hide the failure you need to see.

---

## 3. Task loop

For every task:

1. **Classify** the request with `docs/FEATURE_INTAKE.md` — new spec, spec slice, change request,
   new initiative, maintenance, or harness improvement.
2. **Locate** the affected product docs, story packets, and code.
3. **Check** `docs/TEST_MATRIX.md` for existing proof and gaps.
4. **Work inside the chosen lane** — tiny, normal, or high-risk. Don't silently upgrade scope.
5. **Prove it** — run the quality gate from `harness.config.md §3`. Never claim a command passed
   that you did not run, and never claim a command exists that you did not verify.
6. **Before finishing, ask:** Did product truth change? Did validation expectations change? Did
   architecture rules change? Did a repeated failure pattern show up? Does the next agent need a
   clearer instruction?
7. **Record** the answer — update the routine harness files directly, or add a proposal to
   `docs/HARNESS_BACKLOG.md` when the change is structural.

---

## 4. Harness change policy

Agents may update directly:

- Story evidence and intermediate status (In progress, Blocked) — but **never mark a story Done**.
- `docs/TEST_MATRIX.md` rows.
- Links from story packets to product docs.
- Validation notes and reports.
- Small clarifications tied to the current task.

Agents must ask for human confirmation before:

- **Marking a story Done** — report that all ACs are met and validation passed, then wait.
- Changing architecture direction.
- Removing or weakening a validation requirement.
- Changing the source-of-truth hierarchy or risk-classification rules.
- Replacing the feature workflow.

### Done definition

A task is done only when the requested change is complete (or the blocker is documented), the
relevant docs/stories/test-matrix rows are current, the validation commands that exist were run,
missing harness capabilities were filed in `docs/HARNESS_BACKLOG.md`, and the final response says
what changed **and what was not attempted**.

---

## 5. Maintaining the docs

Keep docs in lockstep with code — the structure exists to prevent drift.

### Stability tiers

Every doc carries a header: `> Tier: … · Owner: … · Update when: …`.

- **stable** — change only on scope/decision shifts: `README.md`, `AGENTS.md`, `docs/ARCHITECTURE.md`,
  requirements.
- **living** — change with the code: `harness.config.md`, `docs/guides/*`, technical design, stories,
  `CONTEXT*.md`.
- **append-only** — never edited, only superseded: ADRs, `docs/archive/*`, `examples/*`.

### Update triggers — when you change X, update Y

| When you change… | Update… |
|---|---|
| folder layout / layering rules | `docs/guides/folder-structure.md` |
| a script or command | `docs/guides/commands.md` + `harness.config.md §3` |
| a dependency / stack choice | `docs/guides/tech-stack.md` (+ an ADR if architectural) |
| a shared package or cross-cutting module | the technical-design doc for it + `docs/ARCHITECTURE.md` |
| a feature contract or flow | the feature's technical-design doc (+ an ADR if it sets a precedent) |
| a domain term | the relevant `CONTEXT.md`; `CONTEXT-MAP.md` only when contexts or cross-context naming change |
| a Django model field | a migration (`makemigrations`) + the relevant `CONTEXT.md` if the term is domain language |
| a DRF serializer/view shared with the frontend | regenerate the API client (§6) + the feature's technical-design doc |
| project scope | `README.md` |
| scopes, commands, paths, branch model | `harness.config.md` |
| an architectural decision | add a **new** ADR (never edit an accepted one) and link it from the affected doc |

ADR numbers are immutable. Where several ADR scopes exist, disambiguate by path
(`ADR platform/0001` vs `ADR web/0001`).

---

## 6. Safe contract-change workflow

When React and Django share a contract, the **Django serializer is the source of truth** and the
frontend's typed client is generated from it. Change it in this order — never edit the generated
side:

1. Change the **contract source** — the DRF serializer, view, and any `@extend_schema` annotation.
2. Regenerate the OpenAPI schema and verify it reflects the change (`harness.config.md §3` → Codegen).
3. Regenerate the frontend client/types from that schema.
4. Fix the type errors the regeneration surfaces in React code — they are the change's blast radius.
5. Run lint + typecheck + tests on **both** scopes before declaring done.

The same order holds for a GraphQL schema or a shared Pydantic contract if the project uses one
instead.

Exact commands: `docs/guides/migration.md` and `docs/guides/commands.md`.

---

## 7. Git policy

> **Git is human-driven by default** (`harness.config.md §4`). Agents MUST NOT run history or
> remote operations — `commit`, `push`, `add`, `merge`, `rebase`, `reset`, `stash`, `cherry-pick`,
> `revert`, `tag`. Staging, committing, and pushing are the human operator's job. Read-only git
> (`status`, `diff`, `log`, `show`) is always allowed, as is `git worktree add/remove`.

The `/commit-proposal` skill is the sanctioned path: it proposes a commit, waits for explicit
approval in-session, and only then commits. Flip `Git is human-driven` to `no` in the config if you
want agents committing unattended.

---

## 8. Landing the plane (session completion)

When ending a work session, complete all of these:

1. **File issues** for anything that needs follow-up.
2. **Run the quality gate** if code changed.
3. **Update status** — close finished work, update in-progress items, update `docs/TEST_MATRIX.md`.
4. **Save work to disk** — never leave work only in memory.
5. **Hand off** — context for the next session plus the exact list of changed files so the human
   can commit and push them.

The `/handoff` skill writes this up for you.

---

## 9. Optional tooling

These are only active if the project actually has them — check before relying on them.

- **CodeGraph** (`.codegraph/codegraph.db`) — code intelligence over the repo. When present, prefer
  `codegraph_search` / `codegraph_context` / `codegraph_explore` over grep, and run
  `codegraph_impact({symbol})` before editing a symbol, reporting the blast radius. Details and the
  full tool table: `docs/guides/codegraph.md`.
- **Browser validation** — when `Browser validation` is `yes` in `harness.config.md §6`, a
  user-facing story needs proof from a real browser. This harness ships no browser skill; use the
  project's own E2E command from `harness.config.md §3` and attach the run output (and screenshots,
  if the runner produces them) as story evidence.
