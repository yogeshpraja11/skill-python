# Using This Harness — In-Depth Guide

> Tier: living · Owner: eng · Update when: setup steps, the skill roster, or the build flow change

Everything you need to drive this harness day to day: how to set it up on a new project, which
files you edit, which skills **you** invoke versus which ones the **agent** reaches for on its own,
and the exact flow for building a feature end to end.

**Related reading**

| You want | Read |
|---|---|
| The 60-second pitch and what's in the box | [`README.md`](./README.md) |
| Why the harness exists, conceptually | [`TEAM_ONBOARDING.md`](./TEAM_ONBOARDING.md) |
| The rules agents follow | [`AGENTS.md`](./AGENTS.md) |
| Your project's actual values | [`harness.config.md`](./harness.config.md) |

---

## 0. The mental model

Three layers. Understand these and everything else follows.

```text
┌─────────────────────────────────────────────────────────────┐
│  SKILLS          .agents/skills/                            │
│  Repeatable workflows: /story-impl, /tdd, /diagnose…        │
│  They know HOW to work, but nothing about YOUR project.     │
└─────────────────────────────────────────────────────────────┘
                            │ reads
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  CONFIG          harness.config.md                          │
│  Your scopes, commands, paths, branch model.                │
│  THE ONE FILE YOU FILL IN.                                  │
└─────────────────────────────────────────────────────────────┘
                            │ points at
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  DOCS            docs/                                      │
│  Product contracts, stories, ADRs, test matrix.             │
│  The living record of what the system does and why.         │
└─────────────────────────────────────────────────────────────┘
```

The payoff: a skill says *"resolve the quality gate from `harness.config.md §3` and run it"* rather
than *"run `uv run pytest api`"*. The docs default to **Django + React**; the skills themselves
assume nothing.

> **The app is what users touch. The harness is what agents touch.**

---

# Part 1 — Setup

## 1.1 Pick your adoption path

### Path A — Start a new project from this repo

```bash
git clone <this-repo> my-new-project
cd my-new-project
rm -rf .git examples/      # examples/ is a frozen sample — read it first if you like
git init
```

Then go to [§1.3](#13-run-harness-init).

### Path B — Drop the harness into an existing repo

Copy these into your project root:

```bash
# from this repo's root, into your project
cp -R AGENTS.md CLAUDE.md harness.config.md CONTEXT-MAP.md \
      SCOPE.AGENTS.template.md SPEC.TEMPLATE.md \
      docs .agents .claude \
      /path/to/your-project/
```

| Copy | Skip |
|---|---|
| `AGENTS.md`, `CLAUDE.md`, `harness.config.md` | `examples/` — a frozen sample, not your config |
| `docs/`, `.agents/`, `.claude/` | `README.md` — you have your own |
| `CONTEXT-MAP.md`, `SPEC.TEMPLATE.md`, `SCOPE.AGENTS.template.md` | `TEAM_ONBOARDING.md` — optional, conceptual background |
| `.gitignore` — merge into yours | `CONTRIBUTING.md` — only if you don't have one |

**If you already have a `CLAUDE.md` or `AGENTS.md`**, don't overwrite it. Merge: put your existing
project rules into `AGENTS.md §2.2`, and add the `## Agent skills` block from this repo's
`CLAUDE.md` to yours.

## 1.2 Make the skills discoverable

Claude Code discovers skills in **`.claude/skills/`**. This repo keeps them in `.agents/skills/`
(tool-agnostic, so Codex/Cursor can use them too) and bridges the two with a **symlink** — already
set up here, and confirmed working:

```bash
ln -s ../.agents/skills .claude/skills
```

**This is not a second copy.** There is exactly one set of files:

```bash
du -sh .agents/skills .claude/skills
# 328K  .agents/skills
#   0B  .claude/skills      ← the link itself, no content

stat -f "%i %N" .agents/skills/story-impl/SKILL.md .claude/skills/story-impl/SKILL.md
# 4303829 ...   same inode = literally the same file
```

Edit a skill through either path and both reflect it, because there is only one file to edit. Git
stores the symlink as a tiny link entry (mode `120000`), not duplicated content.

**Verify after copying into your project:**

```bash
ls .claude/skills/*/SKILL.md | wc -l    # expect 26
```

Then start a session and type `/` — you should see `/story-impl`, `/tdd`, `/diagnose`.

> **Expect 22 in that list, not 27.** Five skills — `to-spec`, `wayfinder`, `setup-matt-pocock-skills`,
> `teach`, `zoom-out` — carry `disable-model-invocation: true`, so they're hidden from the model's
> roster on purpose. You can still invoke them by typing `/to-spec` etc. See
> [§2.2](#22-full-skill-roster).
>
> Check the count yourself any time:
> ```bash
> grep -l "disable-model-invocation: true" .agents/skills/*/SKILL.md | wc -l
> ```

> Skills are read at session start. After adding or renaming one, **restart the session** before
> expecting `/newskill` to resolve.

### If you'd rather not use a symlink

Two alternatives, both fine:

| Option | Do this | Trade-off |
|---|---|---|
| **Claude Code only** | Put the skills directly in `.claude/skills/` and delete `.agents/` | Simplest — one location, no bridge. Loses the tool-agnostic path if you later add Codex/Cursor |
| **Windows without symlink support** | `rm .claude/skills && cp -R .agents/skills .claude/skills` | Real duplication — you must remember to sync edits both ways |

Windows checkouts need `git config core.symlinks true` (and Developer Mode or an elevated shell) for
the symlink to survive a clone. If it doesn't, git leaves a plain text file where the link should
be and skill discovery silently finds nothing — use the copy fallback there.

## 1.3 Run `/harness-init`

This is the one setup command. In a session at your project root:

```text
/harness-init
```

The agent will:

1. **Inspect first** — lockfile (`uv.lock`, `pnpm-lock.yaml`) → package manager, `manage.py` +
   `package.json` → scopes, `pyproject.toml` / `package.json` scripts / `Makefile` → commands,
   `git symbolic-ref` → base branch, compose file → local services.
2. **Interview only the gaps** — one question at a time, max 3 options, recommended one flagged.
   The highest-value question it asks: *"what does a new engineer get wrong here in week one?"* —
   your answer becomes `AGENTS.md §2.2`.
3. **Verify commands exist** before writing them (script defined in the manifest, or binary
   resolves). It will not run destructive ones to check.
4. **Write** `harness.config.md`, `AGENTS.md §2.2`, `docs/guides/commands.md`,
   `docs/guides/folder-structure.md`, and pick a coding-standards preset.

**It leaves `—` where it genuinely doesn't know.** That's correct behaviour — a wrong command in the
config is worse than a blank one, because a blank makes the agent ask while a wrong one makes it
lie about a passing gate.

### Doing it by hand instead

Open [`harness.config.md`](./harness.config.md) and replace the `—` values. Partial is fine. The
minimum to be productive:

| Section | Fill in | Why it matters |
|---|---|---|
| §1 Project | name, repo shape | naming, routing |
| §2 Scopes | one row per app/product: code paths, **story root**, dev command, **quality gate** | `/story-*`, `/epic-init`, `/worktree` are all parameterised by scope |
| §3 Commands | at minimum the **quality gate** | this is what `/story-impl` runs before claiming done |
| §4 Branch model | base branch | `/worktree` and `/commit-proposal` |
| §6 Toggles | story-first, generated-code paths | how much process; what's read-only |

## 1.4 Files you edit when setting up a new project

The table you'll want pinned. **"Who"** = who normally makes the edit.

| File | What you change | Who | When |
|---|---|---|---|
| **`harness.config.md`** | **Everything.** Scopes, commands, paths, branch model | `/harness-init`, then you | **Setup — always** |
| `AGENTS.md` §2.2 | Your project-specific hard rules | `/harness-init`, then you | **Setup — always** |
| `docs/guides/commands.md` | Real commands, expanded from the config | `/harness-init` | Setup |
| `docs/guides/folder-structure.md` | Your real tree + layering direction | `/harness-init`, then you | Setup |
| `docs/guides/coding-standards.md` | Point at a preset, or write your rules | you | Setup |
| `docs/guides/tech-stack.md` | Allowed libraries, how to add a dependency | you | Setup |
| `CONTEXT-MAP.md` | Your domain contexts + canonical names | you / `/grill-with-docs` | First domain work |
| `README.md` | Your project's overview (replace the harness's) | you | Setup |
| `CONTRIBUTING.md` | Branch → environment map, release flow | you | Setup, if you use it |
| `docs/product/` | One contract file per domain | agent, from a spec | First feature |
| `docs/stories/` | Epics and story packets | `/epic-init`, `/story-authoring` | Per feature |
| `docs/decisions/` | ADRs | agent, on decisions | As they happen |
| `docs/TEST_MATRIX.md` | Behaviour → proof rows | `/story-impl` | Per story |
| `<SCOPE>.AGENTS.md` | Per-app rules, from `SCOPE.AGENTS.template.md` | you | Monorepo only |
| `.claude/settings.json` | Hooks you want on | you | Setup, optional |
| `.gitignore` | Merge with yours | you | Setup |

**Don't hand-edit:**

| File | Why |
|---|---|
| `examples/**` | Frozen sample. Read it, copy patterns out, delete it. |
| `.agents/skills/**` | Vendored workflows. Change `harness.config.md` instead — that's the whole point. Editing a skill means every project drifts. |
| `docs/decisions/*` (accepted ones) | ADRs are **append-only**. Reversing a decision = a new ADR that supersedes the old one. |
| Anything in `harness.config.md §6` "Generated code" | Regenerate from source. |

## 1.5 Optional wiring

### The quality-gate hook (recommended once you have tests)

Makes Claude re-run your gate when it finishes a turn and keep working if it fails.

```bash
# add to .claude/settings.json → hooks.Stop
{ "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/quality-gate.sh" }
```

It reads the gate command from `harness.config.md §3`. Needs `jq`. See
[`.claude/README.md`](./.claude/README.md).

### The git guardrail (on by default)

`.claude/hooks/block-dangerous-git.sh` runs as a `PreToolUse` hook and blocks `push`,
`reset --hard`, `clean -f`, `branch -D`, `rebase`, `cherry-pick`. `git add` and `git commit` stay
allowed so `/commit-proposal` works. Turn it off by removing the `PreToolUse` block from
`.claude/settings.json` and setting `Git is human-driven: no` in `harness.config.md §4`.

### Scope focus in a monorepo

```bash
WORKING_SCOPE=web claude
```

The `SessionStart` hook tells the session which scope is active and which `<SCOPE>.AGENTS.md` to
read. No-op when unset.

## 1.6 Setup done? Check

- [ ] `ls .claude/skills/*/SKILL.md | wc -l` → 26
- [ ] Typing `/` in a fresh session lists `/story-impl`
- [ ] `harness.config.md §2` has a real story root and quality gate
- [ ] `harness.config.md §3` quality gate command actually runs
- [ ] `AGENTS.md §2.2` has no `<fill in>` left
- [ ] `git status` is clean or intentionally staged

---

# Part 2 — Who invokes what

## 2.1 The two invocation modes

| Mode | How it fires | Looks like |
|---|---|---|
| **Human-invoked** | You type `/skill-name` | `/story-impl US-2.1` |
| **Model-invoked** | The agent matches your plain-English request against the skill's `description` and loads it itself | You say *"this test is flaky, figure out why"* → agent loads `/diagnose` |

Most skills work **both** ways. A few are human-only: their frontmatter carries
`disable-model-invocation: true`, so an agent will never pull them in on its own.

**Rule of thumb:** *you* drive the workflow spine (epic → story → implement → review → commit)
because each stage has a decision only you should make. The agent reaches for engineering skills
(`/tdd`, `/diagnose`, `/zoom-out`) mid-task without being asked.

## 2.2 Full skill roster

### Harness workflow — you drive these

| Skill | Invoked by | You type it when | Produces |
|---|---|---|---|
| `/harness-init` | human (or AI on request) | Adopting the harness; config is still `—` | Filled `harness.config.md`, `AGENTS.md §2.2` |
| `/epic-init` | human (or AI) | Starting a feature area / milestone | `<story root>/epics/E<n>-<name>/README.md` — goals + one-line stories |
| `/story-authoring` | human (or AI) | Turning one epic line into a real story | `US-<e>.<n>-<slug>.md` with ACs + validation plan |
| `/story-impl` | human (or AI) | Building a written story | Code, tests, filled `## Evidence`, TEST_MATRIX row |
| `/story-review` | human (or AI) | Before marking a story Done | A verdict: ready / not ready + what's missing |
| `/commit-proposal` | human (or AI) | Ready to commit staged work | A proposed message → your approval → the commit |
| `/worktree` | human (or AI) | Parallel feature work without port clashes | Branch + isolated `.env` + offset ports |
| `/handoff` | human (or AI) | Ending a session | Handoff doc + exact changed-file list |

### Planning & discovery — the two start flows

These run *before* the story spine, when the shape of the work isn't settled yet. **Every feature
starts one of two ways** — see [§3.2](#32-choosing-a-start-flow) for how to choose.

| Skill | Invoked by | You type it when | Produces |
|---|---|---|---|
| **`/grill-with-docs`** | AI / human | **Start flow A** — the shape is graspable in one sitting | Sharper decisions + `CONTEXT.md`/ADR updates written inline |
| **`/wayfinder`** | **human only** | **Start flow B** — too big for one session, needs grilling many times | A map + decision tickets in `.scratch/<effort>/` |
| `/to-spec` | **human only** | Either flow has settled and you want it written down | A spec in the requirements root — feeds `/epic-init` |
| `/grilling` | AI / human | One decision needs a hard interview | Sharper decisions, no artifact by itself |
| `/domain-modeling` | AI / human | Terminology is drifting, or a decision deserves an ADR | Updated `CONTEXT.md` + ADRs |
| `/research` | AI / human | A decision waits on an external fact | A cited findings file, gathered by a background agent |
| `/prototype` | AI / human | "How should this look/behave?" is the open question | A throwaway artifact to react to |

> `/wayfinder` drives `/grilling`, `/domain-modeling`, `/research`, and `/prototype` itself — one
> ticket per session. You don't normally invoke those four directly during flow B.

### Frontend work — no special skill

This harness ships **no design skill**. React work is ordinary engineering work: it goes through the
same story spine, follows the same coding standards, and is proven by the same quality gate.

```text
/prototype        →  which direction?  (a couple of structurally different variants, human picks)
   ↓
/story-impl       →  build it  (React conventions: docs/guides/coding-standards.md § Frontend)
   ↓
/story-review     →  the gate
```

What replaces a design skill, concretely:

| The question | Where the answer lives |
|---|---|
| Which direction should this screen take? | `/prototype` — build throwaway variants, put them in front of a human |
| What are this project's component/hook/styling rules? | `docs/guides/coding-standards.md § Frontend` |
| Where does a new component or route file go? | `docs/guides/folder-structure.md` |
| Can I add this UI library? | `docs/guides/tech-stack.md` |
| How does this component get its data? | The generated API client — see [§6 of `AGENTS.md`](./AGENTS.md) |

Conventions that outlive a single story — spacing scale, component API rules, form patterns —
belong in `docs/guides/coding-standards.md`, not in a component file. One that sets a precedent
wants an ADR.

### Engineering — the agent usually reaches for these

| Skill | Invoked by | Fires when |
|---|---|---|
| `/tdd` | **AI**, often | You ask for test-first work, or mention red-green-refactor |
| `/diagnose` | **AI**, often | You report a bug, a crash, a perf regression, "this is broken" |
| `/triage` | AI / human | Reviewing incoming bugs, prepping issues for an unattended agent |
| `/improve-codebase-architecture` | AI / human | Finding refactor and consolidation opportunities |
| `/request-refactor-plan` | AI / human | Breaking a refactor into safe incremental commits |
| `/design-an-interface` | AI / human | Exploring several radically different API shapes in parallel |
| `/caveman` | AI / human | You want ultra-terse output |
| `/git-guardrails-claude-code` | human | Installing the git safety hooks (already installed here) |

### Human-only — the agent will never self-invoke these

Their frontmatter carries `disable-model-invocation: true`, so they're hidden from the model's
roster entirely. You can still invoke them by name.

| Skill | Why it's gated | You type it when |
|---|---|---|
| `/to-spec` | Writes product truth into `docs/` — you decide when the conversation is settled | "Turn this conversation into a spec" |
| `/wayfinder` | Creates and works a planning map; one ticket per session, deliberately | Starting or advancing a big planning effort |
| `/zoom-out` | A redirection of *your* attention — only you know you're lost | You need the higher-level picture of unfamiliar code |
| `/teach` | Turns the session into a tutorial | You want to learn a concept, not ship |
| `/setup-matt-pocock-skills` | Rewrites `docs/agents/*` config | Changing issue tracker / triage / domain-doc layout |

---

# Part 3 — The build flow

## 3.1 The spine

```text
     ┌──────────────────────────────────────────────────────┐
     │  ONCE PER PROJECT                                     │
     │  /harness-init                                        │
     └──────────────────────────────────────────────────────┘
                              │
     ┌──────────────────────────────────────────────────────┐
     │  START FLOW — pick one  (skip both if it's settled)   │
     │                                                       │
     │   A. one sitting        B. many sittings              │
     │      /grill-with-docs      /wayfinder                 │
     │           │                    │ chart the map        │
     │           │                    ▼                      │
     │           │               resolve 1 ticket/session    │
     │           │               (/grilling, /research,      │
     │           │                /prototype, /domain-…)     │
     │           │                    │ until the way is     │
     │           │                    │ clear                │
     │           └────────┬───────────┘                      │
     │                    ▼                                  │
     │             /to-spec   conversation → spec in docs/   │
     └──────────────────────────────────────────────────────┘
                              │
     ┌──────────────────────────────────────────────────────┐
     │  ONCE PER FEATURE AREA                                │
     │  /epic-init  →  goals, then one-line stories          │
     │  (reads the spec /to-spec wrote)                      │
     └──────────────────────────────────────────────────────┘
                              │
     ┌──────────────────────────────────────────────────────┐
     │  PER STORY  (the loop you live in)                    │
     │                                                       │
     │   /story-authoring   interview → story packet         │
     │          ↓                                            │
     │   /worktree          optional: isolate                │
     │          ↓                                            │
     │   /story-impl        implement → validate → fix (×3)   │
     │          ↓                                            │
     │   /story-review      gate before Done                 │
     │          ↓                                            │
     │   ── YOU CONFIRM DONE ──                              │
     │          ↓                                            │
     │   /commit-proposal   propose → you approve → commit    │
     └──────────────────────────────────────────────────────┘
                              │
     ┌──────────────────────────────────────────────────────┐
     │  END OF SESSION                                       │
     │  /handoff                                             │
     └──────────────────────────────────────────────────────┘
```

## 3.2 Choosing a start flow

Both flows end at the same place — a spec in the requirements root that `/epic-init` reads. They
differ only in **how many sittings it takes to get there.**

| | **A — `/grill-with-docs`** | **B — `/wayfinder`** |
|---|---|---|
| Use when | You can hold the whole problem in one session | The work is too big for one session, and you'll need to grill **many times** |
| The tell | You know roughly what needs deciding | You can't yet list what needs deciding — the route is fogged |
| Shape | One conversation, sharpened against `CONTEXT.md` + ADRs | A **map** of decision tickets, resolved one per session |
| Artifacts | `CONTEXT.md` / ADR updates, written inline as decisions land | `.scratch/<effort>/MAP.md` + `tickets/`, plus whatever each ticket produces |
| Ends when | The conversation settles | Nothing is left to decide — no tickets remain |
| Then | `/to-spec` | `/to-spec` |

**The honest test is the second one.** If you can already name the open questions, you don't need a
map — flow A is faster and a map is overhead. If you can't yet phrase them sharply, that fog *is*
the signal for `/wayfinder`: its whole job is charting a route you can't see the end of, and it's
built to be picked up and put down across many sessions without losing the thread.

Starting in A and discovering it's bigger than one sitting is normal and cheap — switch to
`/wayfinder`, and the decisions you already settled become the map's first closed tickets rather
than being redone.

Skip both when the work is already settled — a bug fix or a change request goes straight to
intake. See [§3.4](#34-two-shorter-paths).

## 3.3 Stage by stage

### Intake — before anything

Every prompt passes through [`docs/FEATURE_INTAKE.md`](./docs/FEATURE_INTAKE.md). **You don't
classify risk; the harness does.** The agent restates the work, finds affected docs, runs the risk
checklist, and picks a lane:

| Lane | When | Process |
|---|---|---|
| **Tiny** | Docs, copy, names, narrow edits. 0–1 risk flags | Patch directly. No story. Run quick checks. |
| **Normal** | Story-sized behaviour, bounded blast radius. 2–3 flags | One story file, validation expectations, TEST_MATRIX row |
| **High-risk** | Auth, authorization, data loss/migration, audit, external providers, public contracts. 4+ flags, or **any hard gate** | Story *folder* from `docs/templates/high-risk-story/`: `overview` + `design` + `execplan` + `validation`. Confirm direction before implementing. |

Hard gates force high-risk regardless of flag count: auth, authorization, data loss/migration,
audit/security, external provider behaviour, weakening validation.

**So: not every change needs a story.** A typo fix is tiny-lane — just ask for it.

### `/epic-init` — define the feature area

Two phases, and it won't skip ahead: first lock **Goals** (what exists when this is done — outcomes,
not implementation), then break into **Stories** (one line each, nothing more).

It interviews you one question at a time. Every story must be **independent** — a self-contained
increment that stands on its own. If one can't be, it re-slices.

Output: `<story root>/epics/E<n>-<kebab-name>/README.md` with a goals list, a dependency graph, and
a story table. It also adds a row to the epics index.

### `/story-authoring` — write one story packet

One story per run. It reads, in order: your story-authoring guide → the story template → the epic
README → the requirements → already-written sibling stories. Then it scouts the actual code so the
Context section is accurate.

**Then it interviews you** to close every open product decision before writing — scope boundaries,
UI surface, data sources, validation depth.

The rules it follows are in [`docs/guides/story-authoring.md`](./docs/guides/story-authoring.md).
The parts worth knowing:

- **ACs are requirements, not implementation.** "Booker cannot submit a booking that starts in the
  past" — not "add a `startsAt` validator to `CreateBookingDto`."
- Every AC must be **testable** and map to at least one Validation row.
- Include **negative and boundary cases**, not just happy paths.
- `## Tasks` is the implement-order checklist. `## Validation` is the proof plan. They're different.

### `/worktree` — optional isolation

Skip on a simple project. Use it when you want parallel features, or several agents at once.

```bash
node .agents/skills/worktree/scripts/worktree.cjs info          # what will be used
node .agents/skills/worktree/scripts/worktree.cjs create "auth-guards" --prefix feat --json
```

Each worktree gets its own branch, its own `.env` with **every port shifted** by an offset (first
worktree +100, second +200…), `*_CONTAINER_NAME` suffixed, and its own `COMPOSE_PROJECT_NAME` — so
`docker compose up -d` inside it gets separate containers, network, and **data volumes**. Full
stacks run in parallel with zero collisions.

Offsets are freed for reuse when a worktree is removed. Override defaults in
`.agents/worktree.config.json`.

> `remove` deletes the directory but **keeps the branch** — git is human-driven. Run
> `docker compose down -v` inside the worktree first so its containers and volumes don't linger.

### `/story-impl` — build it

The core loop. It:

1. Resolves the story root + quality gate from your config, finds the story, reads it in full plus
   its dependencies, sets status **In progress**.
2. **Implements** — `## Tasks` strictly in order if present, one `🔄` at a time. If the story is
   ambiguous or a dependency is unmet, it **stops and surfaces it** rather than guessing.
3. **Validates** — every AC against the code it actually wrote, then the quality gate, then
   harness-rule violations (layering, generated-code edits), then browser proof if your config asks
   for it.
4. **Fixes** — re-validates. **Max 3 rounds**, then it stops and reports what's left instead of
   spinning.
5. **Records** evidence in the story file and updates the TEST_MATRIX row. Never leaves proof only
   in chat.

Then it reports and **asks you to confirm Done**. It will not flip the status itself.

> **If the quality gate doesn't exist**, it says so. It will not substitute an invented command or
> claim a pass. That's the single most important behaviour in the harness.

### `/story-review` — the gate

Three checks before Done:

1. **Validation & evidence complete** — every proof item resolved, real commands and outputs, not
   placeholders.
2. **Code reconciled against requirements** — it looks for behaviour that shipped but appears in no
   AC, Non-goal, or Implementation Note, and asks whether to sync it into the story so the record
   matches reality.
3. **The story reads clean** — each section doing its one job, no verbosity, no how-to-build leaking
   into ACs.

Verdict is **ready** or **not ready**. It never flips the status; that's your call.

### `/commit-proposal` — land it

**Only staged files matter.** Stage what you want committed first.

It proposes a conventional-commit title (scoped with the branch's ticket ID when your config says
so), a body of meaningful changes, and the file list — calling out anything that looks unrelated.
No story/US/epic IDs in the message; it describes the work itself.

Then it **waits**. `git add`/`git commit` only run after you say go. It never pushes.

### `/handoff` — end the session

Writes the next session's context plus the exact changed-file list so you can land the work.
`AGENTS.md §8` calls this "landing the plane": file follow-up issues, run the gate, update status,
save everything to disk, hand off.

## 3.4 Two shorter paths

**Change request on an existing project** — no epic needed:

```text
"the booking list should sort by start time descending"
  → agent classifies: normal lane, 1 flag
  → /story-authoring  (or straight to a patch if it's tiny)
  → /story-impl
  → /commit-proposal
```

**Brand-new project from a spec:**

```text
fill SPEC.TEMPLATE.md
  → agent decomposes it into docs/product/*, candidate epics, ADRs, TEST_MATRIX seeds
  → /epic-init for the first area
  → /story-authoring → /story-impl → /story-review → /commit-proposal
```

## 3.5 Worked example

A Django + React + Postgres app. Adding rate limiting to a public API.

```text
You:  /harness-init
      → agent detects uv + pnpm, two scopes (api/, web/), the gate per scope, base branch `main`
      → asks: "what does a new engineer get wrong here in week one?"
      → you: "they read os.environ in views instead of going through settings/"
      → writes harness.config.md + AGENTS.md §2.2

You:  /epic-init
      → interviews you on goals
      → writes docs/stories/epics/E3-api-hardening/README.md
        Goals: public API survives abusive traffic without affecting logged-in users
        Stories: US-3.1 per-IP rate limit · US-3.2 429 response contract · US-3.3 bypass for
                 authenticated callers

You:  /story-authoring US-3.1
      → asks: in-memory or Redis? per-route or global? what's the limit?
      → writes US-3.1-per-ip-rate-limit.md with 4 ACs incl. boundary + negative cases

You:  /story-impl US-3.1
      → status → In progress
      → implements tasks in order
      → runs the api gate → 2 mypy errors → fixes → re-runs → green
      → fills ## Evidence, updates docs/TEST_MATRIX.md
      → "All 4 ACs met. Changed: 6 files. Confirm Done?"

You:  /story-review US-3.1
      → "Evidence complete. Found: the middleware also logs blocked IPs — not in any AC.
         Sync it into the story?"
You:  yes
      → adds it as an Implementation Note
      → "Ready. Confirm before I flip the status."

You:  yes, mark it done
You:  git add -A
You:  /commit-proposal
      → proposes: feat(api): add per-IP rate limiting to public routes
      → you approve → commits → reports the hash
```

---

# Part 4 — Ground rules and why

| Rule | Why it exists |
|---|---|
| **Git is human-driven.** Agents propose commits, never push. | History is the one thing you can't cheaply undo. Enforced by a `PreToolUse` hook, not just documented. |
| **Agents never mark a story Done.** | "Done" is a claim about reality. A human verifies it. |
| **No claiming unrun commands.** | A missing validation command is a **finding**, not a pass. This is what keeps the test matrix honest. |
| **Nothing scaffolded ahead of a story.** | Speculative folders, CI, and config rot before they're used. |
| **Never hand-edit generated code.** | Change the source and regenerate, or the next codegen silently reverts you. |
| **Parse unknown input at the boundary.** | HTTP bodies, env vars, webhooks become typed values before reaching inner layers. |
| **Never import upward across layers.** | Direction is defined in `docs/guides/folder-structure.md`. |

Agents may update story evidence, TEST_MATRIX rows, and validation notes directly. They must **ask**
before marking Done, changing architecture direction, weakening a validation requirement, or
replacing the workflow (`AGENTS.md §4`).

---

# Part 5 — Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `/story-impl` not found | Skills not discovered | `ls .claude/skills/*/SKILL.md \| wc -l` → 26. Restart the session. If still missing, `rm .claude/skills && cp -R .agents/skills .claude/skills` |
| Agent asks where stories live | `harness.config.md §2` story root is `—` | Fill it in |
| Agent says "the quality gate doesn't exist" | `§3` is `—`, or the command isn't real | Add the real command. **This is correct behaviour** — don't work around it |
| Agent invented a command | Config had a wrong value | Blank it back to `—`. A blank makes it ask; a wrong value makes it lie |
| Agent edited generated code | Paths not listed | Add them to `§6 Generated code` |
| Quality-gate hook never fires | Not wired, or `jq` missing | Add the `Stop` hook to `.claude/settings.json`; `brew install jq` |
| Git guardrail blocks something legitimate | Pattern match | Run it yourself — that's the design. Or remove the `PreToolUse` block |
| Worktree ports collide | `.env` copied by hand | Always use the script; it allocates the offset |
| Skill uses wrong base branch | `.agents/worktree.config.json` vs `harness.config.md §4` disagree | Make them match |
| Story marked Done by the agent | Shouldn't happen — `AGENTS.md §4` forbids it | Push back; it's a harness bug worth filing in `docs/HARNESS_BACKLOG.md` |

---

# Part 6 — Keeping the harness alive

**The harness grows from friction.** When an agent is confused, repeats manual reasoning, needs a
validation command that doesn't exist, or hits the same failure twice, it must either improve the
harness or file a proposal in [`docs/HARNESS_BACKLOG.md`](./docs/HARNESS_BACKLOG.md).

Every task produces two things: a **product delta** (code, tests, contracts) and a **harness delta**
(docs, templates, rules) that makes the next task easier. Stories have a `## Harness Delta` section
for exactly this.

### When you change X, update Y

| Changed | Update |
|---|---|
| A script or command | `docs/guides/commands.md` + `harness.config.md §3` |
| Folder layout / layering | `docs/guides/folder-structure.md` |
| A dependency or stack choice | `docs/guides/tech-stack.md` (+ an ADR if architectural) |
| A feature contract or flow | That feature's technical-design doc (+ an ADR if it sets a precedent) |
| A domain term | The relevant `CONTEXT.md`; `CONTEXT-MAP.md` only for cross-context naming |
| Scopes, commands, paths, branch model | `harness.config.md` |
| An architectural decision | A **new** ADR — never edit an accepted one |

### Doc stability tiers

Every doc carries `> Tier: … · Owner: … · Update when: …`.

- **stable** — changes only on scope/decision shifts (`README.md`, `AGENTS.md`, `docs/ARCHITECTURE.md`)
- **living** — changes with the code (`harness.config.md`, `docs/guides/*`, stories, `CONTEXT*.md`)
- **append-only** — never edited, only superseded (ADRs, `docs/archive/*`, `examples/*`)
