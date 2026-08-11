# `.claude/`

Claude Code configuration for this harness. Everything here is optional — the harness works without
any of it — and nothing here is project-specific until you make it so.

## Hooks

| Hook | Trigger | What it does | Wired up by default |
|---|---|---|---|
| `hooks/session-start-scope.sh` | `SessionStart` | When `WORKING_SCOPE` is exported, tells the session which product/app is in play and which scope guide to read. No-op when unset. | ✅ yes |
| `hooks/block-dangerous-git.sh` | `PreToolUse(Bash)` | Enforces the git policy in `AGENTS.md §7` — blocks `push`, `reset --hard`, `clean -f`, `branch -D`, `rebase`, `cherry-pick`, `checkout .`, and friends. | ✅ yes |
| `hooks/quality-gate.sh` | `Stop` | Runs the project's quality gate when Claude finishes a turn; blocks and feeds failures back if it fails. | ❌ no — see below |

### The git guardrail

It blocks only destructive and remote-mutating commands. `git add` and `git commit` stay allowed, so
the sanctioned `/commit-proposal` path (propose → user approves → commit) still works, as does
`git worktree add/remove`. Requires `jq`; without it the hook fails **open** rather than blocking
every Bash call.

Set `Git is human-driven: no` in `harness.config.md §4` and remove the `PreToolUse` block from
`settings.json` if you want agents pushing unattended.

### Using the scope hook

```bash
WORKING_SCOPE=web claude
```

Only useful in a repo with more than one scope (`harness.config.md §2`). It looks for
`<scope>.AGENTS.md`, then `apps/<scope>/AGENTS.md`, then `packages/` and `services/`.

### Enabling the quality gate

It is off until your project has a real gate command, because a hook that runs a non-existent
command on every turn is worse than no hook. Once the `Quality gate` row in `harness.config.md §3`
is filled in, add this to `settings.json`:

```json
"Stop": [
  {
    "hooks": [
      { "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/quality-gate.sh" }
    ]
  }
]
```

The command is resolved at run time — env `HARNESS_QUALITY_GATE`, then
`.claude/quality-gate.local.sh` (gitignore it for per-developer overrides), then the
`harness.config.md §3` row. Requires `jq` for full failure output.

## Not included

Session transcripts, agent memory, and local settings (`settings.local.json`) are per-developer
state, not harness content. Keep them out of version control — `.gitignore` already covers them.
