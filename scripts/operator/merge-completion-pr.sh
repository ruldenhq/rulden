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
Merge a completion pull request through the packaged Rulden runtime.

Preferred Rulden command:
  rulden pr merge-completion -- --pr 124 --id TASK-XXXX --branch chore/complete-TASK-XXXX

Compatibility script:
  bash scripts/operator/merge-completion-pr.sh 124 TASK-XXXX chore/complete-TASK-XXXX

Completion topology, CI, verification, merge safety, and lifecycle
postconditions are owned by merge-pr.mjs.
USAGE
}

if [ "$#" -ne 3 ]; then
  usage >&2
  exit 1
fi

PR_NUMBER="$1"
TASK_ID="$2"
BRANCH_NAME="$3"

RUNTIME="$(
  forge_runtime_module \
    "${BASH_SOURCE[0]}" \
    "merge-pr.mjs"
)"

exec node "$RUNTIME" \
  --repo-root "$PWD" \
  --kind completion \
  --pr "$PR_NUMBER" \
  --id "$TASK_ID" \
  --branch "$BRANCH_NAME"
