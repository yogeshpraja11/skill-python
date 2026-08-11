---
name: story-impl
description: Implement a whole written story (US-x.y) — drive the coding, validation, and evidence loop until every acceptance criterion is met. Use when the user wants to start, implement, or continue work on a story, not when they ask for one part of it.
---

# Story Implementation

Drive one story through an implement → validate → fix loop (max 3 rounds) until it's done.

## Step 1 — Locate the story

Resolve the scope's **story root** and **quality gate** from `harness.config.md §2–3`.

Find the named story under `<story root>/epics/E<n>-*/US-<n>.<m>-*.md`. If none was named, list the
epics from that directory's `README.md` and ask which. Read it in full, plus the stories it depends
on. Then set its status to **In progress** (story file + epic README) before implementing.

## Step 2 — Implement

- If the story has a `## Tasks` section, it is the authoritative work list: do the tasks **strictly
  in order**, exactly as written. Flip one task `🔄` → `✅` at a time. No Tasks section → follow the
  ACs in order.
- If the story is ambiguous, a readiness gate fails, a dependency is unmet, or you hit a blocker —
  **stop and surface it**. Don't continue to validation on a guess.
- Respect the hard rules in `AGENTS.md §2`: never hand-edit generated code, never import upward
  across layers, never bypass the config layer.

## Step 3 — Validate

1. **Check every AC** against the code you actually wrote.
2. **Run the quality gate** from `harness.config.md §3`. If it doesn't exist, say so — do not
   substitute a command you invented, and do not claim a pass.
3. **Check for harness/rule violations** — layering direction, project coding standards, edits to
   generated paths.
4. **Browser-validate user-facing flows** when `harness.config.md §6` says so, using the project's
   E2E command from `harness.config.md §3`; capture evidence against the story's validation proof
   items. If no E2E command is configured, record that as a gap — do not claim browser proof.

## Step 4 — Fix

Resolve the findings, re-validate. **Max 3 rounds.** If findings remain after the third, stop and
report what's left rather than looping.

## Step 5 — Record and report

Record evidence in the story's `## Evidence` section (`### Checks run` + `### Tests written`) and
flip the validation proof icons. **Never leave evidence only in chat.** Update the matching
`docs/TEST_MATRIX.md` row.

Then report: all ACs met, the list of changed files, confirmation that `## Evidence` is filled, and
the `## Harness Delta` (or a note that it's empty).

**Ask the user to confirm Done** before flipping the story or epic README status — per `AGENTS.md
§4`, marking a story Done is the human's call, never yours.
