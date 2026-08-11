# Context Map

> Tier: living · Owner: eng · Update when: a context is added/removed, or **cross-context** canonical naming / relationships change. Terms that change *inside* one context belong in that context's `CONTEXT.md`, not here.

The index of this project's domain language. Each **bounded context** owns its own vocabulary in a
`CONTEXT.md` next to the code that implements it; this file records what the contexts are, how they
relate, and which name wins when two of them disagree.

A single-context project keeps one entry and a short naming table. Delete the parts you don't need —
an empty section is worse than a missing one.

## Contexts

<!-- One line per context: link → what it owns → where new language for it is introduced. -->

- [`<Context Name>`](./path/to/CONTEXT.md) — `<what this context is responsible for>`.
- `<Upstream/External System>` (separate repo/service at `<location>`) — owns the canonical
  `<TypeA>`, `<TypeB>` names. Do **not** re-define these locally; conform to them.

## Relationships

<!-- Directional. Say what flows, in which direction, and what the coupling actually is —
     shared database, HTTP call, event, mirrored table, generated client. -->

- **`<Context A>` → `<Context B>`**: `<what A sends/exposes and how B consumes it>`.
- **`<External>` → `<Context A>`**: `<read model, sync strategy, and the key it joins on>`.
- **Shared identity**: `<where user/tenant identity originates and how each context resolves it>`.

## Naming conventions

When a stakeholder, a ticket, or a requirements doc uses a term loosely, prefer the canonical name.
List only the conflict-prone aliases — the ones people actually get wrong.

| Stakeholder term | Canonical | Notes |
|---|---|---|
| `<loose term>` | **`<CanonicalName>`** | `<why, and what identifies it>` |
| `<ambiguous term>` | **do not use** | `<it already means something else here; use X instead>` |

## Per-context `CONTEXT.md`

Each context doc is a glossary, not an architecture doc: term → definition → invariants → where it
lives in code. Format: `.agents/skills/grill-with-docs/CONTEXT-FORMAT.md`. They are written lazily —
a term earns an entry when it is actually resolved in conversation, not upfront.
