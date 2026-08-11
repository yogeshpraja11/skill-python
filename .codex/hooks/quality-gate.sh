#!/usr/bin/env bash
# Stop hook — run the project's quality gate before Claude finishes a turn.
#
# On failure it emits a `block` decision so Claude keeps working to fix the issues,
# feeding the failure output back in as context.
#
# The gate command is NOT hardcoded. It is resolved in this order:
#   1. $HARNESS_QUALITY_GATE                      (env override)
#   2. .claude/quality-gate.local.sh              (gitignored, per-developer)
#   3. the `Quality gate` row of harness.config.md §3
#   4. nothing -> the hook is a silent no-op
#
# Disabled by default: this hook is not wired into settings.json until a project
# has a real gate command. Add it under "Stop" once harness.config.md §3 is filled in.
set -uo pipefail

input="$(cat)"

# Loop guard: if Claude is re-stopping after we already blocked once, let it finish
# rather than re-running the gate forever.
if command -v jq >/dev/null 2>&1; then
  if [ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false')" = "true" ]; then
    exit 0
  fi
fi

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

resolve_gate() {
  if [ -n "${HARNESS_QUALITY_GATE:-}" ]; then
    printf '%s' "$HARNESS_QUALITY_GATE"
    return
  fi
  if [ -f .claude/quality-gate.local.sh ]; then
    printf 'bash .claude/quality-gate.local.sh'
    return
  fi
  # Pull the command out of the `| Quality gate (must pass before "done") | `cmd` | … |` row
  # of §3. The label must be the row's FIRST cell, so the §2 column header of the same
  # name is not mistaken for it.
  if [ -f harness.config.md ]; then
    awk -F'|' '
      NF > 2 && $2 ~ /Quality gate/ {
        cmd = $3
        gsub(/^[ \t]+|[ \t]+$/, "", cmd)
        gsub(/`/, "", cmd)
        if (cmd != "" && cmd != "-" && cmd != "—") { print cmd; exit }
      }
    ' harness.config.md
  fi
}

gate="$(resolve_gate)"

# No gate configured yet -> stay out of the way.
[ -z "$gate" ] && exit 0

output="$(eval "$gate" 2>&1)"
status=$?

if [ "$status" -ne 0 ]; then
  reason="Quality gate failed (\`${gate}\`). Resolve these before finishing:

${output}"
  if command -v jq >/dev/null 2>&1; then
    jq -n --arg r "$reason" '{decision: "block", reason: $r}'
  else
    # jq is the documented dependency; without it, fail loudly rather than silently passing.
    printf '{"decision":"block","reason":"Quality gate failed (%s). Install jq for full output."}\n' "$gate"
  fi
fi

exit 0
