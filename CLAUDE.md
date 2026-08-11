@./AGENTS.md

## Project profile

Project-specific values (scopes, commands, paths, branch model) live in `harness.config.md`.
Read it before running a command or writing to a doc path.

**Default stack: Django (DRF) on the backend, React on the frontend.** The harness itself is
stack-agnostic — every skill resolves commands and paths from `harness.config.md` — but the guides,
examples, and the active coding-standards preset (`react-django`) are written for that pair. If this
repo is something else, say so and adjust `harness.config.md §8` rather than assuming the examples.

## Agent skills

Skills live in `.agents/skills/`. Invoke with `/<skill-name>`.

### Harness workflow

| Skill | Use for |
|---|---|
| `/harness-init` | Fill in `harness.config.md` for this project by interviewing + reading the repo |
| `/epic-init` | Define an epic's goals, then break it into one-line stories |
| `/story-authoring` | Write one story packet (interview → story file) |
| `/story-impl` | Implement a written story through implement → validate → fix |
| `/story-review` | Gate a story before it is marked Done |
| `/commit-proposal` | Propose a commit, wait for approval, then commit |
| `/worktree` | Create/list/remove isolated git worktrees with isolated env + ports |
| `/handoff` | Write the end-of-session handoff |

### Planning & discovery — two start flows

Every feature starts one of two ways. Pick by whether the route to the destination is already
visible.

| Start flow | Use when | Path |
|---|---|---|
| **`/grill-with-docs`** | The shape is graspable in one sitting — one grilling settles it | `/grill-with-docs` → `/to-spec` → `/epic-init` |
| **`/wayfinder`** | Too big for one session; needs grilling **several times** over many decisions | `/wayfinder` charts a map of decision tickets → resolve one per session → `/to-spec` → `/epic-init` |

Both converge on `/to-spec`, so the story spine downstream is identical.

| Supporting skill | Use for |
|---|---|
| `/to-spec` | Synthesise the conversation into a spec in the requirements root — feeds `/epic-init` |
| `/grilling` | Relentless interview on one decision. Driven by `/wayfinder`; also fine standalone |
| `/domain-modeling` | Sharpen terminology and record ADRs as decisions land |
| `/research` | Background agent investigates against primary sources, writes findings to a file |
| `/prototype` | Throwaway artifact to answer a design question |

### Frontend work

This harness ships **no design skill**. Frontend work is ordinary engineering work and rides the
same story spine as everything else:

- **UI is built inside `/story-impl`**, against the React conventions in
  `docs/guides/coding-standards.md` and the component layout in `docs/guides/folder-structure.md`.
- **`/prototype` owns "which direction?"** Use it to put a couple of structurally different variants
  in front of a human before committing to one; the winner gets built for real in the story.
- **`/design-an-interface`** is for module and API shapes, not visual design — it applies just as
  well to a DRF serializer boundary as to a React hook.
- Visual conventions that outlive a story (tokens, spacing scale, component API rules) belong in
  `docs/guides/coding-standards.md`, and a change that sets a precedent still wants an ADR.

### Engineering

`/tdd` · `/diagnose` · `/triage` · `/zoom-out` · `/improve-codebase-architecture`
· `/request-refactor-plan` · `/design-an-interface` · `/teach` · `/caveman`

### Skill support docs

- **Issue tracker** — issues & specs as local markdown under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.
- **Triage labels** — five canonical roles recorded as a `Status:` line per issue. See `docs/agents/triage-labels.md`.
- **Domain docs** — `CONTEXT-MAP.md` → per-context `CONTEXT.md`, plus ADRs. See `docs/agents/domain.md`.
