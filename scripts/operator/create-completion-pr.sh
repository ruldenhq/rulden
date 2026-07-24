#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/lib.sh"

usage() {
  echo "Preferred Rulden command:"
  echo '  rulden pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX'
  echo
  echo "Compatibility script:"
  echo "Usage: bash scripts/operator/create-completion-pr.sh TASK_ID [COMPLETION_BRANCH]"
}

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  usage
  exit 2
fi

TASK_ID="$1"
COMPLETION_BRANCH="${2:-chore/complete-${TASK_ID}}"

forge_cd_root

exec node tools/forge-validator/src/completion-pr.mjs \
  --repo-root "$PWD" \
  --id "$TASK_ID" \
  --branch "$COMPLETION_BRANCH"
