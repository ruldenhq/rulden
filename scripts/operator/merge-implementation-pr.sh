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
Merge an implementation pull request through the packaged Rulden runtime.

Preferred Rulden command:
  rulden pr merge-implementation -- --pr 123 --id TASK-XXXX --branch task/TASK-XXXX-example

Compatibility script:
  bash scripts/operator/merge-implementation-pr.sh 123 TASK-XXXX task/TASK-XXXX-example

CI, verification, merge safety, and main synchronization are owned by
merge-pr.mjs.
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
  --kind implementation \
  --pr "$PR_NUMBER" \
  --id "$TASK_ID" \
  --branch "$BRANCH_NAME"
