#!/usr/bin/env bash
# PreToolUse(Bash) hook — enforce the git policy in AGENTS.md §7.
#
# Blocks the destructive and remote-mutating git commands. It deliberately does NOT
# block `git add` / `git commit`, so the sanctioned /commit-proposal path (propose →
# user approves → commit) still works.
#
# Source: .agents/skills/git-guardrails-claude-code/scripts/block-dangerous-git.sh
# Exit 2 = block the tool call and show the message to the model.
set -uo pipefail

INPUT=$(cat)

# Without jq we cannot inspect the command; fail open rather than blocking everything.
command -v jq >/dev/null 2>&1 || exit 0

COMMAND=$(printf '%s' "$INPUT" | jq -r '.tool_input.command // empty')
[ -z "$COMMAND" ] && exit 0

DANGEROUS_PATTERNS=(
  "git push"
  "git reset --hard"
  "git clean -fd"
  "git clean -f"
  "git branch -D"
  "git checkout \."
  "git restore \."
  "push --force"
  "reset --hard"
  "git rebase"
  "git cherry-pick"
  "git stash drop"
  "git stash clear"
  "git tag -d"
  "git remote (add|remove|set-url)"
)

for pattern in "${DANGEROUS_PATTERNS[@]}"; do
  if printf '%s' "$COMMAND" | grep -qE "$pattern"; then
    echo "BLOCKED: '$COMMAND' matches '$pattern'. Git is human-driven in this repo (AGENTS.md §7) — report the change and let the operator run it." >&2
    exit 2
  fi
done

exit 0
