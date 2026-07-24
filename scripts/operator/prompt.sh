#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(
  cd "$(dirname "${BASH_SOURCE[0]}")" &&
    pwd
)"

resolve_prompt_runtime() {
  local candidate
  local package_dir
  local source_root

  source_root="$(
    cd "${SCRIPT_DIR}/../.." &&
      pwd
  )"

  candidate="${source_root}/tools/forge-validator/src/prompt.mjs"

  if [ -f "$candidate" ]; then
    printf '%s\n' "$candidate"
    return 0
  fi

  if [ -n "${FORGE_RUNTIME_ROOT:-}" ]; then
    candidate="${FORGE_RUNTIME_ROOT}/prompt.mjs"

    if [ -f "$candidate" ]; then
      printf '%s\n' "$candidate"
      return 0
    fi
  fi

  if [ -n "${npm_package_json:-}" ]; then
    package_dir="$(dirname "$npm_package_json")"

    for candidate in \
      "${package_dir}/src/prompt.mjs" \
      "${package_dir}/tools/forge-validator/src/prompt.mjs"
    do
      if [ -f "$candidate" ]; then
        printf '%s\n' "$candidate"
        return 0
      fi
    done
  fi

  if [ -n "${INIT_CWD:-}" ]; then
    for candidate in \
      "${INIT_CWD}/src/prompt.mjs" \
      "${INIT_CWD}/tools/forge-validator/src/prompt.mjs"
    do
      if [ -f "$candidate" ]; then
        printf '%s\n' "$candidate"
        return 0
      fi
    done
  fi

  echo \
    "ERROR: Packaged Rulden runtime module not found: prompt.mjs" \
    >&2

  return 1
}

if [[ "${1:-}" =~ ^(--help|-h)$ ]]; then
  cat <<'USAGE'
Preferred Rulden command:
  rulden prompt ROLE [TASK_ID] [PR_NUMBER]

Compatibility script:
  bash scripts/operator/prompt.sh ROLE [TASK_ID] [PR_NUMBER]

USAGE
fi

RUNTIME="$(
  resolve_prompt_runtime
)"

exec node "$RUNTIME" "$@"
