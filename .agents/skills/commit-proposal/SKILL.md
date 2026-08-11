---
name: commit-proposal
description: Propose a commit for the current staged changes, wait for the user's review and approval, then commit. Use when the user wants to commit work or asks for a commit message/proposal.
---

# Commit Proposal

Propose → user approves → commit. **Never commit without explicit approval in this session.**

Read `harness.config.md §4` first for the commit convention, the ticket-ID convention, and the
`Git is human-driven` setting. When it is `yes` (the default), the user's approval in Step 3 *is*
the human authorization the repo's git policy requires — nothing else grants it.

## Step 1 — Inspect staged changes only

**Only staged files matter.** Ignore unstaged and untracked files entirely.

```bash
git diff --cached --stat
git diff --cached
```

Read enough of the diff to describe **what** changed, not just which files changed.

If nothing is staged, say so and stop — do not stage files on the user's behalf to have something
to propose.

## Step 2 — Propose the commit

Present:

- **Title** — per the project's commit convention (default Conventional Commits:
  `<type>(<scope>): <subject>`). If `harness.config.md §4` defines a ticket-ID convention, derive
  the scope from the branch (e.g. branch `feat/4464-rate-limit-headers` → `feat(4464): …`). With no
  ticket convention, use the scope name from `§2`, or omit the scope. Short, and describes what the
  commit does.
- **Body** — a bullet list of the meaningful changes.
- **No story/epic IDs anywhere** — neither title nor body. Describe the work itself ("the domain
  model", not "US-1.2"; no "(E1)" epic indexes). A branch ticket ID in the title scope is the only
  ID allowed.
- **Files** — the staged file list, calling out anything that looks unrelated to the change.

**Changes that don't belong to this feature:** when some staged changes aren't part of what the
commit is about, do **not** silently fold them in. Ask which the user wants — and recommend **side
notes** as the default:

- **Side note** *(recommended)* — keep them in this commit, called out under a `Side notes:` section
  at the end of the body (e.g. `Side notes: add missing @scope/layout dependency`).
- **Split** — move the unrelated changes into a separate commit.

## Step 3 — Wait for approval, then commit

Wait for the user to approve or adjust the proposal. Do **not** run `git add` / `git commit` until
they explicitly say so.

On approval: stage exactly the agreed files, commit with the agreed message, and report the
resulting commit hash. **Do not push** — pushing is the human operator's call.
