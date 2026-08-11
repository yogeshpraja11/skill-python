---
name: story-authoring
description: Write one story packet (US-x.y) — interview the user, then author the story per the project's story-authoring guide. Use when the user wants to write, draft, or author a story/user story, not when implementing one.
---

# Story Authoring

Author **one** story packet. Output: `US-<e>.<n>-<kebab-name>.md` in the epic folder, per
`docs/guides/story-authoring.md`. This skill covers *writing* the story; implementing it is
`/story-impl`. One story per run — re-slicing an epic belongs to `/epic-init`.

## Step 1 — Resolve the scope

From `harness.config.md`:

- **§2** — the scope and its **story root**. Ask if the repo has several scopes and none was named.
- **§5** — story-authoring rules, story template, high-risk template, requirements root.
- **§6** — contract-first toggle (sets the Tasks vocabulary) and browser-validation toggle.

Then check the lane with `docs/FEATURE_INTAKE.md`. **High-risk** work uses the folder template
(`docs/templates/high-risk-story/`), not the single-file one.

## Step 2 — Load context

Read, in order:

1. `docs/guides/story-authoring.md` — the authoritative section rules. If this skill and the guide
   ever disagree, **the guide wins**.
2. The story template — the skeleton to fill in.
3. The epic README — this story's one-line description, its dependencies, and the epic goals.
4. The requirements/scope brief the story traces to.
5. The epic's already-written stories, especially the ones this depends on — what shipped, what
   conventions they used, what constraints they left behind.

Then scout the affected code (routes, entities, endpoints, shared UI) so Context and Implementation
Notes are accurate rather than plausible.

## Step 3 — Interview before writing

Close every open product decision before writing — scope boundaries, UI surface, data sources,
validation depth, error behaviour, and anything else the story touches. Batch related questions;
flag a recommended option for each.

An unanswered product question written into a story as an assumption becomes a bug later. Ask.

## Step 4 — Write the story

Create `<story root>/epics/E<e>-…/US-<e>.<n>-<kebab-name>.md` from the template, filling each
section per the guide's section-rules table. Non-negotiables:

- **ACs are testable and implementation-free** — observable behaviour only.
- **Every AC maps to at least one Validation row.** No row → add one or drop the AC.
- **Tasks are in implement order**, one line each, no AC traces.
- Include negative and boundary cases, not just the happy path.

## Step 5 — Wire it up

- Ensure the epic README's story table lists this story with the right dependencies and status;
  fix the row if it is missing or stale.
- Add a `planned` row to `docs/TEST_MATRIX.md`.
- Present the story for review — do **not** start implementing (that's `/story-impl`).
