#!/usr/bin/env bash
# SessionStart hook: when WORKING_SCOPE is exported before launching `claude`,
# tell the session which scope (product / app) is in play and which guide to read.
#
# Scopes are defined in harness.config.md §2. Enable per session:
#   WORKING_SCOPE=web claude
#   export WORKING_SCOPE=api   # then `claude`
#
# When WORKING_SCOPE is unset/empty the hook is a no-op (exit 0, no output),
# which is the right behaviour for a single-scope project.
set -euo pipefail

scope="${WORKING_SCOPE:-${WORKING_PRODUCT:-}}"   # WORKING_PRODUCT kept as a legacy alias

[ -z "$scope" ] && exit 0

root="${CLAUDE_PROJECT_DIR:-.}"

# Point at whichever scope guide this repo actually has.
guide=""
for candidate in "${scope}.AGENTS.md" "apps/${scope}/AGENTS.md" "packages/${scope}/AGENTS.md" "services/${scope}/AGENTS.md"; do
  if [ -f "${root}/${candidate}" ]; then
    guide="$candidate"
    break
  fi
done

# stdout from a SessionStart hook is added to the session as context.
if [ -n "$guide" ]; then
  cat <<EOF
[WORKING_SCOPE=${scope}] The active scope for this session is "${scope}".
Before starting any work, read ${guide}, then the scope's row in harness.config.md §2.
EOF
else
  cat <<EOF
[WORKING_SCOPE=${scope}] The active scope for this session is "${scope}".
No scope guide file was found for it. Read the scope's row in harness.config.md §2 for its
code paths, story root, and commands. If this scope deserves its own guide, offer to create
one from SCOPE.AGENTS.template.md.
EOF
fi
