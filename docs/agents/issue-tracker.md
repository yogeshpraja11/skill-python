# Issue tracker: Local Markdown

Issues and wayfinding maps for this repo live as markdown files in `.scratch/`.

> **What does *not* live here:** product truth. Specs (`/to-spec`), requirements, stories, and ADRs
> are docs under `docs/` — see `harness.config.md §5`. The tracker is for triage and for wayfinding
> tickets: transient work-tracking, not the product record.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- Implementation issues are `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

---

## Wayfinding operations

How the `/wayfinder` skill's tracker concepts — map, child tickets, labels, blocking, frontier,
claiming, resolution — are expressed in local markdown. This tracker has no native issues or
dependency links, so they are conventions on files.

### Layout

```text
.scratch/<effort-slug>/
├── MAP.md              ← the map  (Labels: wayfinder:map)
└── tickets/
    ├── 01-<slug>.md    ← child tickets of the map
    ├── 02-<slug>.md
    └── 03-<slug>.md
```

The effort slug names the destination, not the feature — `checkout-rewrite-route`, not `checkout`.

### Ticket header

Every ticket opens with this block, before the `## Question` heading. It is the whole state machine:

```markdown
# Decide the retry envelope

Status: open
Type: grilling
Blocked-by: 01, 03
Assignee: —

## Question

<the decision or investigation this ticket resolves>
```

| Field | Values | Means |
|---|---|---|
| `Status:` | `open` · `closed` | Closed = resolved, or ruled out of scope |
| `Type:` | `research` · `prototype` · `grilling` · `task` | The `wayfinder:<type>` label |
| `Blocked-by:` | comma-separated ticket numbers, or `—` | This ticket's dependencies |
| `Assignee:` | a name, or `—` | `—` means **unclaimed**. Setting it *is* the claim |

### Identity and naming

The ticket's number (`01`) is its id; its `#` heading is its **name**. Per the skill, always refer
to tickets by name in anything the human reads — the number rides inside the link, never stands in
for it: `[Decide the retry envelope](.scratch/checkout-rewrite/tickets/03-retry-envelope.md)`.

### The frontier

**Unblocked** = every ticket in `Blocked-by:` is `closed`. The **frontier** = tickets that are
`open` **and** unblocked **and** unclaimed (`Assignee: —`).

Compute it — pass the effort directory as the argument:

```bash
python3 .agents/skills/wayfinder/scripts/frontier.py .scratch/<effort-slug>
```

### Operations

| Skill says | Do this |
|---|---|
| Create the map | Write `.scratch/<effort-slug>/MAP.md` with `Labels: wayfinder:map` on line 1, then the skill's map body |
| Create a child ticket | Add `tickets/<NN>-<slug>.md` with the header block above; `NN` = next free number |
| Wire blocking | Second pass after creation — fill each ticket's `Blocked-by:` with the numbers it waits on |
| Query the frontier | Run the script above |
| Claim a ticket | Set `Assignee:` to the dev driving the map — **before** any work |
| Resolve a ticket | Append `## Resolution` with the answer, set `Status: closed`, then append a one-line gist + link to the map's `## Decisions so far` |
| Rule out of scope | Set `Status: closed` and add one line to the map's `## Out of scope` with the reason + link. Do **not** add it to Decisions so far |
| Link an asset | Reference the file path from the ticket; never paste the artifact into the ticket body |

### Known limits of this tracker

- **No native dependency rendering.** Blocking is a text field, so the frontier is only visible by
  running the script — the skill's "the human sees what's takeable in the tracker UI" doesn't apply.
- **No concurrency safety.** Two sessions can claim the same ticket by both writing `Assignee:`.
  Re-read the ticket immediately before claiming.

If either limit starts to bite, that's the signal to move this repo's tracker to GitHub Issues —
swap this file for `issue-tracker-github.md` from the `setup-matt-pocock-skills` skill and rewrite
this section against native sub-issues and blocking.
