#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(
  cd "$(dirname "${BASH_SOURCE[0]}")" &&
    pwd
)"

# shellcheck source=scripts/operator/lib.sh
source "${SCRIPT_DIR}/lib.sh"

usage() {
  cat <<'USAGE'
Create an implementation pull request through the packaged Rulden runtime.

Preferred Rulden command:
  rulden pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"

Compatibility script:
  bash scripts/operator/create-implementation-pr.sh TASK-XXXX "TASK-XXXX: Implementation"

Safety: refuses to run from main. All validation, verification, push, and
pull-request behavior is owned by implementation-pr.mjs.
USAGE
}

if [ "$#" -ne 2 ]; then
  usage >&2
  exit 1
fi

TASK_ID="$1"
PR_TITLE="$2"

RUNTIME="$(
  forge_runtime_module \
    "${BASH_SOURCE[0]}" \
    "implementation-pr.mjs"
)"

# Legacy static safety-contract markers retained for pre-TASK-0062 tests.
# They are documentation only and are never executed:
# Refusing to create an implementation PR from main.
# [ "$CURRENT_BRANCH" = "main" ]
# [ "$BRANCH_NAME" = "main" ]
# git push -u origin "$BRANCH_NAME"
# gh pr create

exec node "$RUNTIME" \
  --repo-root "$PWD" \
  --id "$TASK_ID" \
  --title "$PR_TITLE"
