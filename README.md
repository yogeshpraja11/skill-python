# Full-Stack Agent Harness

> Tier: stable · Owner: eng · Update when: project scope or the harness's contents change

An operating harness for building full-stack products with coding agents. **Defaults to Django +
React**; the machinery underneath is stack-agnostic.

**The app is what users touch. The harness is what agents touch.** This repo ships the harness:
an agent entry point, a feature-intake gate with risk lanes, story packets, decision records, a
test matrix, and a set of skills that drive the write-a-story → implement → review → commit loop.

It carries no product code. Every skill resolves commands and paths from one config file, so the
same loop runs on a Django + React repo (the documented default), a Rails monolith, or a twelve-app
Turborepo — only the config changes.

## Adopt it in three steps

1. **Copy the harness into your project** — `AGENTS.md`, `CLAUDE.md`, `harness.config.md`,
   `CONTEXT-MAP.md`, `docs/`, `.agents/`, `.claude/`. (Or start your project from this repo.)
2. **Fill in [`harness.config.md`](./harness.config.md)** — the one file that carries your project's
   name, scopes, commands, paths, and branch model. Every skill and guide reads it, so nothing else
   needs to know your stack. Run `/harness-init` and an agent will interview you and fill it in.
3. **Start working** — `/epic-init` → `/story-authoring` → `/story-impl` → `/story-review` →
   `/commit-proposal`.

> 📖 **[`USAGE.md`](./USAGE.md) is the in-depth guide** — full setup, which files you edit, which
> skills you invoke vs which the agent reaches for on its own, the build flow stage by stage, a
> worked example, and troubleshooting. Start there.

## What's inside

| Path | What |
|---|---|
| `AGENTS.md` | Agent entry point: routing, hard rules, task loop, git policy |
| `CLAUDE.md` | Claude Code shim — imports `AGENTS.md`, indexes the skills |
| `harness.config.md` | **The one file you fill in.** Project name, scopes, commands, paths, branch model |
| `SCOPE.AGENTS.template.md` | Template for a per-app/per-product `AGENTS.md` in a monorepo |
| `CONTEXT-MAP.md` | Domain-language index → per-context `CONTEXT.md` files |
| `CONTRIBUTING.md` | Branch → environment model, release and hotfix flow |
| `SPEC.TEMPLATE.md` | Template for the spec that seeds a new project |
| `docs/` | The knowledge base — see below |
| `.agents/skills/` | The skills (harness workflow + planning + engineering) |
| `.claude/` | Hooks and settings for Claude Code |

### `docs/`

| Path | What |
|---|---|
| `HARNESS.md` | The human ↔ agent operating model |
| `FEATURE_INTAKE.md` | How a prompt becomes tiny / normal / high-risk work |
| `ARCHITECTURE.md` | Layering and boundaries — the Django/React shape, and the rules that survive any stack |
| `TEST_MATRIX.md` | Living map of behaviour → proof |
| `HARNESS_BACKLOG.md` | Harness gaps found while working |
| `GLOSSARY.md` | Shared terms |
| `product/` | Product contracts, one file per domain — starts empty by design |
| `guides/` | Operational guides: folder structure, coding standards, tech stack, commands, migration, story authoring, implementation workflow, codegraph |
| `guides/presets/` | Coding-standard rule sets — `react-django` is the default |
| `templates/` | Spec intake, story, high-risk story, decision, validation report |
| `stories/` | Story packets and backlog |
| `decisions/` | ADRs — append-only and numbered |
| `agents/` | How skills consume this repo: issue tracker, triage labels, domain docs |

## The loop

```text
prompt
  → /harness-init         (once, per project)
  → intake: classify + pick a risk lane      docs/FEATURE_INTAKE.md
  → /epic-init            goals, then one-line stories
  → /story-authoring      one story packet, ACs, validation plan
  → /worktree             optional: isolated branch + env + ports
  → /story-impl           implement → validate → fix, max 3 rounds
  → /story-review         gate before Done (human confirms)
  → /commit-proposal      propose → approve → commit
  → /handoff              end-of-session context + changed files
```

Two outputs from every task: a **product delta** (code, tests, contracts, product docs) and a
**harness delta** (docs, templates, validation expectations, decisions) that makes the next task
easier. The harness grows from friction.

## Ground rules worth knowing up front

- **Git is human-driven.** Agents never push. They propose commits and wait for approval.
- **Agents never mark a story Done.** They report that ACs are met; a human flips the status.
- **No claiming unrun commands.** If a validation command does not exist yet, that is a finding, not
  a pass.
- **Nothing is scaffolded ahead of a story.** Folders, CI, and infrastructure arrive when a story
  needs them.

## The default stack

The harness is stack-agnostic by construction — every skill resolves commands, paths, and scopes
from [`harness.config.md`](./harness.config.md) rather than hardcoding them. But it has to pick a
default to write examples against, and that default is **Django (DRF) + React**:

| Layer | Default | Where it's written down |
|---|---|---|
| Backend | Django + Django REST Framework, pytest, ruff, mypy | `docs/guides/presets/react-django.md` |
| Frontend | React + TypeScript + Vite, Vitest, ESLint | same preset |
| Contract | DRF serializers → OpenAPI → generated TS client | `AGENTS.md §6`, `docs/guides/migration.md` |
| Layout | `api/` (Django project) + `web/` (React app) | `docs/guides/folder-structure.md` |

Running something else? Point `harness.config.md §8` at a different preset (or `none`) and fill in
your own commands in §3. Nothing in the workflow skills assumes Python or React.

There is **no bundled design skill**. UI work is ordinary engineering work: it rides the same
story spine, follows the React conventions in `docs/guides/coding-standards.md`, and uses
`/prototype` when the question is *which direction* rather than *build it*.

## Credits

The engineering, planning, and discovery skills are vendored from
[mattpocock/skills](https://github.com/mattpocock/skills). The harness workflow skills
(`/harness-init`, `/epic-init`, `/story-*`, `/commit-proposal`, `/worktree`) and all the docs are
this repo's own.

[`skills-lock.json`](./skills-lock.json) splits them three ways:

| Section | Meaning | On a skills sync |
|---|---|---|
| `skills` | Upstream-tracked, unmodified | May be updated |
| `forked` | Vendored, then adapted for this harness | **Untracked on purpose** — a sync cannot clobber the adaptations |
| `firstParty` | This repo's own | Never vendored |

Four skills are forked: `to-spec` (writes to the requirements root, not `.scratch/`); and
`grill-with-docs`, `domain-modeling`, and `setup-matt-pocock-skills` (ADR root repointed to
`docs/decisions/`). Re-check those against upstream by hand.

The `removed` section records skills deliberately dropped from this harness — `impeccable`,
`taste-skill`, and `playwright-cli` among them — so a sync does not silently reintroduce them.

Entries with `computedHash: null` were added by hand and need a re-lock before the vendoring tool
can verify them.
