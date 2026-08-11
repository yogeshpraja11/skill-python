# Documentation Map

> Tier: living · Owner: eng · Update when: a doc is added, moved, or retired

The knowledge base. The agent entry point is `AGENTS.md` at the repo root; this directory holds
everything it routes to.

## Main files

| File | What it owns |
|---|---|
| `HARNESS.md` | How humans and agents collaborate — the operating model |
| `FEATURE_INTAKE.md` | How a prompt becomes tiny / normal / high-risk work |
| `ARCHITECTURE.md` | Topology, layering, and the boundary rules that survive any stack |
| `TEST_MATRIX.md` | Living map of behaviour → proof |
| `HARNESS_BACKLOG.md` | Harness gaps discovered while working |
| `GLOSSARY.md` | Shared terms |

## Folders

| Folder | What's in it |
|---|---|
| `product/` | Product contracts — one file per domain. Starts empty by design |
| `guides/` | Operational guides: folder structure, coding standards, tech stack, commands, migration, story authoring, implementation workflow, codegraph |
| `guides/presets/` | Opt-in coding-standard rule sets to copy from |
| `templates/` | Spec intake, story, high-risk story, decision, validation report |
| `stories/` | Story packets and backlog (the default single-scope root) |
| `decisions/` | ADRs — append-only, numbered, never renumbered |
| `agents/` | How skills consume this repo: issue tracker, triage labels, domain docs |

Scaling this layout to several products or apps: `guides/documentation-structure.md`.

## Current state

The harness ships **empty structure**: templates, routing, and rules with the project-specific parts
blank. That is deliberate — filling them in is `harness.config.md` plus `/harness-init`, not a
find-and-replace across a stranger's project.

Nothing here implies that app code, tests, CI, or deployment automation exist yet. They arrive when
a story needs them.
