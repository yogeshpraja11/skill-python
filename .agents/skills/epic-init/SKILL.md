---
name: epic-init
description: Start a new epic — define its goals through a guided interview, then break it into simple one-line stories and write the epic README. Use when the user wants to create, draft, or kick off a new epic, milestone, or feature area.
---

# Epic Init

Help the user start a new epic. Work in two phases: first lock the epic's **Goals**, then break it
into **Stories**. Keep everything simple — this skill produces the epic skeleton, not the detailed
story content (that's `/story-authoring`).

## Step 1 — Resolve the scope

Read `harness.config.md`:

- **§2 Scopes** — which scope this epic belongs to, and its **story root**. If the repo has more
  than one scope and the user didn't name one, ask before going further.
- **§5** — the requirements root, for the scope brief the epic must trace back to.

Then read, in order:

1. The **scope brief / requirements** for this area — what's in and out of scope, the actors, the
   modules. Not field-level detail.
2. `<story root>/epics/README.md` — the existing epic list, milestone goals, dependency spine, and
   the guiding decisions the new epic must fit. Create it from the structure below if it doesn't
   exist yet.

## Step 2 — Define the Goals

Keep `Goals` simple: describe **what is expected to exist when the epic is complete** — the
outcome, not the implementation. A few bullets is enough.

## Step 3 — Break into Stories

Once Goals are agreed, split the epic into stories.

- Keep each story simple: **one line describing what it does**, nothing more. Detail belongs in the
  story doc later, not here.
- Note dependencies between stories only where they clearly exist.
- Present the story list for a quick sanity check before writing.

## Step 4 — Write the epic README

Write to `<story root>/epics/E<n>-<kebab-name>/README.md`:

```markdown
---
tier: living
owner: Product/Eng
update-when: E<n> scope, deliverables, or status change
status: not-started
---

# E<n> — <Epic Title>

## Goals

- <outcome bullet 1>
- <outcome bullet 2>

## Stories

Dependency graph:

> ```
> US-<n>.1 (short label)  →  US-<n>.2 (short label)   ∥  US-<n>.3 (short label)
> ```

| Story | Description | Depends on | Status |
| --- | --- | --- | --- |
| **US-<n>.1 — <Title>** | <one-line description> | — | Not started |
| **US-<n>.2 — <Title>** | <one-line description> | US-<n>.1 | Not started |
```

Then add a row for the new epic to the epics table in `<story root>/epics/README.md`.

## Rules

- **Interview first** — don't assume. At each step, confirm your understanding or get the missing
  information before proceeding.
- Ask one question at a time; max 3 options; flag the recommended one.
- Goals stay outcome-focused and simple.
- Stories stay one-line — defer detail to `/story-authoring`.
- Each story must be **independent**: completing it is a self-contained incremental change that
  stands on its own. Re-slice or merge stories that can't be.
- Epic numbering is immutable once written. Gaps are fine; never renumber.
