---
name: to-spec
description: Turn the current conversation into a spec and write it to the project's requirements root — no interview, just synthesis of what you've already discussed. Feeds /epic-init.
disable-model-invocation: true
---

This skill takes the current conversation context and codebase understanding and produces a spec (you may know this document as a PRD). Do NOT interview the user — just synthesize what you already know.

## Where the spec goes

**This repo is harness-driven: the spec is a doc, not a ticket.** Resolve the **requirements root**
from `harness.config.md §5` (default `docs/requirements/`) and write the spec there as
`<feature-slug>.md`. Create the directory if it doesn't exist.

This is the file `/epic-init` reads as the "scope brief" when it breaks the work into stories, so
the two must agree on location — that handoff is the whole point of writing it down.

> Don't publish this to `.scratch/`. The issue tracker (`docs/agents/issue-tracker.md`) is for
> triage and wayfinding tickets; product truth lives in `docs/`. Putting the spec in the tracker
> splits the record and `/epic-init` won't find it.

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the spec (`CONTEXT-MAP.md` → per-context `CONTEXT.md`), and respect any ADRs in `docs/decisions/` that touch the area.

2. Sketch out the seams at which you're going to test the feature. Existing seams should be preferred to new ones. Use the highest seam possible. If new seams are needed, propose them at the highest point you can. The fewer seams across the codebase, the better - the ideal number is one.

Check with the user that these seams match their expectations.

3. Write the spec using the template below to `<requirements root>/<feature-slug>.md`. Add the standard doc header — `> Tier: stable · Owner: <owner> · Update when: the feature's scope or contract changes` — so it carries a stability tier like every other doc.

4. Tell the user the path you wrote, and that `/epic-init` is the next step.

<spec-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts — not a working demo, just the important bits.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature.

</spec-template>