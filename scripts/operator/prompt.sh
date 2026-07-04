#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage:
  bash scripts/operator/prompt.sh ROLE TASK_ID [PR_NUMBER]

Roles:
  planner
  builder
  tester
  reviewer
  recovery
  implementation-pr
  completion-pr

Examples:
  bash scripts/operator/prompt.sh builder TASK-0030
  bash scripts/operator/prompt.sh implementation-pr TASK-0030 62
  bash scripts/operator/prompt.sh completion-pr TASK-0030 63

Behavior:
  Renders an existing template from .forge/prompts with task-specific values.
  Prints the rendered prompt to stdout.
  Does not modify repository files.
  Does not create PRs.
  Does not merge PRs.
  Does not call AI APIs.
  Does not change Forge task state.
USAGE
}

die() {
  echo "ERROR: $*" >&2
  exit 1
}

if [ "$#" -lt 2 ] || [ "$#" -gt 3 ]; then
  usage >&2
  exit 2
fi

ROLE="$1"
TASK_ID="$2"
PR_NUMBER="${3:-PR_NUMBER}"

if ! [[ "$TASK_ID" =~ ^TASK-[0-9]{4}$ ]]; then
  die "Task ID must match TASK-0000 format: $TASK_ID"
fi

case "$ROLE" in
  planner|builder|tester|reviewer|recovery|implementation-pr|completion-pr)
    TEMPLATE_NAME="$ROLE.md"
    ;;
  *)
    die "Unknown role '$ROLE'. Supported roles: planner, builder, tester, reviewer, recovery, implementation-pr, completion-pr"
    ;;
esac

if ! REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null)"; then
  die "Could not resolve repository root. Run this script inside a Git repository."
fi

TASK_FILE="$REPO_ROOT/.forge/tasks/${TASK_ID}.yaml"
TEMPLATE_FILE="$REPO_ROOT/.forge/prompts/${TEMPLATE_NAME}"

if [ ! -f "$TASK_FILE" ]; then
  die "Task contract not found: ${TASK_FILE#$REPO_ROOT/}"
fi

if [ ! -f "$TEMPLATE_FILE" ]; then
  die "Prompt template not found: ${TEMPLATE_FILE#$REPO_ROOT/}"
fi

TASK_TITLE="$(
  sed -n 's/^title:[[:space:]]*//p' "$TASK_FILE" | head -n 1
)"

if [ -z "$TASK_TITLE" ]; then
  die "Task title not found in ${TASK_FILE#$REPO_ROOT/}"
fi

TASK_TITLE="${TASK_TITLE%\"}"
TASK_TITLE="${TASK_TITLE#\"}"
TASK_TITLE="${TASK_TITLE%\'}"
TASK_TITLE="${TASK_TITLE#\'}"

BRANCH_NAME="$(git -C "$REPO_ROOT" branch --show-current)"

if [ -z "$BRANCH_NAME" ]; then
  BRANCH_NAME="BRANCH_NAME"
fi

export TASK_ID
export TASK_TITLE
export REPO_PATH="$REPO_ROOT"
export BRANCH_NAME
export PR_NUMBER
export TEMPLATE_FILE

python3 - <<'PY'
import os
from pathlib import Path

template = Path(os.environ["TEMPLATE_FILE"]).read_text()

values = {
    "{{TASK_ID}}": os.environ["TASK_ID"],
    "{{TASK_TITLE}}": os.environ["TASK_TITLE"],
    "{{REPO_PATH}}": os.environ["REPO_PATH"],
    "{{BRANCH_NAME}}": os.environ["BRANCH_NAME"],
    "{{PR_NUMBER}}": os.environ["PR_NUMBER"],
}

for key, value in values.items():
    template = template.replace(key, value)

print(template, end="" if template.endswith("\n") else "\n")
PY
