# Harness Engineering — Team Onboarding Guide

> **Purpose:** Complete knowledge transfer for teammates joining projects that use this harness.
> This document explains what the harness is, why it exists, how it works, and how it integrates with the broader AI DevKit ecosystem.

> **Reading note — how this repo differs.** This guide came from the upstream `harness-config`
> project and describes that layout. The concepts all hold; three details have moved here:
>
> | This guide says | In this repo |
> |---|---|
> | `CLAUDE.md` holds the operating guide | `AGENTS.md` holds it; `CLAUDE.md` is a thin import + skill index |
> | project specifics are edited into `AGENTS.md` / `CLAUDE.md` | project specifics live in **`harness.config.md`**, which the skills read |
> | `.codex/` for DevKit automation | `.agents/skills/` for skills, `.claude/` for hooks and settings |
>
> This repo also adds the workflow skills (`/harness-init`, `/epic-init`, `/story-authoring`,
> `/story-impl`, `/story-review`, `/commit-proposal`, `/worktree`) that automate the loops described
> below. Where this guide and `AGENTS.md` disagree, **`AGENTS.md` wins** — it is the live entry point.

---

## Table of Contents

1. [What Is Harness Engineering?](#1-what-is-harness-engineering)
2. [Repository Overview](#2-repository-overview)
3. [The Big Picture: harness-config vs ai-devkit](#3-the-big-picture-harness-config-vs-ai-devkit)
4. [Directory Structure (Annotated)](#4-directory-structure-annotated)
5. [Core Concepts](#5-core-concepts)
6. [The Agent Operating Model](#6-the-agent-operating-model)
7. [Feature Intake & Work Lanes](#7-feature-intake--work-lanes)
8. [Story Packets](#8-story-packets)
9. [Test Matrix & Validation Ladder](#9-test-matrix--validation-ladder)
10. [Decision Records](#10-decision-records)
11. [Architecture Principles](#11-architecture-principles)
12. [DevKit Integration (.codex/)](#12-devkit-integration-codex)
13. [CodeGraph Code Intelligence](#13-codegraph-code-intelligence)
14. [Session Completion Protocol](#14-session-completion-protocol)
15. [How To Start With This Repo](#15-how-to-start-with-this-repo)
16. [Cooperating DevKit With This Repo](#16-cooperating-devkit-with-this-repo)
17. [Glossary](#17-glossary)
18. [docs/ Folder — Every File Explained](#18-docs-folder--every-file-explained)

---

## 1. What Is Harness Engineering?

**Harness engineering** is the practice of building the _operating infrastructure_ of an
AI-assisted team before writing any application code — so that every agent session that follows
starts informed, constrained, and safe rather than blank, unconstrained, and hopeful.

### Inner Harness vs Outer Harness

Before going further, it helps to understand that "harness" exists at two levels:

```
┌──────────────────────────────────────────────────────────────────┐
│  INNER HARNESS  (built-in, always present)                       │
│                                                                  │
│  The capabilities that coding agents ship with:                  │
│  • Claude Code's string-replace editing                          │
│  • Codex's apply-patch mechanism                                 │
│  • Token-reduction tools (custom edit tools)                │
│  • MCP servers, hooks, skills                                    │
│                                                                  │
│  You don't build this. You choose and configure it.              │
│  Provided by: ai-devkit (@enouvo/ai-devkit)                      │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  OUTER HARNESS  (built per project, this repo)                   │
│                                                                  │
│  The repository-level operating framework you create:            │
│  • The contract between you and the agent (CLAUDE.md)            │
│  • Product truth (docs/product/)                                 │
│  • Work structure (docs/stories/)                                │
│  • Validation proof (TEST_MATRIX.md)                             │
│  • Decision memory (docs/decisions/)                             │
│                                                                  │
│  You build this. It adapts to each project.                      │
│  Provided by: harness-config (this repo)                         │
└──────────────────────────────────────────────────────────────────┘
```

Both levels are necessary. Inner harness gives agents their capabilities. Outer harness gives them
their **mandate** — what to build, for whom, under what constraints. Without the outer harness, a
capable agent has no direction. Without the inner harness, a well-directed agent has no tools.

**Analogy:** The LLM is the horse. The inner harness (agent, tools, hooks) is the saddle and
bridle. The outer harness (this repo) is the reins — it determines the direction and keeps the
horse on the right lane. A well-tuned outer harness means the horse moves in the right direction;
a skilled outer harness means it moves fast too.

### Skills vs Harness — a critical distinction

People often confuse DevKit skills with the harness. They operate at completely different levels:

```
  SKILLS (DevKit)                     HARNESS (this repo)
  ──────────────────────────          ──────────────────────────
  Domain knowledge                    Repository context

  "How to build a DRF endpoint"       "What endpoint to build for THIS project"
  "How to write e2e browser tests"    "Which behaviors in THIS project need e2e proof"
  "Best practices for auth systems"   "How auth works in THIS product specifically"
  "How to structure a React app"      "What THIS app's UI surfaces and user flows are"

  Generic, reusable across projects   Specific, unique to this repository
  Updated by releasing new DevKit     Updated by agents during work sessions
  Provides HOW                        Provides WHAT and WHY
```

You need both. A skilled agent with no harness builds things beautifully in the wrong direction.
A well-harnessed agent with no skills builds the right thing but writes poor-quality code.
Together they produce: correct direction + high-quality execution.

### Why AI changes the rules

On a traditional software team, institutional memory lives in people's heads. Senior engineers
remember why auth was built the way it was. The team lead knows which files are risky. Code
reviewers catch regressions because they've seen the codebase for months. This invisible
human context is what keeps a team coherent.

AI agents have none of it. Every session starts fresh. An agent doesn't know:
- Which decisions were already made and why they were made
- Which parts of the codebase are risky to touch
- What "done" means for this project
- What the spec originally said, and how it's evolved since
- What proof already exists and what's still a gap

Without explicit structure, an agent operates on vibes — and vibes don't scale. The harness
is how you externalize the institutional memory that a human team carries in their heads, into
files that every agent can read, respect, and update.

### What a harness actually is

A harness is not a framework, a library, or a tool. It is a **set of living documents** that give every agent session the same starting context:

| Component | What It Holds | Lives In |
|---|---|---|
| **Product truth** | What the system does, domain by domain | `docs/product/` |
| **Work structure** | What we're building now, in what order, with what proof | `docs/stories/` |
| **Validation proof** | What behavior exists and what evidence proves it | `docs/TEST_MATRIX.md` |
| **Decision memory** | Why important choices were made (so agents stop re-litigating them) | `docs/decisions/` |
| **Operating rules** | How agents must classify, risk-assess, and complete work | `CLAUDE.md`, `docs/FEATURE_INTAKE.md` |

Together these five components form a feedback loop. As agents work, they update the docs.
The next session starts with better context than the last. The harness _compounds_ — it gets smarter with every story completed.

### Progressive Disclosure — how agents navigate docs without context bloat

A common fear about large doc systems is **context bloat**: loading too many files exhausts the
agent's context window, slows responses, and degrades quality.

The harness solves this with **progressive disclosure**: documents are structured so agents navigate
on demand rather than loading everything at once. Each folder has a `README.md` that acts as a
navigation pointer. The agent reads only the files relevant to the current task.

```
Agent starts a session
        │
        ▼
Reads CLAUDE.md  (top-level contract — always loaded, short)
        │
        ├── needs to classify work?   → reads docs/FEATURE_INTAKE.md
        ├── needs product context?    → reads docs/product/[domain].md
        ├── needs story detail?       → reads docs/stories/epics/E0X/S0X.md
        ├── needs architecture?       → reads docs/ARCHITECTURE.md
        ├── needs a past decision?    → reads docs/decisions/NNNN-*.md
        └── needs to find something?  → reads the README.md in that folder
                                         to get a navigation pointer
```

Every `README.md` in the docs tree is a **navigation aid**, not content. Its job is to tell the
agent "what is here and where to go next." This is why each subfolder has one.

The result: an agent that needs to implement a payment story reads ~4 files (CLAUDE.md,
`docs/product/payments.md`, the story packet, and one decision record) rather than the entire
docs tree. Context stays focused. Quality stays high.

### What happens without a harness

Here is the same project, same team, same agents — one with a harness, one without:

**Without harness:**
```
Session 1: Agent builds auth. No decisions recorded.
Session 2: Agent "improves" auth. Silently breaks session management.
           No one notices because there's no validation matrix.
Session 3: New agent asked to add OAuth. Re-asks all the architecture
           questions from Session 1. Makes different choices.
Session 4: Bug reported. Three sessions of contradictory decisions now
           exist in the code. Agent can't tell which one is correct.
Session 5: You rebuild auth from scratch.
```

**With harness:**
```
Session 1: Agent builds auth. Decision 0001 records why JWT was chosen
           over sessions. TEST_MATRIX row added. Story marked implemented.
Session 2: Agent modifies auth. Reads Decision 0001 first. Reads the
           test matrix row. Runs impact analysis before touching anything.
           Changes are safe and documented.
Session 3: New agent adds OAuth. Reads the same decision. Stays consistent.
           Adds a new test matrix row. Records the OAuth provider choice
           as Decision 0002.
Session 4: Bug reported. Agent reads the story packet for auth, the test
           matrix, and the two decisions. Root cause found in 10 minutes.
```

### Natural evolution, not a rigid framework

Unlike workflow frameworks with fixed steps and strict skill checklists (where every task goes
through the same prescribed pipeline), this harness is designed to **grow naturally from the
work itself**:

- You give it a high-level spec. It adapts.
- An agent makes a mistake. The mistake gets recorded. The harness improves.
- A decision is made. It gets written down. The next agent doesn't re-litigate it.
- A gap is discovered. It goes into HARNESS_BACKLOG. A human decides whether to act on it.

The harness is flexible by design. It does not tell you exactly what to do on every step — it
gives you the structure to make your own decisions and remember them.

### Honest assessment — what the harness will and will not do

Adding this harness to a project **does not guarantee** agent quality. It does not make a weak
model strong. The quality still depends on the model you choose, the coding agent you use, and the
framework you're building in. There are too many variables to produce a fixed benchmark number.

What the harness **does do** reliably:

- Makes work more **traceable** — every story, decision, and behavior is recorded
- Makes work more **visible** — the test matrix shows exactly what is and isn't proven
- Makes work more **continuous** — sessions hand off cleanly without losing context
- Makes work **harder to break silently** — risk classification and impact analysis catch
  dangerous changes before they happen
- Makes agents **more consistent** — they re-read decisions instead of re-inventing them

Think of it as raising the floor on agent quality, not raising the ceiling.

### Why invest in the harness before the product

The intuitive objection is: "we should ship product first, infrastructure later." This is correct for physical infrastructure (servers, CI) but backwards for operating infrastructure.

Operating infrastructure — decisions, proof, product contracts — cannot be retrofitted cheaply.
Every decision you don't record becomes a question that gets re-answered (differently) in every future session. Every behavior you don't add to the test matrix is a regression waiting to happen.
Every spec change you don't propagate to product docs is an agent session that builds the wrong thing with high confidence.

The cost of building the harness upfront is one or two focused sessions. The cost of not building it is paid continuously, on every session, for the life of the project.

### The compounding effect

A weak harness gets worse over time. Decisions aren't recorded, so they're re-litigated.
Spec rot sets in. Test gaps widen. Agents contradict each other. The project becomes progressively harder to change safely.

A strong harness gets better. Each recorded decision makes the next decision faster. Each test matrix row makes the next regression less likely. Each story packet makes the next estimate more accurate. The operating infrastructure compounds in your favor.

```
Harness quality over time:

Without harness                     With harness
       │                                   │
  High │·····                         High │              ·····
       │      ·····                        │         ·····
  Low  │           ·····             Low  │·····
       └──────────────────                 └──────────────────
       Session 1  10  20                  Session 1  10  20
       (degrades with complexity)          (improves with each session)
```

### The failure modes in practice

| Failure Mode | What It Looks Like | Harness Fix |
|---|---|---|
| **Prompt drift** | Agent on session 10 proposes the same architecture that was rejected on session 2. | Decision records. Agents read them before proposing. |
| **Risk blindness** | Agent modifies the payment flow "just to clean it up." Breaks checkout. | Feature intake flags external integrations as hard gate. Impact analysis before every edit. |
| **Spec rot** | Spec says "users have one address." Product now supports multiple. Agent generates code for single address. | Product contracts in `docs/product/` are the living spec. Spec is input material, not truth. |
| **Undocumented decisions** | "Why is the API paginated this way?" Nobody knows. Can't change it safely. | Decision records capture context at the moment of decision, when reasoning is still fresh. |
| **No validation proof** | "The auth works" — based on what? One manual test? A session from three weeks ago? | TEST_MATRIX maps every behavior to its proof type and current status. |
| **Incomplete work** | Agent writes a complete feature but leaves it only in memory. Next session can't find the code. | Session completion protocol: the agent saves every edit to disk and hands off the changed files. Git is human-driven — the human commits and pushes. |
| **Scope creep** | "While I'm here I'll also refactor the user service." Now two things are in flight and neither is proven. | Lane system constrains scope. Story packet defines exactly what the agent is allowed to build. |

### The Mental Model

```
Human Intent
    │
    ▼
Feature Intake ──── classify → lane → risk flags
    │
    ▼
Product Contract ── does this change what the system does?
    │                update docs/product/ if yes
    ▼
Story Packet ─────── what exactly are we building?
    │                acceptance criteria, design, validation plan
    ▼               (human confirms before implementation)
Agent Work ──────── implement within lane, use DevKit skills
    │                run impact analysis before every edit
    ▼
Validation Proof ─── update TEST_MATRIX with evidence
    │
    ▼
Harness Delta ─────── did we find a gap? add to HARNESS_BACKLOG
    │                  did we make a key decision? write decision record
    ▼
Next Human Intent ←── context is always current, always pushed
```

Every step feeds the next session. The harness is never "done" — it grows
with the product and gets more useful with every story completed.

---

## 2. Repository Overview

**Repository:** `harness-config`
**Remote:** `git@gitlab.enouvo.com:development-team/base-projects/ai-toolkits/harness-config.git`
**Status:** Harness v0 — no application code yet. This repo IS the harness.

```
                         harness-config
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
    Operating Model      Doc Templates       DevKit Config
    ─────────────────    ─────────────────   ─────────────────
    CLAUDE.md            story.md            .codex/
    HARNESS.md           decision.md         hooks.json
    FEATURE_INTAKE.md    spec-intake.md      mcp.json
    ARCHITECTURE.md      validation-report   config.toml
          │                   │                   │
          └───────────────────┼───────────────────┘
                              ▼
                    Every agent session starts
                    with the same structure,
                    rules, and context
```

### What This Repo Contains

- The **operating model** for AI agents (rules, workflows, source hierarchy)
- **Document templates** for stories, decisions, validation reports, and spec intake
- **Architecture principles** (stack-neutral, derive shape from spec)
- **Test matrix** (map product behaviors to proof types)
- **Decision log** (immutable record of why important choices were made)
- **DevKit configuration** (hooks, MCP servers, agent tooling)

### What This Repo Does NOT Contain (by design)

- No application source code
- No pre-sliced domain folders (e.g. `api/apps/auth/`, `web/src/features/payments/`)
- No locked technology stack — the docs *default* to Django + React, but every command and path is
  resolved from `harness.config.md`, so a different stack means editing one file, not the skills
- No `pyproject.toml`, `package.json`, CI pipelines, or test runners
- No project-specific spec (specs are input material, not permanent residents)

This is intentional. The harness must remain project-agnostic so it can be forked for any product.

---

## 3. The Big Picture: harness-config vs ai-devkit

These two repositories serve different but complementary purposes.

```
┌─────────────────────────────────────────────────────────┐
│                    ai-devkit                            │
│  The ENGINE — provides AI agents their capabilities     │
│                                                         │
│  • 120+ skills (domain expertise)                      │
│  • 17 specialized agents                               │
│  • 15+ automation hooks                                │
│  • Slash commands (/spec, /review, /cook, etc.)        │
│  • MCP server configurations                           │
│  • Git safety policies                                 │
│  • Multi-agent orchestration                           │
│                                                         │
│  Installed via: npx @enouvo/ai-devkit                  │
│  Outputs to:   .claude/ and .codex/ in your project    │
└──────────────────────────┬──────────────────────────────┘
                           │ installs configuration into
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  harness-config                         │
│  The RULEBOOK — tells agents WHAT to build and HOW     │
│                                                         │
│  • Product truth (what behavior are we building?)      │
│  • Feature intake (how do we classify new work?)       │
│  • Story templates (how do we define & track work?)    │
│  • Test matrix (what proof is required?)               │
│  • Decision records (why were choices made?)           │
│  • Architecture principles (how should code be shaped?)│
│  • Agent operating guide (source hierarchy, task loop) │
│                                                         │
│  Cloned as: the actual project repository              │
│  Lives at:  repo root (docs/, CLAUDE.md, AGENTS.md)   │
└─────────────────────────────────────────────────────────┘
```

### Key Distinction

| | ai-devkit | harness-config |
|---|---|---|
| **Role** | Capabilities + tooling | Rules + structure |
| **Scope** | All Enouvo AI projects | Per-project fork |
| **Owned by** | Platform/DevKit team | Project agents + humans |
| **Changes** | Published via npm | Committed to project repo |
| **Contains** | Skills, agents, hooks, CLIs | Docs, templates, product truth |
| **Grows** | Through new skill/agent releases | Through friction discovered in work |

### How They Work Together

```
  Developer          harness-config           ai-devkit (npm)
      │                    │                        │
      │  fork ─────────────►                        │
      │                    │                        │
      │  npx @enouvo/ai-devkit ────────────────────►│
      │                    │◄── installs .claude/   │
      │                    │◄── installs .codex/    │
      │                    │                        │
      │  open claude ───────────────────────────────►
      │                    │ agent reads CLAUDE.md  │
      │                    │ (harness rules)        │
      │                    │ agent uses skills/hooks│
      │                    │ (devkit capabilities)  │
      │◄── story output ───┤                        │
      │  confirm packet    │                        │
      │──────────────────► │                        │
      │                    │ agent implements        │
      │                    │ updates docs/stories/  │
      │                    │ git push               │
      │◄── session done ───┤                        │
```

1. Developer forks `harness-config` to start a new project.
2. `npx @enouvo/ai-devkit` installs `.claude/` and `.codex/` into the project.
3. `CLAUDE.md` (from harness) becomes the agent entrypoint, pointing to harness docs.
4. Agent sessions use DevKit skills/hooks for _how_ to work, and harness docs for _what_ to build.
5. As work happens, harness docs (`docs/stories/`, `docs/TEST_MATRIX.md`) are updated.
6. DevKit hooks enforce session completion (validation, handoff state). Git commit/push is human-driven, not run by agents.

---

## 4. Directory Structure (Annotated)

```
harness-config/
│
├── CLAUDE.md                    ← Agent entrypoint. Read this FIRST in every session.
│                                  Contains source-of-truth hierarchy, task loop,
│                                  harness change policy, and done definition.
│
├── AGENTS.md                    ← Master copy of agent operating guide.
├── AGENTS.template.md           ← Template version for forking.
│
├── README.md                    ← Project status. Quick orientation.
│
├── docs/
│   ├── README.md                ← Documentation index and map.
│   │
│   ├── HARNESS.md               ← Philosophy: what a harness is and why.
│   │                              Read this to understand the mental model.
│   │
│   ├── FEATURE_INTAKE.md        ← HOW TO CLASSIFY WORK.
│   │                              Every task starts here. Determines the lane.
│   │
│   ├── ARCHITECTURE.md          ← Stack-neutral architecture principles.
│   │                              Discovery questions, layering rules, dependency rules.
│   │
│   ├── TEST_MATRIX.md           ← WHAT BEHAVIOR EXISTS AND WHAT PROVES IT.
│   │                              Updated every time behavior is added/changed/removed.
│   │
│   ├── HARNESS_BACKLOG.md       ← Proposed harness improvements discovered during work.
│   │                              Agents add items here; humans decide what to act on.
│   │
│   ├── GLOSSARY.md              ← Shared vocabulary. Prevents terminology confusion.
│   │
│   ├── product/                 ← Product contract documents (empty in v0).
│   │   └── README.md            ← Guidance: derive domain files from spec, don't pre-create.
│   │
│   ├── stories/
│   │   ├── README.md            ← How to create and name story packets.
│   │   ├── backlog.md           ← Candidate epics and stories awaiting prioritization.
│   │   └── epics/
│   │       ├── README.md        ← Epic naming conventions.
│   │       └── E01-domain/      ← (created when work begins)
│   │
│   ├── decisions/
│   │   ├── README.md            ← Decision record conventions.
│   │   ├── 0001-harness-first-development.md
│   │   ├── 0002-post-spec-product-lifecycle.md
│   │   └── 0003-generic-spec-intake-harness.md
│   │
│   └── templates/
│       ├── story.md             ← Normal story template.
│       ├── decision.md          ← Decision record template.
│       ├── spec-intake.md       ← Template for onboarding a new spec.
│       ├── validation-report.md ← Template for proof of work.
│       └── high-risk-story/     ← Folder template for risky work.
│           ├── overview.md
│           ├── design.md
│           ├── execplan.md
│           └── validation.md
│
├── scripts/
│   └── README.md                ← Reserved for harness automation (empty in v0).
│                                  Documents the future validation command contract.
│
└── .codex/                      ← DevKit automation configuration.
    ├── config.toml              ← Feature flags and MCP server list.
    ├── AGENTS.md                ← DevKit-specific agent operating guide.
    ├── mcp.json                 ← MCP server definitions.
    ├── hooks.json               ← Hook event → script mappings.
    └── hooks/                   ← Hook scripts (session start, pre-tool, stop).
```

---

## 5. Core Concepts

### Source of Truth Hierarchy

When an agent needs information, it reads these in order. **Later items never override earlier ones.**

```
  ┌──────────────────────────────────────┐
  │  1. README.md       project status   │  ← highest priority
  ├──────────────────────────────────────┤
  │  2. HARNESS.md      how we work      │
  ├──────────────────────────────────────┤
  │  3. FEATURE_INTAKE  how we classify  │
  ├──────────────────────────────────────┤
  │  4. User spec/prompt  what to build  │  ← human input
  ├──────────────────────────────────────┤
  │  5. docs/product/   current behavior │
  ├──────────────────────────────────────┤
  │  6. ARCHITECTURE.md  code shape      │
  ├──────────────────────────────────────┤
  │  7. docs/stories/   work in progress │
  ├──────────────────────────────────────┤
  │  8. TEST_MATRIX.md  proven behavior  │
  ├──────────────────────────────────────┤
  │  9. docs/decisions/ why choices made │  ← lowest priority
  └──────────────────────────────────────┘
  Rule: if two sources conflict, the higher one wins.
```

```
1. README.md              — Current project status
2. docs/HARNESS.md        — How we work
3. docs/FEATURE_INTAKE.md — How we classify work
4. User's spec/prompt     — What we're building now
5. docs/product/          — Current product contracts
6. docs/ARCHITECTURE.md   — How code should be shaped
7. docs/stories/          — Active and completed work packets
8. docs/TEST_MATRIX.md    — What behavior is proven
9. docs/decisions/        — Why important choices were made
```

This ordering exists because ambiguity cascades down. If a spec says one thing and a story packet
says another, the spec (item 4) wins. If a product doc says one thing and a decision record says
another, the product doc (item 5) wins because decisions record the _reasoning_, not the _outcome_.

### Harness vs. Product

Every change made during work is either a **Harness Delta** or a **Product Delta** (never both in
the same story packet).

```
  HARNESS DELTA                     PRODUCT DELTA
  ─────────────────────────────     ─────────────────────────────
  docs/, templates/, TEST_MATRIX    source code, tests, APIs,
  HARNESS_BACKLOG, decisions        data models, UI, product docs

  Affects: ALL future sessions      Affects: users and behavior
  Risk: usually low                 Risk: depends on lane
  Who: agent directly (small)       Who: follows lane rules
       human confirms (structural)

  Examples:                         Examples:
  • fix a template typo             • add a new API endpoint
  • add TEST_MATRIX row             • change the data model
  • record a decision               • implement user registration
  • add harness backlog item        • update an existing behavior
  • clarify a process step          • fix a production bug
```

| | Harness Delta | Product Delta |
|---|---|---|
| **What** | docs, templates, test matrix, decisions, backlog | code, tests, API, data model, UI, product docs |
| **Risk** | Usually low | Depends on lane |
| **Who approves** | Agent directly (small), human (structural) | Follows lane rules |
| **Why separate** | Harness changes affect ALL future work | Product changes affect users |

### Three Work Lanes

Work is always assigned to exactly one lane before it starts.

```
Risk ▲
     │  ┌──────────────────────────────────────────────────────────┐
HIGH │  │  HIGH-RISK LANE                                          │
     │  │  Auth · Authorization · Data model · External APIs       │
     │  │  4+ risk flags · Any hard gate                           │
     │  │                                                          │
     │  │  Requires: 4-file story folder                           │
     │  │    overview.md ──[GATE]── design.md ──[GATE]──           │
     │  │    execplan.md ──[GATE]── validation.md ──[GATE]──impl   │
     │  └──────────────────────────────────────────────────────────┘
     │       ┌──────────────────────────────────────────────────┐
 MED │       │  NORMAL LANE                                     │
     │       │  Feature work · 1–3 risk flags · clear scope    │
     │       │                                                  │
     │       │  Requires: story packet + validation matrix      │
     │       │    story.md ──[human confirms]── implement        │
     │       └──────────────────────────────────────────────────┘
     │            ┌──────────────────────────────────────────┐
 LOW │            │  TINY LANE                               │
     │            │  Docs · Config · Clarifications · Typos  │
     │            │                                          │
     │            │  No ceremony: edit → commit → push       │
     │            └──────────────────────────────────────────┘
     └──────────────────────────────────────────────────────────►
                                                         Scope
```

| Lane | Use When | Requirements |
|---|---|---|
| **Tiny** | Low-risk docs, config, harness clarifications | No design notes, minimal validation |
| **Normal** | Feature work with clear scope, < 2 risk flags | Story packet, validation matrix |
| **High-risk** | Auth, data models, external systems, public APIs, 4+ risk flags | Full story folder: overview + design + execplan + validation |

---

## 6. The Agent Operating Model

### CLAUDE.md — the contract

`CLAUDE.md` is not a configuration file. It is a **contract** — a formal agreement between you
and every agent that will ever work in this repository. It defines:

- What sources of truth exist and in what order of precedence
- How work gets classified and what lane it belongs to
- What "done" means and what must happen before a session ends
- What the agent may change unilaterally vs. what requires human confirmation

When you open a Claude Code session, the first thing the agent reads is `CLAUDE.md`. Everything
that follows — which product docs to consult, which story to work on, whether to create a
decision record — flows from the rules established in that contract.

```
  CLAUDE.md
  ─────────────────────────────────────────────────────
  "Here is the map of this repository.
   Here is how we work together.
   Here is what you are allowed to do unilaterally.
   Here is what you must ask me about.
   Here is what done means — including git push.
   Follow these rules on every session."
  ─────────────────────────────────────────────────────
```

**Keep CLAUDE.md short and stable.** It is always fully loaded into context. Long, unstable
CLAUDE.md files waste context and cause agents to miss rules buried at the bottom. The harness
docs hold the details — CLAUDE.md holds the pointers and the non-negotiable rules only.

---

### Task Loop

```
  ┌──────────────┐     session starts
  │  Read CLAUDE │◄────────────────────
  │  + context   │
  └──────┬───────┘
         ▼
  ┌──────────────┐
  │   CLASSIFY   │  feature intake → input type + risk flags
  └──────┬───────┘
         ▼
  ┌──────────────────────────────────────────────────┐
  │  Count flags                                     │
  │  0–1 → tiny/normal   2–3 → normal+   4+ → high  │
  │  Hard gate? ──────────────────────────► high     │
  └──────┬───────────────────┬────────────────┬──────┘
         ▼                   ▼                ▼
      TINY               NORMAL           HIGH-RISK
      direct edit        story packet     4-file folder
         │               human confirms   human gates ×4
         │                    │                │
         └────────────────────┼────────────────┘
                              ▼
                         IMPLEMENT
                         (DevKit skills + CodeGraph)
                              │
                              ▼
                     UPDATE HARNESS DOCS
                     (stories, TEST_MATRIX,
                      decisions, backlog)
                              │
                              ▼
                        git push ──► DONE
```

Every agent session follows this task loop:

```
1. CLASSIFY
   └── Read docs/FEATURE_INTAKE.md
   └── Identify: new spec? spec slice? change request? maintenance? harness improvement?
   └── Count risk flags → assign lane

2. IDENTIFY
   └── Which product docs are affected?
   └── Which story files are affected?

3. LOCATE
   └── Check docs/TEST_MATRIX.md for existing behavior and proof gaps

4. WORK (inside selected lane only)
   └── Tiny: direct edit, no ceremony
   └── Normal: create/update story packet, then implement
   └── High-risk: create story folder, get human confirmation on design, then implement

5. ASK BEFORE FINISHING
   └── Did product truth change? → update docs/product/
   └── Did validation expectations change? → update TEST_MATRIX
   └── Did architecture rules change? → update docs/ARCHITECTURE.md
   └── Did we find a repeated failure pattern? → add to HARNESS_BACKLOG
   └── Does the next agent need clearer instructions? → add to HARNESS_BACKLOG

6. UPDATE HARNESS FILES
   └── Story status and evidence
   └── TEST_MATRIX rows
   └── Any small clarifications tied to this task

7. DONE CHECK
   └── Change completed (or blocker documented)?
   └── All affected docs current?
   └── Validation commands run (if they exist)?
   └── Missing capabilities added to HARNESS_BACKLOG?
   └── Final response says what changed and what was NOT attempted?
```

### What Agents Can Change Directly

| Can change without asking | Must ask human first |
|---|---|
| Story status and evidence | Architecture direction |
| TEST_MATRIX rows | Removing validation requirements |
| Links between story packets and product docs | Source-of-truth hierarchy |
| Validation notes and reports | Risk classification rules |
| Small clarifications tied to the current task | Replacing the feature workflow |

---

## 7. Feature Intake & Work Lanes

```
  Prompt / Requirement
          │
          ▼
  ┌───────────────────────────────────────────────────────┐
  │  HARD GATE CHECK (auto high-risk if any match)        │
  │  □ auth/authorization    □ data loss risk             │
  │  □ audit/security log    □ external payment/identity  │
  │  □ removing validation                                │
  └───────────────┬──────────────────────┬────────────────┘
              no gates                one+ gate
                  │                       │
                  ▼                       ▼
         Count remaining flags      HIGH-RISK
         (0–10):                    immediately
                  │
      ┌───────────┼──────────┐
   0–1 flags   2–3 flags  4+ flags
      │             │          │
  tiny/normal   normal +   high-risk
                validation
      │             │          │
      └─────────────┼──────────┘
                    ▼
           Create story packet
           in the right lane
```

`docs/FEATURE_INTAKE.md` is the entry gate for every task. The 7-step intake process:

```
Step 1: Read the full prompt/spec/request carefully.

Step 2: Identify the input type:
  • New spec         — a fresh project specification
  • Spec slice       — a focused section of an existing spec
  • Change request   — modify/extend/remove existing behavior
  • New initiative   — capability that doesn't yet have a product contract
  • Maintenance      — bug fix, dependency update, config change
  • Harness improvement — better templates, docs, workflows

Step 3: Find affected product contracts in docs/product/

Step 4: Check docs/TEST_MATRIX.md for existing proof

Step 5: Apply the risk checklist (10 flags):
  □ Touches authentication (login, tokens, sessions)
  □ Touches authorization (permissions, roles, visibility)
  □ Changes data model (schema, migration, data format)
  □ Touches audit/security logging
  □ Integrates external systems (payment, email, OAuth)
  □ Changes public contracts (API shape, events, SDK)
  □ Affects multiple platforms (web + mobile + desktop)
  □ Changes existing behavior (breaking or behavioral change)
  □ Has weak proof coverage currently
  □ Spans multiple product domains

Step 6: Assign lane:
  0-1 flags → tiny or normal (based on scope)
  2-3 flags → normal + expanded validation
  4+ flags  → high-risk
  Any "hard gate" → always high-risk:
    • Auth or authorization changes
    • Data loss risk
    • Audit/security logging
    • External payment/identity provider
    • Removing existing validation

Step 7: Create appropriate story packet, then work.
```

---

## 8. Story Packets

```
Story status lifecycle:

  planned ──► in_progress ──► implemented
                                    │
                           behavior changes later?
                            ┌───────┴───────┐
                            ▼               ▼
                         changed         retired
                            │
                    update story packet
                    + TEST_MATRIX row
                    + product doc if needed
```

A story packet is a file (normal) or folder (high-risk) that captures everything about one piece of
work: what we're building, why, how it should be validated, and what happened.

### Normal Story (`docs/stories/epics/E01-name/S01-story-name.md`)

```markdown
## Status
planned | in_progress | implemented | changed | retired

## Lane
tiny | normal | high-risk

## Product Contract
Which docs/product/ file defines this behavior?

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

## Design Notes
### Commands (writes)
### Queries (reads)
### API
### Tables / Data Model
### Domain Rules
### UI Surfaces

## Validation Matrix
| Type        | What                | Status  | Evidence |
|-------------|---------------------|---------|----------|
| unit        |                     | planned |          |
| integration |                     | planned |          |
| e2e         |                     | planned |          |
| platform    |                     | planned |          |
| release     |                     | planned |          |

## Harness Delta
What harness docs were updated as part of this story?

## Evidence
Commands run, reports, screenshots, links.
```

### High-Risk Story (`docs/stories/epics/E01-name/S01-story-name/`)

Four files, each requiring human confirmation before proceeding to the next:

```
  overview.md
       │
       ◉ ── HUMAN GATE: "Is the scope right?"
       │         no ──► revise overview
       │ yes
       ▼
  design.md
       │
       ◉ ── HUMAN GATE: "Is the design safe?"
       │         no ──► revise design
       │ yes
       ▼
  execplan.md
       │
       ◉ ── HUMAN GATE: "Is the plan acceptable?"
       │         no ──► revise plan
       │ yes
       ▼
  validation.md
       │
       ◉ ── HUMAN GATE: "Is the proof sufficient?"
       │         no ──► revise validation plan
       │ yes
       ▼
  implement + run validation
```

| File | Contains | Human Confirms |
|---|---|---|
| `overview.md` | Current vs target behavior, affected users, non-goals | Scope is right |
| `design.md` | Domain model, application flow, API contract, data model, observability | Design is safe |
| `execplan.md` | Phases, stop conditions, risk classification | Plan is acceptable |
| `validation.md` | Test plan, fixtures, commands, acceptance evidence | Proof is sufficient |

---

## 9. Test Matrix & Validation Ladder

`docs/TEST_MATRIX.md` is the single source of truth for what behavior exists and what proves it.

**Status values:**
- `planned` — behavior defined, no proof yet
- `in_progress` — proof being written
- `implemented` — proof exists and passes
- `changed` — behavior has evolved, proof needs update
- `retired` — behavior no longer exists

**Five proof levels (the validation ladder):**

```
          Slowest, most complete
               ▲
        ───────┴───────
       │    release    │  full suite · clean env · pre-ship gate
        ───────────────
       │   platform    │  shell · deploy pipelines · mobile · desktop
        ───────────────
       │      e2e      │  browser flows (Playwright, Cypress)
        ───────────────
       │  integration  │  API · database · external providers
        ───────────────
       │     quick     │  typecheck + unit tests · <1 min · local
        ───────────────
               ▼
          Fastest, most frequent
          (run on every change)
```

```
validate:quick   — type-check + unit tests (local, fast, <1 min)
test:integration — backend + data + provider contracts
test:e2e         — user-visible browser flows
test:platform    — shell, deployment, mobile, desktop
test:release     — full suite before shipping
```

**Key rule:** Never create fake validation commands. Only add a command to `scripts/` when it works.

### Evidence Types by Proof Level

| Level | What qualifies as evidence |
|---|---|
| unit | Pure domain and application logic tests (no I/O) |
| integration | Backend API, database, external provider behavior |
| e2e | User-visible browser flows (Playwright, Cypress) |
| platform | Shell scripts, deployment pipelines, mobile/desktop behavior |
| release | Full suite passing on clean environment |

---

## 10. Decision Records

```
How decisions flow through the project lifetime:

  Day 1  ── "Use JWT or sessions?" ──────────► Decision 0001 written
                                                (context, choice, alternatives)
  Day 3  ── New agent starts session ─────────► reads Decision 0001
                                                stays consistent, no re-litigation
  Day 7  ── "Add OAuth?" ─────────────────────► Decision 0002 written
                                                references Decision 0001
  Day 14 ── Bug in auth ──────────────────────► agent reads 0001 + 0002
                                                root cause found in minutes
  Day 30 ── New teammate joins ───────────────► reads all decisions
                                                oriented without asking anyone
  Day 60 ── Architecture change proposed ─────► checked against decisions
                                                scope and tradeoffs already clear
```

`docs/decisions/` stores immutable records of important choices. Each record captures:

```
- Context: What situation forced a decision?
- Decision: What was chosen?
- Alternatives considered: What else was on the table?
- Consequences: What is now easier? What is now harder?
- Follow-up: What needs to happen as a result?
```

### Existing Decisions

**0001 — Harness-First Development** (Accepted)
> A large spec exists but no implementation. Rather than scaffold app code, we build the harness
> first. This ensures every future agent session has structure, source hierarchy, and validation
> expectations from the start.

**0002 — Post-Spec Product Lifecycle** (Superseded by 0003)
> Original assumption that a seed spec would be a permanent resident of the repo. Superseded when
> we realized specs rot and should be input material, not living docs.

**0003 — Generic Spec Intake Harness** (Accepted)
> Removed all project-specific content from this template. The harness is now completely generic.
> Product docs, stories, and decisions are derived from a spec _after_ it's provided — they don't
> pre-exist the spec.

---

## 11. Architecture Principles

`docs/ARCHITECTURE.md` provides stack-neutral guidance. Key principles:

### Default Layering (Clean Architecture)

```
  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
    UNTRUSTED WORLD (internet, user input, 3rd-party)
  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┬─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
                  parse & validate here, once
                             │
              ┌──────────────▼───────────────┐
              │           surfaces            │  UI, API gateway, CLI
              │  (assembles and serves)       │
              └──────────────┬───────────────┘
                             │ only typed, trusted data flows in
              ┌──────────────▼───────────────┐
              │           interface           │  controllers, resolvers
              │  (adapts infrastructure)      │
              └──────────────┬───────────────┘
                             │
              ┌──────────────▼───────────────┐
              │          application          │  use cases, commands, queries
              │  (orchestrates domain)        │
              └──────────────┬───────────────┘
                             │
              ┌──────────────▼───────────────┐
              │            domain             │  entities, rules, value objects
              │  (zero external imports)      │  ← inner-most, pure
              └───────────────────────────────┘
                             ▲
              ┌──────────────┴───────────────┐
              │         infrastructure        │  DB, email, S3, 3rd-party
              │  (implements domain ports)    │  ← pluggable adapters
              └───────────────────────────────┘

  Dependency rule: arrows point INWARD only.
  domain imports nothing. surfaces import everything below them.
```

```
domain          ← business rules, entities, value objects (no dependencies)
    ↑
application     ← use cases, commands, queries (depends on domain only)
    ↑
infrastructure  ← DB, external APIs, file I/O, queues (implements domain interfaces)
    ↑
interface       ← controllers, resolvers, CLI handlers (adapts infrastructure to app)
    ↑
surfaces        ← UI, API gateway, shell scripts (assembles and serves)
```

**The dependency rule:** Inner layers must NEVER depend on outer layers. Domain has zero imports.

### Other Key Rules

- **Parse at boundaries:** Unknown data (user input, external APIs) gets validated/parsed exactly
  once, at the entry point. Inner layers receive typed, trusted values.
- **Command/query boundary:** Writes return IDs or void. Reads return data. Never mix.
- **Observability contract:** Every meaningful operation emits a structured JSON log line with
  `timestamp`, `level`, `request_id`, `user_id`, `action`, `duration_ms`, `status_code`, `message`.

```
  Command / Query boundary:

  ┌──────────────────────────────────────────────────────────┐
  │  COMMAND (write)                QUERY (read)             │
  │  ─────────────────────          ──────────────────────   │
  │  RegisterUser(email, pwd)       GetUser(id) → UserDTO   │
  │  PlaceOrder(items, userId)      ListOrders(userId) → []  │
  │  UpdateAddress(id, addr)        SearchProducts(q) → []   │
  │                                                          │
  │  Returns: ID or void            Returns: data            │
  │  Never returns data             Never causes side effects │
  │                                                          │
  │  Rule: never mix. A function that both writes            │
  │        and returns data is a design smell.               │
  └──────────────────────────────────────────────────────────┘

  Parse at boundary — untrusted data is validated ONCE, at entry:

  external request
       │  (raw JSON, form data, query params)
       ▼
  ┌─────────────┐
  │  interface  │  ← parse here, reject bad input here
  └──────┬──────┘
         │  only typed, validated values flow past this point
         ▼
  ┌─────────────┐
  │ application │  ← trusts its inputs completely
  └──────┬──────┘
         ▼
  ┌─────────────┐
  │   domain    │  ← never sees raw input, never validates
  └─────────────┘
```

### Before Proposing Architecture Shape

Always answer these discovery questions first:

1. What are the product domains? What are the domain boundaries?
2. What are the trust boundaries? (public, authenticated, internal, admin)
3. What external systems exist? (auth provider, payment, email, CDN, etc.)
4. What are the latency requirements? (sync/async, batch, streaming)
5. What deployment targets exist? (web, mobile, desktop, API, background workers)
6. Does the spec imply a multi-tenant model?

---

## 12. DevKit Integration (.codex/)

The `.codex/` directory contains DevKit configuration that enables automation.

### config.toml

```toml
project_doc_max_bytes = 65536

[features]
codex_hooks = true

[mcp_servers]
# MCP servers available to agents in this project:
# - codegraph   (code intelligence — local)
# - exa         (web search — HTTP)
# - deepwiki    (documentation lookup — HTTP)
# - morph-mcp   (codebase search — npx)
```

### Hooks

```
  Session lifecycle — when each hook fires:

  ──────────────────────────────────────────────────────────────────
  │ SessionStart │──► devkit_session_start.mjs
  │              │    bootstrap: write env vars, devkit state
  ──────────────────────────────────────────────────────────────────
        │
        ▼  agent reads CLAUDE.md, begins work
        │
  ──────────────────────────────────────────────────────────────────
  │ PreToolUse   │──► devkit_pre_tool_use.mjs  (Bash only)
  │  (each call) │    shell guardrails: block dangerous commands
  │              │    fires before EVERY bash tool call
  ──────────────────────────────────────────────────────────────────
        │
        ▼  agent writes files, runs commands, calls APIs
        │
  ──────────────────────────────────────────────────────────────────
  │    Stop      │──► devkit_stop.mjs
  │              │    completion check: push done? docs updated?
  │              │    fires at end of EVERY agent turn
  ──────────────────────────────────────────────────────────────────
```

Three lifecycle hooks are configured:

| Hook | Trigger | Purpose |
|---|---|---|
| `devkit_session_start.mjs` | `SessionStart` | Bootstrap session state, write env vars |
| `devkit_pre_tool_use.mjs` | `PreToolUse (Bash)` | Shell guardrails — blocks dangerous commands |
| `devkit_stop.mjs` | `Stop` | End-of-turn check — verifies completion protocol |

### MCP Servers Available

| Server | Type | Use For |
|---|---|---|
| codegraph | stdio (local) | Code intelligence, call graph, impact analysis |
| exa | HTTP | Web search and page fetch |
| deepwiki | HTTP | Technical documentation lookup |
| morph-mcp | npx | Codebase search with embeddings |

---

## 13. CodeGraph Code Intelligence

```
  The mandatory workflow before touching any code:

  Want to change symbol X?
          │
          ▼
  codegraph_impact({symbol: "X"})
          │
    ┌─────┴──────┐
  LOW / MED    HIGH / CRITICAL
    │                │
    │          ⚠ WARN USER
    │          wait for confirmation
    │                │
    └────────────────┘
          │ approved
          ▼
      edit the code
          │
          ▼
  codegraph_status()
          │
    ┌─────┴──────────────────┐
  only expected symbols    unexpected symbols
  affected                 affected
    │                           │
    ▼                      STOP — investigate
  git commit                    │
                           create story packet
                           for the unexpected scope
```

CodeGraph indexes the codebase and provides graph-based code understanding tools. This project is
indexed by CodeGraph. Run `codegraph_status()` to check index health.

### Mandatory Rules

**Before editing any symbol:**
```
Run: codegraph_impact({symbol: "symbolName"})
Report the blast radius to the user.
If risk is HIGH or CRITICAL → warn user and wait for confirmation.
```

**Before committing:**
```
Review git diff to verify only expected files changed.
```

**Never:**
- Edit a function/class/method without running impact analysis first
- Rename symbols with find-and-replace (use `codegraph_callers` instead)
- Ignore HIGH or CRITICAL risk warnings

### Key Tools

| Tool | When to Use |
|---|---|
| `codegraph_context({task: "concept"})` | Explore an area or find code by concept |
| `codegraph_node({symbol: "symbolName"})` + `codegraph_callers`/`codegraph_callees` | Full context on one symbol |
| `codegraph_impact({symbol: "name"})` | Blast radius before changing anything |
| `codegraph_trace({from: "A", to: "B"})` | Trace call path between two symbols |
| `codegraph_callers({symbol: "name"})` | Find all callers before renaming |

### Resources

```
codegraph_status()    — Index health and file count
codegraph_files()     — Indexed file structure
codegraph_context()   — Explore any code area by task
```

---

## 14. Session Completion Protocol

```
  ┌─────────────────────────────────────────────────────┐
  │                   WORKING                           │
  └──────────────────────────┬──────────────────────────┘
                             │  task complete
                             ▼
  ┌─────────────────────────────────────────────────────┐
  │  1. File remaining issues                           │
  │     (anything not done this session → create issue) │
  └──────────────────────────┬──────────────────────────┘
                             ▼
  ┌─────────────────────────────────────────────────────┐
  │  2. Quality gates  (if code changed)                │
  │     tests · lint · build                            │
  └──────────────────────────┬──────────────────────────┘
                             ▼
  ┌─────────────────────────────────────────────────────┐
  │  3. Update story status + TEST_MATRIX               │
  │     mark implemented · add proof rows               │
  └──────────────────────────┬──────────────────────────┘
                             ▼
  ┌─────────────────────────────────────────────────────┐
  │  4. git pull --rebase && bd sync && git push        │◄─┐
  └──────────────────────────┬──────────────────────────┘  │
                             │                              │
                    push succeeded?                         │
                    ┌─────── ┴ ───────┐                     │
                   yes               no                     │
                    │           fix conflict ───────────────┘
                    ▼           and retry
  ┌─────────────────────────────────────────────────────┐
  │  5. git status → MUST show "up to date with origin" │
  └──────────────────────────┬──────────────────────────┘
                             ▼
  ┌─────────────────────────────────────────────────────┐
  │  6. Write handoff note for next session             │
  └──────────────────────────┬──────────────────────────┘
                             ▼
                        ✓  DONE
```

**Git is human-driven in this harness.** Agents are denied git history and remote operations (`commit`, `push`, `add`, `merge`, `rebase`, …); they save work to disk and hand off the changed files for the human to commit and push.

The mandatory workflow at the end of every session:

```bash
# 1. File issues for remaining work (if any)
#    Create issues for anything that needs follow-up

# 2. Run quality gates (if code changed)
#    Tests, linters, builds

# 3. Update issue/story status
#    Close finished work, update in-progress items

# 4. Sync and push (MANDATORY)
git pull --rebase
bd sync           # DevKit sync command
git push
git status        # MUST show "up to date with origin"

# 5. Clean up
#    Clear stashes, prune remote branches if needed

# 6. Verify
#    All changes committed AND pushed

# 7. Hand off
#    Provide context summary for next session
```

**Critical rules:**
- Never stop before pushing — that leaves work stranded locally
- Never say "ready to push when you are" — the agent must push
- If push fails, resolve and retry until it succeeds

---

## 15. How To Start With This Repo

This section is the practical playbook. Three situations are covered:

- **[Playbook 1]** Green field project — starting from absolute zero.
- **[Playbook 2]** New requirement arrives — the repeatable loop for every piece of new work.
- **[Playbook 3]** Joining an existing project — onboarding when the harness is already running.

---

---

### Playbook 1 — Green Field Project Initialization

A green field project is one where nothing exists yet: no codebase, no product docs, no team
conventions. The harness is the first thing you create. Everything else — code, tests, decisions —
grows from it.

```
  Green field timeline — from zero to first shipped story:

  Day 0  ── nothing exists
  │
  ├─ Phase 1 (Bootstrap, ~30 min)
  │        fork harness-config → install DevKit → verify setup
  │        commit: "chore: initial harness"
  │
  ├─ Phase 2 (Spec Intake, ~60 min)
  │        paste spec → agent runs intake → answer arch questions
  │        commit: "feat: spec intake and architecture"
  │
  ├─ Phase 3 (Decomposition, ~60 min)
  │        agent creates product docs → populates story backlog
  │        commit: "feat: product docs and story backlog"
  │
  ├─ Phase 4 (First Story, ~session)
  │        pick story → confirm packet → implement → validate
  │        commit: "feat(auth): user registration [S01]"
  │
  └─ ongoing: repeat Phase 4 for each story
               harness grows from friction
               TEST_MATRIX fills in
               decisions accumulate
```

**What your repo should look like at each milestone:**

```
After Phase 1 (Bootstrap):
  CLAUDE.md  AGENTS.md  README.md
  .claude/   .codex/    docs/ (harness templates only)
  → 1 commit: "Initial harness"

After Phase 2 (Spec Intake):
  docs/product/spec-intake.md   docs/ARCHITECTURE.md (updated)
  → 1 commit: "feat: spec intake and architecture questions"

After Phase 3 (Decomposition):
  docs/product/auth.md   docs/product/payments.md  ...
  docs/stories/backlog.md
  docs/decisions/0004-*.md  (for any open decisions resolved)
  → 1 commit: "feat: product docs and story backlog"

After Phase 4 (First Story):
  docs/stories/epics/E01-*/S01-*.md  (implemented + evidence)
  docs/TEST_MATRIX.md  (rows added)
  [application source code]
  → 1 commit per story
```

This git history is intentional. A reviewer should be able to read your commit log and understand
the project's evolution without reading a single line of code.

---

#### Phase 0: Prerequisites

Before touching any code or AI tool, confirm you have:

- [ ] Node.js 18+ installed (`node --version`)
- [ ] Access to `gitlab.enouvo.com` with SSH key set up
- [ ] Claude Code CLI installed (`claude --version`) or Codex available
- [ ] A GitLab project created for your new project
- [ ] A project specification ready (see spec preparation below)

---

**How to prepare a good spec before starting**

Do not start harness intake with a rough bullet list. The spec is the foundation everything else
derives from — a vague spec produces vague product docs and poorly scoped stories.

Recommended preparation flow:

```
Step 1: Describe your product idea to a general-purpose LLM (ChatGPT, Gemini, etc.)
        "I want to build [X] for [audience] because [reason]. Help me think through it."

Step 2: Explore feature areas and edge cases through conversation:
        "How should the auth system work?"
        "What happens if a user cancels mid-checkout?"
        "What are the main user roles and what can each do?"

Step 3: Ask about features you are unsure how to implement:
        "For notifications, should this be sync or async? What are the tradeoffs?"
        Continue until YOU understand the product, not just the LLM.

Step 4: Consolidate into a clean spec document before harness intake:
        - Product name and purpose
        - Target users and their roles
        - Core features and behaviors (written as expected behavior, not technical tasks)
        - Out of scope for v1
        - Known open questions

Step 5: Review and clean the spec once more. Remove vague phrases like
        "users can manage their settings" — replace with concrete behavior:
        "users can update their display name, email, and notification preferences."
```

> **Why clean the spec first?**
> The harness intake agent will decompose your spec into product docs, epics, and architecture
> questions. A vague spec produces vague output that you'll spend hours correcting. A clean spec
> produces a first intake that is 80–90% right — saving multiple correction sessions.

---

#### Phase 1: Bootstrap (15–30 minutes)

**Step 1.1 — Fork the harness**

```bash
git clone git@gitlab.enouvo.com:development-team/base-projects/ai-toolkits/harness-config.git my-project-name
cd my-project-name

# Point it at your new project remote
git remote set-url origin git@gitlab.enouvo.com:your-team/my-project-name.git

# Push the harness as your initial commit
git push -u origin init
```

> **Why fork instead of copy-paste?**
> Forking preserves the commit history of the harness itself. If the harness template improves,
> you can cherry-pick those improvements. More importantly, your first commit is the baseline
> harness, so reviewers can always see what changed vs what came from the template.

**Step 1.2 — Initialize DevKit for this machine**

Open Claude Code (or Codex) in the project directory and run:

```
Init this project with DevKit
```

That's it. The `using-devkit` skill handles the rest — it checks the onboarding state, applies any missing setup, and confirms the DevKit health scout is green.

**Step 1.3 — Verify the setup**

Open Claude Code in your project directory:
```bash
claude  # or codex
```

Then run this check prompt:

```
Read CLAUDE.md and tell me:
1. What is the source-of-truth hierarchy for this project?
2. What is my current task loop?
3. Are there any CodeGraph or DevKit tools available?
List any missing configuration you notice.
```

**Expected output:** The agent reads CLAUDE.md, recites the 9-item source hierarchy, the 7-step
task loop, and confirms CodeGraph and DevKit tools are available. If it says it can't find CLAUDE.md
or doesn't know the task loop, check that the file exists at repo root and re-run DevKit install.

---

#### Phase 2: Spec Intake (30–60 minutes)

This is the most important phase. It converts your spec from "human document" into "harness
structure" — product docs, story backlog, architecture questions, and open decisions.

**Step 2.1 — Paste your spec**

In the same Claude Code session, use this prompt (paste your actual spec after it):

```
I have a new project specification. Your job is to run a full spec intake using
docs/FEATURE_INTAKE.md and docs/templates/spec-intake.md.

Do NOT write any application code. Do NOT create domain folders or source files.
Your output should be:
1. A completed docs/product/spec-intake.md (fill the template)
2. A list of candidate product domains (what docs/product/ files we should create)
3. A list of candidate epics and their story count estimate
4. Architecture discovery questions I need to answer before proposing implementation shape
5. Open decisions that need a decision record
6. Risk flags you identified during intake

Here is the specification:
[PASTE YOUR SPEC HERE]
```

> **Why use a template instead of free-form analysis?**
> The spec-intake template forces the agent to produce structured output that every future agent
> can read. A free-form analysis gets lost in the next conversation. The template output becomes
> a permanent artifact in `docs/product/spec-intake.md`.

**Step 2.2 — Review and confirm the intake output**

Read what the agent produced. Check:
- Are the candidate domains correct? (auth, payments, notifications — or whatever your domains are)
- Does the epic list match your mental model of the work?
- Are the architecture questions answerable by you, or do you need to decide?
- Are there any risk flags that surprise you?

Tell the agent to revise anything wrong before moving on. This review is the one moment where you,
as the human, set the scope. The agent cannot know what you want to build — only you can confirm it.

**Step 2.3 — Answer architecture questions**

The agent will have listed questions like:
- "Is this multi-tenant?"
- "What is the auth provider? OAuth/magic link/password?"
- "Are notifications sync or async?"
- "What deployment target: web-only, mobile, desktop?"

Answer all of them in the same session:

```
Here are my answers to the architecture questions:
[answer each question]

Based on these answers, update docs/product/spec-intake.md and propose
the architecture shape for docs/ARCHITECTURE.md.
Do not implement yet — only update the harness docs.
```

---

#### Phase 3: Product Decomposition (30–60 minutes)

Now convert the spec intake into per-domain product docs and a story backlog.

**Step 3.1 — Create product docs**

```
Based on the spec intake, create one product doc per domain in docs/product/.
Use this format for each file:
- Domain name and summary
- Actors (who uses this domain?)
- Core behaviors (what the system does, written as expected behavior statements)
- Out of scope for v1
- Open questions

Create these files now. Do not write code or story packets yet.
```

**Expected output:** The agent creates files like `docs/product/auth.md`,
`docs/product/payments.md`, etc. Each file defines what the system does in that domain —
not how it does it. Review each file and correct anything that doesn't match your vision.

> **Why separate product docs from stories?**
> Product docs are the stable contract ("what the system does"). Stories are work units
> ("what we're building this sprint"). When behavior changes, you update the product doc.
> The story packet records what changed and why. Mixing them means you lose the distinction
> between "current truth" and "historical work."

**Step 3.2 — Populate the story backlog**

```
Based on the product docs, populate docs/stories/backlog.md with candidate epics.
For each epic:
- Give it an ID (E01, E02, ...)
- Name it after the domain or capability
- List 3–6 candidate story titles
- Flag any stories that look high-risk (use the risk checklist in docs/FEATURE_INTAKE.md)

Do not create story packets yet — just the backlog index.
```

**Expected output:** A filled `docs/stories/backlog.md` with 3–6 epics, each with candidate
stories and risk notes. This becomes your sprint planning document.

---

#### Phase 4: First Story (your first real work session)

Pick one story from the backlog. Start with something normal-lane (1–2 risk flags), not high-risk.
A good first story is usually something foundational but low-risk: project scaffolding, auth
read flow, basic data model definition.

**Step 4.1 — Create the story packet**

```
I want to work on [story name] from epic [E01].

Step 1: Run feature intake on this story using docs/FEATURE_INTAKE.md.
        Tell me the input type, risk flags, and lane assignment.

Step 2: Create the story packet at docs/stories/epics/E01-[name]/S01-[story-name].md
        using docs/templates/story.md.
        Fill in: product contract, acceptance criteria, design notes, validation matrix.

Step 3: Show me the completed story packet and wait for my confirmation
        before writing any implementation code.
```

> **Why confirm the story packet before implementation?**
> The story packet is the agreement between you and the agent. If the agent gets the acceptance
> criteria wrong and you don't notice until the code is written, you waste time. Confirming the
> packet first costs 2 minutes and prevents 2-hour rework.

**Step 4.2 — Confirm and implement**

Review the story packet. Once you're happy with it:

```
The story packet looks correct. Proceed with implementation.
Remember:
- Work only within the scope defined in the acceptance criteria
- Update docs/TEST_MATRIX.md as you add behavior
- Run validation commands if they exist
- At the end, tell me what changed and what was not attempted
```

**Step 4.3 — End the session properly**

At the end of every session, verify the agent completes the session completion protocol (section 14).
If it doesn't offer to push, ask explicitly:

```
Please complete the session completion protocol:
1. Update story status to implemented
2. Update TEST_MATRIX with any new rows
3. Note any harness gaps in HARNESS_BACKLOG
4. Run git pull --rebase && git push
5. Confirm git status shows up to date with origin
```

---

---

### Playbook 2 — New Requirement Arrives

This is the loop you run **every single time** a new requirement comes in, for the entire life of the project. It doesn't matter if the requirement is a 5-line bug fix or a 3-month feature — the same steps apply, just at different depths.

```
Requirement arrives
        │
        ▼
Step 1: Capture it clearly
        │
        ▼
Step 2: Classify it (feature intake → lane)
        │
        ├── Tiny ──────────────────────────────────────────► Step 7 (implement directly)
        │
        ├── Normal ─────────────────────────────────────────► Step 3 → 4 → 5 → 6 → 7 → 8
        │
        └── High-risk ──────────────────────────────────────► Step 3 → 4 → 5 (confirm) → 6 (confirm) → 7 → 8
                                                               ↑
                                               human confirms at each gate
```

---

#### Step 1 — Capture the requirement in plain language

Before opening Claude Code, write down what you actually want in 2–5 sentences.
Resist the urge to write it in technical terms. "We need a `POST /api/v2/users` endpoint with
JWT validation" is a solution. "Users need to be able to register with their email and get a
token back" is a requirement. Harness intake works better from requirements.

Good requirement format:
```
WHO: [who is asking for this or affected by it]
WHAT: [what should happen / what should change]
WHY: [the business or user reason]
CONSTRAINTS: [anything that limits how it can be done — deadlines, existing APIs, etc.]
CONTEXT: [what already exists that this touches or depends on]
```

---

#### Step 2 — Classify with feature intake

Open Claude Code and run:

```
New requirement:

WHO: [...]
WHAT: [...]
WHY: [...]
CONSTRAINTS: [...]
CONTEXT: [...]

Run feature intake using docs/FEATURE_INTAKE.md.
Tell me:
1. Input type (new feature / change request / bug fix / new initiative / harness improvement)
2. Which product domains in docs/product/ does this touch?
3. Risk flags from the checklist (list each flag that applies)
4. Lane assignment (tiny / normal / high-risk) and why
5. Does any existing product doc need to be updated before we write a story?
```

> **Why classify before anything else?**
> The lane determines how much ceremony is required. A bug fix that touches auth is high-risk
> even if the code change is 3 lines. Classifying first prevents under-engineering a risky change.

---

#### Step 3 — Check and update affected product contracts

If the requirement touches an existing domain (e.g., `docs/product/auth.md`), check whether the
current product doc still reflects reality:

```
Read docs/product/[domain].md.
Does the current product contract cover this requirement, or does the contract need updating?
If updating: show me the proposed diff to the product doc before making any changes.
Do not write code or a story packet yet.
```

If it's a brand new domain (no existing product doc), create one now:

```
This requirement introduces a new domain: [domain name].
Create docs/product/[domain].md covering:
- Domain summary
- Actors
- Core behaviors this requirement introduces
- Out of scope for now
- Open questions

Show me the draft before saving. Do not write code yet.
```

> **Why update the product contract before creating the story?**
> The story packet references the product contract. If the contract is wrong or missing, the
> story's acceptance criteria will be wrong too. Fix the contract first; the story flows from it.

---

#### Step 4 — Create the story packet

Normal lane:

```
Create a story packet for this requirement at
docs/stories/epics/[E0X-domain]/[S0X-story-name].md using docs/templates/story.md.

Fill in:
- Status: planned
- Lane: [from classification]
- Product Contract: [link to the product doc]
- Acceptance criteria: derive from the requirement and product contract
- Design notes: commands, queries, API, tables, domain rules (propose, don't finalise)
- Validation matrix: what proof is needed at each level?

Show me the completed story packet. Do not write any code yet.
```

High-risk lane — create the story folder instead:

```
This is high-risk. Create the story folder at
docs/stories/epics/[E0X-domain]/[S0X-story-name]/ using docs/templates/high-risk-story/.

Start with overview.md only. Fill in:
- Current behavior
- Target behavior
- Affected users and roles
- Non-goals (what we are explicitly NOT doing)
- Affected product docs

Show me overview.md and wait for my confirmation before proceeding to design.md.
```

---

#### Step 5 — Confirm the story packet (human checkpoint)

Read the story packet carefully. Ask yourself:

- Does the acceptance criteria match what I actually want?
- Is the scope tight enough? (agents expand scope if given the chance)
- For high-risk: is the blast radius smaller than I expected? Larger?
- Is the lane correct? (re-classify if something feels off)

Only say "proceed" after you are confident the packet is right. This is your primary control point.
After this, the agent implements — changing direction mid-implementation is expensive.

For high-risk stories, there are additional human gates at `design.md` and `execplan.md`.
Do not skip them.

---

#### Step 6 — Implement

```
The story packet looks correct. Proceed with implementation.

Constraints:
- Work only within the scope defined in the acceptance criteria
- Activate the DevKit skills relevant to this story before writing code
- Run codegraph_impact on any symbol you modify before modifying it
- Update docs/TEST_MATRIX.md as you add each behavior
- If you discover the scope is larger than the story packet defines, STOP and tell me
- At the end, tell me exactly what changed and what was not attempted
```

If you want DevKit multi-agent execution for complex stories:

```
The story packet is confirmed. Spawn a team to implement:
- fullstack-developer: implement domain + application layers per design notes
- tester: write validation per the story's validation matrix
- security-agent: verify against any security-related acceptance criteria

All agents use docs/stories/epics/[path]/[story] as their source of truth.
```

---

#### Step 7 — Tiny lane (skip ceremony)

For tiny tasks (docs, config, 2-line fixes): skip steps 3–6. Just:

```
[Describe the tiny task clearly]

This is tiny lane — no story packet needed.
Make the change, update TEST_MATRIX if behavior changed, commit with a descriptive message.
```

---

#### Step 8 — Close the loop

After implementation, run the close-out:

```
Please close out this requirement:
1. Mark the story status as implemented (or document the blocker if incomplete)
2. Update docs/TEST_MATRIX.md — add or update rows for any behavior that changed
3. Check: did any product contract change? If yes, update docs/product/[domain].md
4. Check: did we discover any architecture violations or harness gaps? Add to HARNESS_BACKLOG
5. Create a decision record in docs/decisions/ if any significant choice was made
6. Run: git pull --rebase && git push
7. Confirm git status shows up to date with origin
```

---

#### Full Flow Cheatsheet

```
┌─────────────────────────────────────────────────────────────────────┐
│  NEW REQUIREMENT                                                     │
│                                                                      │
│  1. Capture      Write WHO / WHAT / WHY / CONSTRAINTS / CONTEXT     │
│  2. Classify     Feature intake → lane + risk flags                  │
│  3. Contract     Check/update affected product doc                   │
│  4. Story        Create story packet (or high-risk folder)           │
│  5. Confirm      Human reads and approves the packet ← GATE         │
│  6. Implement    Agent codes with skills + CodeGraph impact           │
│  7. Close        Story status + TEST_MATRIX + git push               │
│                                                                      │
│  TINY LANE: skip steps 3–5, go straight to 6 then 7                 │
│  HIGH-RISK: additional human gates at design.md and execplan.md      │
└─────────────────────────────────────────────────────────────────────┘
```

**Common requirement types and where they enter the flow:**

| Requirement Type | Enters At | Watch Out For |
|---|---|---|
| Brand new feature, no existing doc | Step 3 (create product doc first) | Scope creep — nail the contract before the story |
| Change to existing feature | Step 3 (update product doc diff) | Breaking existing behavior — check TEST_MATRIX |
| Bug fix | Step 2 (classify — auth bugs are high-risk) | Fixes that silently change behavior elsewhere |
| Performance improvement | Step 2 (likely normal, unless public API) | Architecture violations in the "fast" solution |
| New integration (3rd-party API) | Step 2 (hard gate — always high-risk) | Coupling, error handling, fallback behavior |
| Remove a feature | Step 2 (hard gate — removing validation) | Dependent behaviors, active users |
| Harness improvement | Step 2 (classify as harness improvement) | Changing risk rules — needs human confirmation |

---

### Playbook 3 — Joining a Project That Already Has a Harness

If the project is already running, your onboarding is much faster.

**Step 1 — Clone the repo**

```bash
git clone git@gitlab.enouvo.com:your-team/project-name.git
cd project-name
```

**Step 1.5 — Initialize DevKit for this machine**

Open Claude Code (or Codex) in the project directory and run:

```
Init this project with DevKit
```

The `using-devkit` skill handles onboarding — it checks the state, applies any missing setup, and confirms the DevKit health scout is green.

**Step 2 — Orient yourself (read-only session)**

Start Claude Code and run this orientation prompt:

```
I am a new team member joining this project. Please orient me by reading
the source-of-truth hierarchy in order:
1. README.md — what is the current project status?
2. docs/HARNESS.md — how do we work?
3. docs/product/ — what are the product domains and what does each do?
4. docs/stories/backlog.md — what epics and stories exist?
5. docs/TEST_MATRIX.md — what behavior is already proven?
6. docs/decisions/ — what important decisions have been made and why?

After reading all of these, give me:
- A 3-sentence summary of what we're building
- The current work-in-progress (any in_progress stories)
- The next unstarted story I could pick up
- Any open decisions or backlog items I should be aware of
```

**Step 3 — Pick up the next story**

Once oriented, claim a story from the backlog and follow **Playbook 2** above (Steps 1 → 8).
Your "requirement" is the story already waiting in the backlog — start at Step 4 (create the
story packet) since classification was already done when the backlog was built.

---

### Daily Loop (Ongoing Sessions)

Every subsequent session — whether you're human or agent — follows this pattern:

```
SESSION START
│
├── Read CLAUDE.md (confirm source hierarchy is understood)
├── Check docs/stories/backlog.md (what's in_progress? what's next?)
├── Check docs/TEST_MATRIX.md (what's currently proven?)
│
├── WORK
│   ├── Run feature intake on the task
│   ├── Confirm story packet before implementing
│   ├── Implement within lane constraints
│   └── Update docs as behavior changes
│
└── SESSION END
    ├── Update story status
    ├── Update TEST_MATRIX
    ├── Add harness gaps to HARNESS_BACKLOG
    ├── git pull --rebase && git push
    └── Confirm "up to date with origin"
```

#### Prompts for Common Daily Tasks

**"What should I work on next?"**
```
Read docs/stories/backlog.md and docs/TEST_MATRIX.md.
Tell me the highest-priority unstarted story based on:
1. Unblocked dependencies
2. Lowest risk lane first (build foundation before features)
3. Existing proof gaps in TEST_MATRIX that need closing
Recommend one story and explain why.
```

**"Something broke, help me debug"**
```
[Describe the bug or paste the error]

Before touching any code:
1. Run codegraph_context to find relevant execution flows
2. Run codegraph_impact on any symbol you plan to change
3. Tell me the blast radius before proposing a fix
```

**"I want to add a new feature"**
```
I want to add [feature description].

Step 1: Run feature intake using docs/FEATURE_INTAKE.md.
        What input type is this? How many risk flags? What lane?

Step 2: Check if there is an existing product contract in docs/product/ that covers this.
        If not, propose a product doc update first.

Step 3: Create a story packet and show it to me before writing any code.
```

**"I need to change an existing behavior"**
```
I need to change [behavior description] because [reason].

Step 1: Find the product doc in docs/product/ that currently defines this behavior.
Step 2: Run feature intake — is this a change request? What risk flags does it carry?
Step 3: Show me which TEST_MATRIX rows will be affected.
Step 4: If high-risk, create a high-risk story folder and show me the overview.md first. Do not write code until I confirm the story packet.
```

**"Help me understand this codebase"**
```
I want to understand how [feature/concept] works.
Use codegraph_context to find relevant execution flows, then use codegraph_node on the key symbols to show me callers, callees, and which processes they participate in.
Do not edit any files — this is a read-only exploration session.
```

---

## 16. Cooperating DevKit With This Repo

This section answers the question: **"I have both DevKit and this harness — how do I use them together, and is it worth the complexity?"**

---

### How They Cooperate: The Full Picture

The key mental model is that the two systems occupy different layers of the same agent session:

```
  One agent session — two layers active simultaneously:

  ┌─────────────────────────────────────────────────────────────────┐
  │  HARNESS LAYER  (what to build)                                 │
  │                                                                 │
  │   CLAUDE.md ──► product docs ──► story packet ──► acceptance   │
  │      │                                                          │
  │   "build user registration per auth.md, story S01"             │
  └─────────────────────────────────┬───────────────────────────────┘
                                    │
                           agent holds both layers
                           simultaneously in context
                                    │
  ┌─────────────────────────────────▼───────────────────────────────┐
  │  DEVKIT LAYER  (how to build it)                                │
  │                                                                 │
  │   fastapi skill ──► backend-development skill ──► security-agent│
  │      │                                                          │
  │   "here is how to build a FastAPI endpoint correctly"          │
  └─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
                            implementation
                            (story-scoped, skill-informed)
```

```
┌────────────────────────────────────────────────────────────────────┐
│  WHAT TO BUILD (provided by harness-config)                        │
│                                                                     │
│  CLAUDE.md → source hierarchy → docs/product/ → story packet       │
│  (the agent's mandate: scope, acceptance criteria, risk level)      │
└───────────────────────────┬────────────────────────────────────────┘
                            │ agent session reads both layers
┌───────────────────────────▼────────────────────────────────────────┐
│  HOW TO BUILD (provided by ai-devkit)                              │
│                                                                     │
│  skills/ → domain expertise (FastAPI, React, Playwright, etc.)     │
│  agents/ → specialist delegation (tester, security-agent, etc.)    │
│  hooks/  → automation (session start, git safety, stop protocol)   │
│  commands/ → slash commands (/spec, /review, /cook, /test, etc.)   │
└────────────────────────────────────────────────────────────────────┘
```

They never conflict if you treat this boundary strictly:
- **Harness changes** (product docs, story status, TEST_MATRIX) → agent updates harness files directly
- **Implementation** → agent uses DevKit skills and agents to write the actual code
- **Safety enforcement** → DevKit hooks run automatically; harness rules reinforce them in CLAUDE.md

---

### Integration Point 1: CLAUDE.md Layering

DevKit installs its own `.claude/CLAUDE.md`. The harness has a root-level `CLAUDE.md`. Claude
Code reads the **root-level CLAUDE.md first**, which takes precedence.

The current harness `CLAUDE.md` already includes DevKit workflow instructions inside it — this is the correct pattern. Any rule that DevKit's `.claude/CLAUDE.md` defines, the root `CLAUDE.md` can override or extend.

**Practical rule:** Never edit `.claude/CLAUDE.md` directly. It's managed by DevKit and will be overwritten on the next `npx @enouvo/ai-devkit` update. Put project-specific overrides in the root `CLAUDE.md` only.

---

### Integration Point 2: Hook Layering

DevKit ships 15+ hooks in `.claude/hooks/`. The harness has `.codex/hooks/` with its own hooks
(session-start, pre-tool, stop). Both sets run in the same session.

**How they divide responsibility:**

| Hook Set | Enforces |
|---|---|
| DevKit `.claude/hooks/` | Git read-only, skill evaluation, prompt improvement, privacy blocking, post-edit simplify reminder |
| Harness `.codex/hooks/` | Session bootstrap, shell guardrails, session completion check (push required) |

They are **additive**, not competing — DevKit's hooks fire on their events, harness hooks fire on theirs. The only risk is if two hooks listen to the same event and produce contradictory behavior.
Current configuration avoids this: DevKit handles pre-work safety, harness handles end-of-session completion.

**What to watch for:** If a DevKit update adds a new `Stop` hook and the harness already has one, check for conflicts. The solution is always: put project-specific behavior in harness hooks, let
DevKit hooks remain generic.

---

### Integration Point 3: Skills + Story Packets

The most powerful integration. When an agent is implementing a story packet from the harness,
it should explicitly activate the DevKit skills relevant to that story.

**Pattern — activate skills from the story context:**

When a story packet says "Build a FastAPI endpoint for user registration", the agent should
automatically reach for:
- `fastapi` skill (endpoint structure, validation, error handling)
- `backend-development` skill (layering, dependency injection, domain rules)
- `security-audit` skill (auth, input validation, SQL injection checks)

You can make this explicit in your story implementation prompt:

```
Implement the story at docs/stories/epics/E01-auth/S01-registration.md.

Before writing code, identify which DevKit skills are relevant to this story and activate them. Then implement following the acceptance criteria exactly.
Do not expand scope beyond what the story packet defines.
```

The agent will scan the story packet, identify relevant skills, and implement with that expertise
loaded — without you needing to manually specify the skills.

---

### Integration Point 4: Agent Delegation for Complex Stories

For high-risk or multi-domain stories, you can use DevKit's multi-agent teams alongside the harness story packet as the shared brief.

**Pattern — use the story packet as the team brief:**

```
I have a high-risk story at docs/stories/epics/E02-payments/S01-checkout/overview.md.
The design has been approved (design.md is complete).

Spawn a team to implement this story:
- solution-architect: review the design.md and verify the implementation plan
- fullstack-developer: implement the domain and application layers
- tester: write and run the validation plan from validation.md
- security-agent: verify the implementation against the security requirements

All agents should treat the story folder as their source of truth.
Report back when implementation and validation are complete.
```

This uses DevKit's multi-agent orchestration (up to 3 concurrent agents per wave) with the harness story packet as the shared brief. Each agent knows exactly what to build and what proof is required.

---

### Integration Point 5: Updating DevKit Without Losing Harness

When a new DevKit version is released, you want to pull in updated skills and hooks without
overwriting harness files.

**Safe update procedure:**

```bash
# 1. Check what will change before updating
npx @enouvo/ai-devkit --backup   # creates .claude.backup/ before overwriting

# 2. Run the update
npx @enouvo/ai-devkit

# 3. Verify root CLAUDE.md was NOT overwritten (it shouldn't be, but confirm)
git diff CLAUDE.md   # should show no changes

# 4. Check for hook conflicts
git diff .claude/hooks/   # review any updated DevKit hooks
git diff .codex/hooks/    # harness hooks should be unchanged

# 5. Commit the DevKit update as a separate commit
git add .claude/ .codex/
git commit -m "chore: update ai-devkit to vX.Y.Z"
```

**Key safety:** DevKit writes to `.claude/` and `.codex/`. The harness lives in `docs/`,
root `CLAUDE.md`, `AGENTS.md`, `README.md`. These paths never overlap, so updates are safe
by default — but always verify with `git diff` before committing.

---

### Pros of Using Them Together

| Benefit | Why It Matters |
|---|---|
| **Separation of concerns** | DevKit evolves via npm releases. Harness evolves via commits. You update each independently without touching the other. |
| **Spec → code pipeline** | Harness handles the "what" chain (spec → product doc → story packet → acceptance criteria). DevKit handles the "how" chain (skills → agents → hooks). Together they form a complete spec-to-deployed-code pipeline. |
| **Domain expertise on demand** | Without skills, agents write generic code. With DevKit skills active on a story, the agent produces idiomatic, stack-specific code that matches the product contract from the harness. |
| **Safety is layered** | DevKit's git read-only hooks + the harness session completion protocol together mean code is never committed without proof, and never lost on a local machine. |
| **Context survives agent rotation** | Harness docs (product docs, stories, decisions) preserve what was built and why. DevKit's CASS memory and session history preserve what was tried and what failed. New agents orient in minutes instead of hours. |
| **CodeGraph + impact analysis** | Harness mandates impact analysis. DevKit ships CodeGraph MCP. The mandate and the tool come pre-wired; agents cannot skip impact checks without violating harness rules. |
| **Validation is first-class** | Harness's TEST_MATRIX defines expected proof. DevKit's `tester` agent and `playwright-*` skills know how to produce that proof for the right stack. |

---

### Cons and Tradeoffs

| Tradeoff | How To Manage It |
|---|---|
| **Two systems to learn** | New teammates must understand both repos. This document exists to reduce that cost. Expect 1–2 days of onboarding for engineers unfamiliar with harness engineering. |
| **Ceremony overhead for small tasks** | Creating a story packet for a 2-line config change feels bureaucratic. The "tiny" lane exists for this — skip the story packet, just make the change and note it in the commit. |
| **CLAUDE.md conflict risk** | If someone edits `.claude/CLAUDE.md` directly AND the root `CLAUDE.md` says contradictory things, agents get confused. Mitigation: never edit `.claude/CLAUDE.md`. Root wins, always. |
| **DevKit version drift** | If one teammate runs `npx @enouvo/ai-devkit` and another doesn't, they have different skills and hooks. This causes "works on my machine" problems with agent behavior. Mitigation: treat DevKit updates like dependency updates — one PR, everyone pulls. |
| **CodeGraph index staleness** | Harness mandates impact analysis, but CodeGraph requires a fresh index. If stale, run `codegraph sync` before refactoring. Check status with `codegraph_status()`. |
| **Hook debugging is opaque** | When something goes wrong in a hook, error messages can be cryptic. Mitigation: keep harness hooks simple; put complex logic in DevKit hooks where there's a test suite. |
| **Multi-agent coordination complexity** | Running 3 agents with a story packet as brief requires the packet to be very precise. A vague acceptance criterion becomes a coordination failure. Mitigation: always confirm the story packet before spawning agents. |

---

### When to Use Each Combination Mode

| Situation | What To Use |
|---|---|
| **Tiny task** (docs, config, typo fix) | Harness tiny lane + no DevKit skills needed. Just edit and commit. |
| **Normal story, single domain** | Harness story packet + relevant DevKit skills activated. Single agent session. |
| **Normal story, multi-domain** | Harness story packet + DevKit multi-agent team. Story packet is the brief. |
| **High-risk story** | Harness high-risk folder (all 4 files confirmed) + DevKit security-agent + solution-architect. Human confirms each phase before proceeding. |
| **Debugging a live issue** | No story packet needed. DevKit `debugger` agent + CodeGraph impact analysis. After fix: create a maintenance story to document what changed. |
| **Code review** | No harness changes. DevKit `/review` command or `code-reviewer` agent. Output informs whether a story packet needs updating. |
| **Spec intake for a new project** | Harness spec intake template + DevKit `brainstormer` and `planner` agents. They decompose the spec; you confirm. |

---

## 17. Glossary

| Term | Definition |
|---|---|
| **Agent** | An AI coding collaborator (Claude Code, Codex, etc.) operating within this harness. |
| **Harness** | The repository-level operating system: documents, templates, rules, and tooling that govern how agents and humans collaborate. |
| **Product Contract** | A document in `docs/product/` that defines expected product behavior for one domain. |
| **Story Packet** | A file or folder in `docs/stories/` that captures one piece of work: what, why, how, and proof. |
| **Feature Intake** | The classification step at the start of every task. Assigns the work to a lane. |
| **Lane** | Risk tier for a piece of work: tiny, normal, or high-risk. |
| **Harness Delta** | A change to harness infrastructure: docs, templates, test matrix, backlog, or decisions. |
| **Product Delta** | A change to the product: code, tests, APIs, data model, product docs. |
| **Test Matrix** | `docs/TEST_MATRIX.md` — maps each product behavior to its proof type and current status. |
| **Decision Record** | An immutable document in `docs/decisions/` capturing the reasoning behind an important choice. |
| **Validation Ladder** | Five levels of proof: validate:quick → test:integration → test:e2e → test:platform → test:release. |
| **DevKit** | The `@enouvo/ai-devkit` npm package that provides skills, agents, hooks, and commands to AI agent sessions. |
| **CodeGraph** | A code intelligence tool that indexes the codebase into a knowledge graph for impact analysis and safe refactoring. |
| **Blast Radius** | The set of symbols, processes, and modules affected by changing a given function, class, or method. |
| **Hard Gate** | A risk flag that automatically assigns work to the high-risk lane, regardless of other flags. |
| **Harness Backlog** | `docs/HARNESS_BACKLOG.md` — a running list of discovered gaps in the harness, awaiting human prioritization. |
| **Source Hierarchy** | The ordered list of documents an agent consults to resolve ambiguity. Earlier items win. |
| **Session Completion** | The mandatory end-of-session protocol: validate → update → push → verify → hand off. |

---

> **Questions?** Add items to `docs/HARNESS_BACKLOG.md`. The harness grows from friction.

---

## 18. docs/ Folder — Every File Explained

```
docs/
├── HARNESS.md              ← philosophy and scope
├── FEATURE_INTAKE.md       ← classification gate for all work
├── ARCHITECTURE.md         ← stack-neutral shape rules
├── TEST_MATRIX.md          ← behavior-to-proof control panel
├── HARNESS_BACKLOG.md      ← discovered gaps, awaiting action
├── GLOSSARY.md             ← shared vocabulary
├── README.md               ← documentation index
├── TEAM_ONBOARDING.md      ← this file
├── product/                ← per-domain product contracts
├── stories/                ← work packets and backlog
│   ├── backlog.md
│   └── epics/
├── decisions/              ← immutable decision records
│   ├── 0001-*.md
│   ├── 0002-*.md
│   └── 0003-*.md
└── templates/              ← copy-paste starting points
    ├── story.md
    ├── decision.md
    ├── spec-intake.md
    ├── validation-report.md
    └── high-risk-story/
        ├── overview.md
        ├── design.md
        ├── execplan.md
        └── validation.md
```

---

### Root-Level docs/ Files

---

#### `docs/HARNESS.md`

**Purpose:** The philosophical foundation. Explains what the harness is, what it includes in v0,
what it deliberately excludes, and how it grows over time.

**Read when:** Orienting to the project for the first time, or questioning whether something belongs
in the harness vs. the product.

**Key content:**
- The mental model: human intent → feature intake → story packet → agent work → product delta →
  validation proof → harness delta → next intent
- Harness v0 scope: what is included (agent entrypoint, templates, test matrix, backlog) and what
  is explicitly excluded (source scaffolding, CI, package scripts, locked stack)
- The spec lifecycle: specs are input material, not permanent living docs — decompose them into
  product docs and stories, then retire the spec as authoritative source
- The growth rule: "The harness grows from friction" — when agents are confused or repeat manual
  reasoning, they improve the harness or add to HARNESS_BACKLOG

**Updated when:** A structural change to how the harness operates is accepted. Rare — this is the
"constitution" of the repo.

**If you ignore it:** You'll add things to the harness that belong in the product (e.g. source
scaffolding) or skip things that belong in the harness (e.g. story templates), breaking the
separation that makes agents coherent across sessions.

---

#### `docs/FEATURE_INTAKE.md`

**Purpose:** The entry gate for every task. Defines how any prompt — spec, bug, feature request,
harness improvement — gets classified into a lane before work begins.

**Read when:** Starting any task. The agent reads this before writing a single line of code.

**Key content:**
```
6 input types:
  new spec          → product docs + candidate epics
  spec slice        → story packet
  change request    → story packet or direct patch
  new initiative    → initiative notes + story packets
  maintenance       → story packet, validation report, or decision
  harness improvement → direct update or HARNESS_BACKLOG

10 risk flags (each adds to flag count):
  auth · authorization · data model · audit/security ·
  external systems · public contracts · cross-platform ·
  existing behavior · weak proof · multi-domain

Lane assignment:
  0–1 flags  → tiny or normal
  2–3 flags  → normal + expanded validation
  4+ flags   → high-risk
  hard gate  → always high-risk regardless of flag count
```

**Updated when:** A new risk category is discovered during real work. Add the gap to
HARNESS_BACKLOG; the human decides whether to extend the checklist.

**If you ignore it:** Work begins without scope agreement. Agents default to "normal" for everything,
miss risky changes, or over-engineer tiny fixes.

---

#### `docs/ARCHITECTURE.md`

**Purpose:** Stack-neutral architecture rules that apply before any stack is chosen. Prevents
premature decisions from constraining the spec intake.

**Read when:** Before proposing implementation shape for any story, especially ones touching new
domains, new surfaces, or external integrations.

**Key content:**
- Discovery questions to answer before proposing structure (surfaces, runtime, domains, boundaries,
  latency, deployment, multi-tenancy)
- Default layering: domain ← application ← infrastructure ← interface ← surfaces
- Dependency rule table: which layers may import which
- Parse-first boundary rule: unknown data (HTTP, webhooks, env vars, tokens) parsed exactly once,
  at the boundary, before entering inner layers
- Command/query boundary: commands mutate + own audit side effects; queries read + format
- Observability contract: one canonical JSON log line per request

**Updated when:** Stack choices are made (record them in `docs/decisions/` when they constrain
future work) or architecture patterns are extended from real implementation.

**If you ignore it:** Agents propose arbitrary folder structures, mix concerns across layers,
validate raw strings deep inside domain logic, or build read+write methods that are impossible
to test cleanly.

---

#### `docs/TEST_MATRIX.md`

**Purpose:** The single source of truth for what product behavior exists and what evidence proves
each behavior. The "control panel" for validation coverage.

**Read when:** Starting any story (check existing coverage), finishing any story (add new rows),
or debugging a regression (find which row's proof is stale).

**Key content:**
```
Columns:
  Story | Contract | Unit | Integration | E2E | Platform | Status | Evidence

Status values:
  planned     — behavior defined, no proof yet
  in_progress — proof being written
  implemented — proof exists and passes
  changed     — behavior evolved, proof needs update
  retired     — behavior no longer part of the product

Evidence rules:
  unit        → pure domain/application logic (no I/O)
  integration → backend, database, external providers
  e2e         → user-visible browser flows
  platform    → shell, deploy, mobile, desktop
  release     → full suite on clean environment
```

**Updated when:**
- A story is implemented → add rows for each behavior it introduces
- A behavior changes → update status to `changed` and revise proof
- A behavior is removed → update status to `retired`
- A regression is found → check which row was marked `implemented` prematurely

**If you ignore it:** There is no shared map of what's proven. Future agents assume behavior exists
when it doesn't, or re-implement behavior that was already there. Regressions go undetected.

---

#### `docs/HARNESS_BACKLOG.md`

**Purpose:** A lightweight capture buffer for harness gaps discovered during real work. Agents
write here instead of immediately changing operating rules mid-task.

**Read when:** Starting a new session (scan for accepted items to act on) or when planning harness
improvements.

**Key content — the template for each item:**
```
Title:           short name
Discovered While: task or story that exposed the gap
Current Pain:    what was hard, repeated, ambiguous, or unsafe
Suggested Improvement: what should be added or changed
Risk:            tiny / normal / high-risk
Status:          proposed | accepted | implemented | rejected
```

**Updated when:**
- An agent is confused by missing rules → add a proposed item
- A repeated manual step is identified → add a proposed item
- A human accepts a proposal → mark `accepted`
- An item is acted on → mark `implemented` and link to the story packet

**If you ignore it:** Harness gaps accumulate silently. The same confusion gets re-experienced in
every session. The harness never improves.

---

#### `docs/README.md` (and all folder-level `README.md` files)

**Purpose:** Navigation pointers for agents moving through the docs system. These are not content
— they are maps.

Every subfolder in `docs/` has a `README.md` with the same job: tell the agent "what is here,
what each file is for, and where to go next." This is what makes progressive disclosure work in
practice. The agent reads the README first, then navigates to only the files it needs.

```
docs/README.md           → index of all docs/, what each file is for
docs/stories/README.md   → how to create story packets, naming conventions
docs/stories/epics/README.md → epic naming, how to find the right story
docs/decisions/README.md → how to read and write decision records
docs/product/README.md   → why this folder starts empty, how to create domain files
docs/templates/README.md → (implicit) what each template is used for
```

**Rule:** Every new subdirectory added to `docs/` must have a `README.md`. Without it, agents
cannot navigate to files inside it via progressive disclosure — they either load everything
(context bloat) or miss it entirely.

**Updated when:** A new folder is added, or navigation between existing folders becomes confusing
in practice (add that confusion to HARNESS_BACKLOG first, then fix the README that caused it).

---

#### `docs/GLOSSARY.md`

**Purpose:** Shared vocabulary. Prevents agents and humans from using the same word to mean
different things.

**Read when:** Encountering an unfamiliar term in harness docs or when writing a new doc and
unsure what to call something.

**Key terms defined:** Agent, Harness, Product Contract, Story Packet, Feature Intake, Harness
Delta, Product Delta.

**Updated when:** A new concept is introduced that doesn't map to existing terms — add it here
before using it in other docs.

**If you ignore it:** Subtle vocabulary mismatches cause agents to misinterpret docs. "Story"
might mean the Jira ticket to one agent and the story packet file to another.

---

### `docs/product/`

**Purpose:** Per-domain product contracts. Each file describes what the system does in one domain
— not how it does it. This is the "what the product is" layer.

**Structure:**
```
docs/product/
├── README.md         ← guidance: don't pre-create files, derive from spec
├── auth.md           ← (example) login, tokens, sessions behavior
├── payments.md       ← (example) checkout, refunds, subscription behavior
└── notifications.md  ← (example) email, push, in-app notification behavior
```

**Contents of each domain file:**
```
- Domain name and summary
- Actors (who uses this domain and in what role)
- Core behaviors (expected behavior statements, not code)
- Out of scope for this version
- Open questions
```

**Read when:** Starting a story that touches a domain (check the contract), finishing a story
that changed domain behavior (update the contract), or answering "what does the system actually
do?" across any session.

**Updated when:**
- Spec intake derives initial domain files
- A story changes existing behavior → update the relevant domain file
- A new domain is introduced → create a new file

**If you ignore it:** Agents have no stable reference for "what the product is supposed to do."
They re-derive behavior from story packets (historical artifacts) or from code (implementation
detail) — both are wrong sources of truth.

**Important:** `docs/product/` files in v0 are intentionally empty. Do **not** pre-create domain
files before a spec is provided. They are derived from spec intake, not invented upfront.

---

### `docs/stories/`

#### `docs/stories/backlog.md`

**Purpose:** The indexed list of candidate epics and their story candidates. Sprint planning lives
here.

**Key content:**
```
| Epic | Description         | Status   |
|------|---------------------|----------|
| E01  | Authentication      | unsliced |
| E02  | Payments            | 3 stories|
```

**Read when:** Deciding what to work on next. The backlog is the first place to look for
unstarted work.

**Updated when:** Spec intake produces candidate epics; a new initiative adds stories; a story
moves from backlog to an epic folder.

---

#### `docs/stories/epics/`

**Purpose:** One folder per epic, containing story packets for all work in that domain.

**Naming convention:**
```
epics/
├── E01-auth/
│   ├── S01-user-registration.md    ← normal story
│   ├── S02-login.md
│   └── S03-oauth/                  ← high-risk story folder
│       ├── overview.md
│       ├── design.md
│       ├── execplan.md
│       └── validation.md
└── E02-payments/
    └── S01-checkout.md
```

**Story naming:** `S[NN]-kebab-case-name.md` for normal, `S[NN]-kebab-case-name/` for high-risk.

**Read when:** Picking up a story (read the packet before starting), reviewing what was built
(check status + evidence), or debugging (what did we intend vs. what was implemented?).

**Updated when:** A story is started (status → `in_progress`), completed (status → `implemented`,
evidence added), or the behavior changes later (status → `changed`).

---

### `docs/decisions/`

**Purpose:** Immutable records of important choices. Captures the reasoning at the moment the
decision was made, so future agents don't re-litigate the same question.

**When to write a decision record:**
- A technology or architecture choice was made that constrains future work
- A behavior tradeoff was resolved (security vs. convenience, consistency vs. performance)
- A significant scope decision was made (what's in vs. out of a domain)
- A harness operating rule was established or changed

**When NOT to write one:**
- The choice is obvious and unconstrained
- The decision is internal to a single story and unlikely to affect anything else
- The "decision" is just documenting what the code does

**Existing decisions in this repo:**

| Record | Status | Summary |
|---|---|---|
| `0001-harness-first-development.md` | Accepted | Build the harness before any product code. Ensures all future sessions have structure from day one. |
| `0002-post-spec-product-lifecycle.md` | Superseded | Original assumption that a spec would be a permanent document. Superseded by 0003. |
| `0003-generic-spec-intake-harness.md` | Accepted | Made the harness completely project-agnostic. Removed all project-specific content. Specs are input material, not permanent residents. |

**Structure of each record:**
```
Status:               Proposed | Accepted | Superseded | Rejected
Context:              What forced this decision?
Decision:             What was chosen?
Alternatives:         What else was on the table?
Consequences:         What is now easier? What is now harder?
Follow-up:            What needs to happen next?
```

**Numbering:** Sequential, zero-padded, four digits. `0004-next-decision.md` follows `0003`.

**If you ignore it:** Every agent session re-litigates the same architecture questions. A new
agent proposes JWT when the team already chose sessions (and had a reason). The team wastes
session time re-arguing settled choices.

---

### `docs/templates/`

Templates are **copy-paste starting points**, not fill-in-the-blank forms. Each template encodes
the minimum structure an agent needs to do the work correctly.

---

#### `docs/templates/story.md` — Normal Story Template

**Use for:** Any work that is normal or tiny lane.

**Sections and why each exists:**

| Section | Purpose |
|---|---|
| `Status` | Tracks lifecycle: planned → in_progress → implemented → changed/retired |
| `Lane` | Locks the risk tier. Changing the lane mid-story requires re-classification. |
| `Product Contract` | Links to the `docs/product/` file this story makes true. Prevents scope drift. |
| `Relevant Product Docs` | Additional docs the agent must read before implementing. |
| `Acceptance Criteria` | The checkboxes that define "done." Agent must satisfy all of them. |
| `Design Notes` | Commands, queries, API, tables, domain rules, UI surfaces. Light design, not full spec. |
| `Validation` | What proof is expected at each layer. Filled in before implementation starts. |
| `Harness Delta` | What harness docs were updated as a side-effect of this story. |
| `Evidence` | Commands run, test output, screenshots, links — added after validation. |

---

#### `docs/templates/decision.md` — Decision Record Template

**Use for:** Any significant choice that constrains future work.

**Sections and why each exists:**

| Section | Purpose |
|---|---|
| `Status` | Proposed → Accepted or Rejected. Accepted = binding. Superseded = replaced by a newer decision. |
| `Context` | What forced the decision? Without this, the record is just a "we chose X" with no "why." |
| `Decision` | Exactly what was chosen, stated precisely. |
| `Alternatives Considered` | What was rejected and why. Prevents future agents from "discovering" an alternative that was already ruled out. |
| `Consequences` | Positive outcomes and tradeoffs — both matter. A decision with no tradeoffs wasn't a real decision. |
| `Follow-Up` | Actions that must happen as a result of this decision (create a story, update a doc, etc.). |

---

#### `docs/templates/spec-intake.md` — Spec Intake Template

**Use for:** Onboarding a new project specification. Run once per project (or once per major spec
revision).

**Sections and why each exists:**

| Section | Purpose |
|---|---|
| `Source` | Where the spec came from (user prompt, file, external link). Anchors the intake. |
| `Project Summary` | One paragraph: what, for whom, why. Becomes the README summary. |
| `Candidate Product Docs` | Table of `docs/product/` files to create, with purpose and source sections. |
| `Candidate Epics` | Named epics (E01, E02…) with descriptions. Do NOT create all story packets yet. |
| `Architecture Questions` | Stack, surfaces, storage, providers, deployment, security model — must be answered before proposing implementation shape. |
| `Validation Shape` | What proof will this project eventually need? Sets expectations early. |
| `Open Decisions` | Architecture and product questions that need a decision record. |
| `First Story Candidates` | 2–3 unblocked stories to start with. |
| `Harness Delta` | What harness changes were made as part of intake. |

---

#### `docs/templates/validation-report.md` — Validation Report Template

**Use for:** Producing formal proof of work after implementation. Attached to story packets as
evidence.

**Sections and why each exists:**

| Section | Purpose |
|---|---|
| `Scope` | Which story or change this report covers. |
| `Commands Run` | Exact commands with output. Reproducibility requires exactness. |
| `Results` | Pass/fail per check type. "not run" is honest; "passed" without a command is not. |
| `Evidence` | Paths to test output files, screenshots, logs. |
| `Gaps` | What was NOT proven and why. Acknowledging gaps is required; hiding them is not acceptable. |

**Key rule:** A validation report with "not run" entries is valid. A report with "passed" for checks
that were not actually run is a harness violation.

---

#### `docs/templates/high-risk-story/` — High-Risk Story Folder Template

Four files, used in sequence. Each requires human confirmation before the next begins.

**`overview.md`** — Scope alignment
```
Current behavior   — what exists today (even if "nothing")
Target behavior    — what will exist after this story
Affected users     — who is impacted, in what role
Affected product docs — which docs/product/ files change
Non-goals          — what we are explicitly NOT doing (prevents scope creep)
```
> Human confirms: "Is the scope right?" before design begins.

**`design.md`** — Technical design
```
Domain model       — entities, value objects, aggregates
Application flow   — use case sequence
Interface contract — API endpoints, request/response shape
Data model         — tables, migrations, field constraints
UI/platform impact — what surfaces change
Observability      — what logs/events are emitted
Alternatives       — what was considered and rejected
```
> Human confirms: "Is the design safe?" before planning begins.

**`execplan.md`** — Execution plan
```
Goal               — one sentence
Scope              — what's in, what's out
Risk classification — which hard gates apply, why high-risk
Work phases        — ordered steps, each independently committable
Stop conditions    — when to pause and ask the human
```
> Human confirms: "Is the plan acceptable?" before implementation begins.

**`validation.md`** — Proof strategy
```
Proof strategy     — which layers, why
Test plan matrix   — what is tested at each layer
Fixtures           — what test data / seed state is needed
Commands           — exact commands to run validation
Acceptance evidence — what "done" looks like with proof
```
> Human confirms: "Is the proof sufficient?" before marking implemented.

---

### How the docs/ folder evolves over time

```
  v0 (this repo, now):
  ┌──────────────────────────────────────────────────────────┐
  │  HARNESS.md  FEATURE_INTAKE.md  ARCHITECTURE.md  ✓      │
  │  TEST_MATRIX.md (placeholder row)                ✓      │
  │  templates/ (all 4 + high-risk folder)           ✓      │
  │  decisions/ (0001, 0002, 0003)                   ✓      │
  │  product/   ← EMPTY (waiting for spec)           ○      │
  │  stories/backlog.md ← EMPTY (waiting for spec)   ○      │
  └──────────────────────────────────────────────────────────┘

  After spec intake:
  ┌──────────────────────────────────────────────────────────┐
  │  product/spec-intake.md                          ✓      │
  │  product/auth.md  product/payments.md  ...       ✓      │
  │  stories/backlog.md  (epics + candidates)        ✓      │
  │  decisions/0004-stack-choice.md                  ✓      │
  └──────────────────────────────────────────────────────────┘

  After first sprint:
  ┌──────────────────────────────────────────────────────────┐
  │  stories/epics/E01-auth/S01-*.md (implemented)   ✓      │
  │  TEST_MATRIX.md (rows added, status: implemented) ✓      │
  │  HARNESS_BACKLOG.md (first friction captured)     ✓      │
  └──────────────────────────────────────────────────────────┘

  Ongoing (every story):
    - stories/epics/ grows with story packets
    - TEST_MATRIX.md fills in with proven behavior
    - decisions/ accumulates architectural choices
    - product/ stays current as behavior evolves
    - HARNESS_BACKLOG.md captures and resolves friction
```
