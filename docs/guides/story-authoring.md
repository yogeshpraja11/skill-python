# Story Authoring — Rules

> Tier: living · Owner: eng · Update when: story conventions (sections, AC format, evidence rules) change

The authoritative rule set for filling in a story packet. The skeleton is
`docs/templates/story.md`; high-risk work uses `docs/templates/high-risk-story/`. **These rules win
over any template comment**, and over the `/story-authoring` skill if they ever disagree.

---

## Global rules

- **Cross-references are file paths only** — `docs/stories/epics/E8-…/US-8.6-….md`. Never write a
  bare `E<n>` or `US-x.y` label inside a story file; those belong only in the epic README's
  dependency graph.
- **Every section has one job.** Don't repeat a point across sections.

| Section | Rule |
|---|---|
| **Status** | `planned → in_progress → implemented` (+ `changed` / `retired`). **Never** set `implemented` without human confirmation. |
| **Lane** | `tiny` / `normal` / `high-risk`, per `docs/FEATURE_INTAKE.md`. |
| **Goal** | Short bullets — outcomes only, no implementation. Each bullet ≤ 2 lines; elaboration goes in Context or ACs. |
| **Non-goals** | One bullet per exclusion. Omit the section when empty rather than writing "none of note". |
| **Context** | Synthesise, never copy verbatim: what exists today, what was decided, the key invariants. The minimum needed to read the story. Optional **Related docs** list at the end. |
| **Acceptance Criteria** | See below. |
| **Implementation Notes** | The **only** section where implementation may appear. Add a note only for a genuine constraint, a UI surface taken from a prototype, or something explicitly agreed — not routine steps. Intent-level (what and why). Write `none` explicitly when empty. |
| **Tasks** | Checklist in implement order. One line per step, independently verifiable, no AC traces, no index prefixes. Implementation only — validation lives in the Validation table. |
| **Validation** | The proof table (what layer proves what) plus `### Evidence`, filled during implementation. |
| **Harness Delta** | Guide/template/convention changes found while working. Recorded here first, executed on story completion — not mid-story. |

---

## Acceptance criteria — format

```markdown
**AC <n> — <short, specific title>**

- <testable requirement>
- <testable requirement>
```

- The title says *what is verified*; the bullets state the conditions. The AC passes only when every
  bullet holds.
- Grouping under `### <Group title>` is optional — use it only when the story has several distinct
  deliverables.
- Number ACs sequentially across the whole story, not per group.

## Acceptance criteria — writing rules

1. **Testable** — every bullet points to a command, a file, or an observable result. If you can't
   name the proof, rewrite the bullet.
2. **Intent, not implementation** — outcomes only. Mechanics (commands, file names, library
   specifics, field names, HTTP client details) go in Tasks or Implementation Notes.
3. **One concern per AC** — split independently-checkable things so partial progress is visible.
4. **Include negative and boundary cases**, not just the happy path.
5. **Map to Validation** — every AC needs at least one Validation row. No row fits → add one, or
   drop the AC.
6. **Mark gating ACs** — tag with *(design checkpoint — sign-off gate)* when sign-off blocks later ACs.
7. **Trace to the Goal** — every AC serves the story Goal. If you can't trace it, remove it.
8. **ACs are the commitment** — changing them after sign-off is a re-scope. Call it out in Status.

---

## Checklists — status icons

Every checklist (Tasks, validation proof cells, any `- [ ]` list) uses the same icons:

- `- [ ]` pending
- `- 🔄` in progress
- `- ✅` done
- `- ⏸️` paused/deferred *(with a reason)*

In Tasks, keep **one** item in progress at a time.

---

## Evidence rules

`### Evidence` sits inside Validation and is filled during and after implementation. Evidence is
what someone else can check without asking you.

**`#### Checks run`** — a `Suite | Command | Result` table. Always include typecheck, lint, unit
tests, and integration tests where they apply. A command with no recorded result is not evidence.

**`#### Tests written`** — a `Test | What covered` table. The app + test type is a bold label in the
`Test` column, not a sub-heading. `What covered` is a `<br>`-separated list of
`- ✅ <subject> <verb> <outcome>` items — e.g. `- ✅ booking rejected when the start date is in the past`.

**Never** put in `What covered`: implementation notes ("components created", "client regenerated"),
spec file paths, test counts, per-assertion text, or bare AC refs (`- ✅ AC 3`).

For UI work, evidence means screenshots or a recorded browser run, not a claim that it was checked.
