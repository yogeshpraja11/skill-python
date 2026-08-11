# Documentation Structure

> Tier: living · Owner: eng · Update when: the doc layout, tiers, or maintenance rules change

How this repo's documentation is organised and kept current. The goal: an agent can find, read, and
update the right doc without drift between docs and code.

## Four tiers (one owner per concern)

| Tier | File(s) | Role |
|---|---|---|
| Overview | `README.md` | Human-facing project overview + quick start. Links out; owns no detail. |
| Agent manual | `AGENTS.md` (+ `CLAUDE.md` import) | Agent entry point: routing, hard rules, maintenance protocol. |
| Project profile | `harness.config.md` | The project's own values: scopes, commands, paths, branch model. |
| Knowledge base | `docs/**` | Deep reference: architecture, requirements, decisions, technical design, guides. |
| Domain language | `CONTEXT-MAP.md` → per-context `CONTEXT.md` | Glossary and canonical naming only. |

Nothing belongs in two tiers. If `AGENTS.md` and a guide disagree, the guide owns the detail and
`AGENTS.md` owns the rule — fix whichever one drifted.

## The `docs/` tree

```text
docs/
├── HARNESS.md              # the human ↔ agent operating model
├── FEATURE_INTAKE.md       # prompt → tiny / normal / high-risk
├── ARCHITECTURE.md         # layering, boundaries, discovery-before-shape
├── TEST_MATRIX.md          # behaviour → proof
├── HARNESS_BACKLOG.md      # harness gaps found while working
├── GLOSSARY.md             # shared terms
├── guides/                 # operational guides (this file lives here)
│   └── presets/            # opt-in coding-standard rule sets
├── templates/              # spec intake, story, high-risk story, decision, validation report
├── stories/                # story packets + backlog (default single-scope root)
├── decisions/              # ADRs (create when the first one is written)
└── agents/                 # how skills consume this repo: issue tracker, triage, domain docs
```

### Scaling to several scopes

A single-scope project keeps everything above. A repo with several products or apps splits the
*product-shaped* docs per scope and keeps the harness docs shared:

```text
docs/
├── platform/               # shared substrate: decisions, technical-design, stories
└── products/<name>/
    ├── architecture.md
    ├── requirements/
    ├── decisions/
    ├── technical-design/
    └── stories/
```

The boundary is ownership: shared by more than one product → `platform/`; owned by one → that
product. The same rule decides where a **story** goes. Record the roots you chose in
`harness.config.md §2` and §5 so skills can find them.

## Stability tiers (per-doc header)

Every doc carries `> Tier: … · Owner: … · Update when: …`.

- **stable** — change only on scope/decision shifts: `README.md`, `AGENTS.md`, `ARCHITECTURE.md`,
  requirements.
- **living** — change with the code: `harness.config.md`, `guides/*`, technical design, stories,
  `CONTEXT*.md`.
- **append-only** — never edited, only superseded: ADRs, `archive/*`, `examples/*`.

## Update triggers

The canonical "when you change X, update Y" table lives in [`AGENTS.md §5`](../../AGENTS.md).
Keep the two in sync — or better, don't duplicate it here at all.

## ADR conventions

- Numbers are **immutable** identifiers. Never renumber; gaps are normal.
- ADRs are **append-only** — supersede with a new ADR rather than editing an accepted one.
- With several ADR scopes, disambiguate by path: `ADR platform/0001` vs `ADR web/0001`.
- A new decision → a new ADR in the right scope, linked from the doc it affects.

## Keeping it honest

A doc that describes what the code no longer does is worse than no doc. When you find drift, fix it
in the same change — or, if that's out of scope, record it in `docs/HARNESS_BACKLOG.md` rather than
walking past it.
