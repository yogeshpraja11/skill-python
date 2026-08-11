---
name: story-review
description: Review a story (US-x.y) before it is marked Done — check its validation and evidence, reconcile the shipped code against the requirements, and verify the story reads clean and concise. Use when the user wants to check, review, or verify whether a story is ready to be marked Done, not when authoring or implementing one.
---

# Story Review

Gate a story before it is marked **Done** with three checks. This skill only reviews and asks — it
never flips the status itself (that is the user's call, per `AGENTS.md §4`).

## Step 1 — Locate the story

Resolve the scope's **story root** from `harness.config.md §2`.

If the user named a story (e.g. `US-1.1`), find it under `<story root>/epics/E<n>-*/US-<n>.<m>-*.md`.
If not, list the epics from `<story root>/epics/README.md` and ask which to review. Read the story
file in full before checking anything.

## Step 2 — Check it is ready to mark Done

Verify from the story file:

- **Validation** — every proof item is `✅` (or `⏸️` with a reason the user accepts); no pending
  `- [ ]` or `- 🔄` items remain; every AC is covered by at least one row.
- **Evidence** — real commands, outputs, and links (screenshots for UI), not placeholders. A command
  named without its result is not evidence.

If either is incomplete, report what's missing and **stop** — the story is not ready.

## Step 3 — Reconcile code against requirements

Read the actual code changes for the story and compare them to the ACs. Look for behaviour that was
**implemented but is not stated in any requirement** (an AC, a Non-goal, or an Implementation Note).

List anything you find and **ask whether to sync it into the story** — adding or adjusting ACs and
Implementation Notes so the requirements match what shipped, for later lookup. Make the edits only
if the user says yes.

## Step 4 — Review story content for conciseness

Read every section against the rule:

> **Every section: clean, concise, enough but not verbose.** Each section has one job — Goal &
> Non-goals (what the story is for at a glance), ACs (requirements, not how to build), Context
> (background needed to read it), Implementation Notes (only what an implementer would otherwise
> get wrong).

If a section is verbose, repeats another section, or drifts into how-to-build where it shouldn't,
point out exactly where and **ask the user to simplify it before marking Done**. Do not rewrite the
story unsolicited.

## Step 5 — Report

Give the verdict:

- **Ready** — all three checks pass, and any agreed sync/simplify is applied. Ask the user to
  confirm before flipping the story (and its epic README row) to Done — never flip it yourself.
  Once confirmed, check that `docs/TEST_MATRIX.md` reflects the final state, then suggest
  committing next (`/commit-proposal`).
- **Not ready** — list exactly what blocks it: incomplete validation or evidence, unsynced
  behaviour the user wants captured, or sections needing simplification. Do not mark Done.
