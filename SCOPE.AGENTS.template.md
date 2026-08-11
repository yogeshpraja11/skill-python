# `<Scope>` Agent Instructions

<!-- Template for a per-scope agent guide in a multi-product / multi-app repo.
     Copy to `<SCOPE>.AGENTS.md` at the root (for a product spanning several apps) or to
     `apps/<app>/AGENTS.md` (for one app), then delete this comment and every unused section.
     A single-app project does not need this file — put everything in the root AGENTS.md.

     This layers ON TOP of the root `AGENTS.md`; do not repeat what the root already says.
     Only record what is true for this scope and different from the default. -->

Agent entry point for **`<Scope>`**. Read at the start of every session scoped to this product/app,
after the root `AGENTS.md`. Load Reference docs only when the task needs them.

---

## Feature lifecycle

> **Story-first.** `<always | ask before implementing | never>` — see `harness.config.md §6`.

1. **Author** — interview, then write the story packet under `<story root>`. → `/story-authoring`
2. **Implement** — code, validate, capture evidence against the ACs. → `/story-impl`
3. **Review** — ACs met, evidence captured, story reads clean. → `/story-review`
4. **Commit** — propose, get approval, commit. → `/commit-proposal`

---

## Implementation workflow

> **Must read before implementing:** `<path to this scope's implementation-workflow doc>`

`<One paragraph: the task sequence this scope uses — e.g. contract-first `BE: contract` →
parallel `BE: implement` + `FE: implement` — and where the conventions live.>`

---

## Apps

| App | Path | Port / env |
|---|---|---|
| `<Frontend>` | `<apps/…>` | `<PORT_VAR>` |
| `<Backend>` | `<apps/…>` | `<PORT_VAR>` |

Read the app-local `AGENTS.md` **before** any work inside that app.

---

## Non-negotiables for this scope

<!-- Only rules that are specific to this scope and would otherwise be got wrong.
     Repo-wide rules stay in the root AGENTS.md §2. -->

- **Generated code is read-only** — `<paths>`. Regenerate after any contract change.
- `<destructive command that must never be run, and why>`
- `<config access rule>`
- `<testing rule + the doc that governs it>`

---

## Commands

> Root commands run from the repo root; app commands from the app directory.
> Keep in sync with `harness.config.md §3`.

### Dev

```bash
<dev command>
```

### Quality gate (before declaring done)

```bash
<lint + typecheck + test command>
```

### Database

```bash
<migrate / seed / create-migration>
```

### Integration tests

```bash
<command + any service prerequisites>
```

### Codegen

`<source of truth, e.g. http://localhost:<port>/docs>`

```bash
<regeneration command>
```

---

## Reference

> Only load as needed.

- `<path>` — `<what it answers>`
- `<path>` — `<what it answers>`
