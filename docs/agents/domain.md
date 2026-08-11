# Domain Docs

> Tier: living · Owner: eng · Update when: the context layout or ADR roots change

How the engineering skills should consume this repo's domain documentation when exploring the
codebase.

## Before exploring, read these

- **`CONTEXT-MAP.md`** at the repo root — the index of bounded contexts. Read the `CONTEXT.md` of
  each context relevant to your topic.
- **ADRs** — read the decisions that touch the area you're about to work in. The ADR root is in
  `harness.config.md §5` (default `docs/decisions/`).

If any of these files don't exist, **proceed silently.** Don't flag their absence and don't propose
creating them upfront. The producer skill (`/grill-with-docs`) writes them lazily, when a term or a
decision actually gets resolved.

## File structure

Single-context project (the default):

```text
/
├── CONTEXT-MAP.md
├── CONTEXT.md                  ← the domain glossary
└── docs/decisions/             ← ADRs
    ├── 0001-….md
    └── 0002-….md
```

Multi-context project — the map indexes one `CONTEXT.md` per context, and ADRs may be scoped:

```text
/
├── CONTEXT-MAP.md
├── docs/
│   ├── platform/decisions/     ← cross-cutting ADRs
│   └── products/<name>/
│       └── decisions/          ← product-scoped ADRs
└── apps/<app>/CONTEXT.md       ← where that context's language is introduced
```

ADR numbers are immutable. Across scopes, disambiguate by path (`ADR platform/0001` vs
`ADR web/0001`).

## Use the glossary's vocabulary

When your output names a domain concept — an issue title, a refactor proposal, a hypothesis, a test
name — use the term as the relevant `CONTEXT.md` defines it. `CONTEXT-MAP.md` also carries a
naming-conventions table: prefer the canonical name over a loose stakeholder alias, and never drift
to a synonym the glossary explicitly avoids.

If the concept you need isn't in the glossary, that's a signal — either you're inventing language
the project doesn't use (reconsider), or there's a real gap (note it for `/grill-with-docs`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it rather than silently overriding:

> _Contradicts ADR-0013 (frontend integration via module federation) — but worth reopening because…_
