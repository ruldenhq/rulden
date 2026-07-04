---
schema_version: 1
task_id: TASK-0032
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0032/plan-001.md
---

# TASK-0032 Build Report — Improve Prompt Generator UX

## Summary

READY_FOR_TEST.

Improved `scripts/operator/prompt.sh` with help/list modes and active-task auto-detection while preserving explicit task usage.

## Files Updated

- `scripts/operator/prompt.sh`
- `tools/forge-validator/test/prompt-generator.test.mjs`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `.forge/tasks/TASK-0032.yaml`
- `docs/TASKS.md`

## Behavior Added

The prompt generator now supports:

    bash scripts/operator/prompt.sh --help
    bash scripts/operator/prompt.sh -h
    bash scripts/operator/prompt.sh --list

It also supports active-task shorthand:

    bash scripts/operator/prompt.sh builder

When `TASK_ID` is omitted, the script reads `docs/TASKS.md`, inspects only the `## Now` section, and extracts exactly one active task id.

It supports both active task board formats:

    - [ ] TASK-0032 — Improve prompt generator UX.

and:

    - [ ] `TASK-0032` — Improve prompt generator UX (`ready_for_pr`).

For PR roles, the script also supports shorthand with PR number:

    bash scripts/operator/prompt.sh implementation-pr 66
    bash scripts/operator/prompt.sh completion-pr 67

## Existing Behavior Preserved

Explicit usage still works:

    bash scripts/operator/prompt.sh builder TASK-0032
    bash scripts/operator/prompt.sh reviewer TASK-0032
    bash scripts/operator/prompt.sh implementation-pr TASK-0032 66
    bash scripts/operator/prompt.sh completion-pr TASK-0032 67

The script still:

- validates known roles
- validates task id format
- fails clearly for missing task contracts
- fails clearly for missing templates
- substitutes common placeholders
- prints to stdout only
- avoids repository mutation

## Test Updates

Updated `tools/forge-validator/test/prompt-generator.test.mjs` to cover:

- help mode
- role list mode
- explicit usage
- active-task shorthand
- ready_for_pr active task board format
- active-task shorthand with PR number for PR roles
- no-active-task failure
- unparseable board failure
- ambiguous active board failure
- unknown role failure
- invalid task id failure
- missing task contract failure
- missing template failure
- read-only rendering behavior

## Documentation Updates

Updated:

- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`

with examples for help, list, explicit usage, active-task shorthand, and PR prompt usage.

## Checks

Builder should run:

    bash -n scripts/operator/prompt.sh
    bash scripts/operator/prompt.sh --help
    bash scripts/operator/prompt.sh --list
    bash scripts/operator/prompt.sh builder
    bash scripts/operator/prompt.sh builder TASK-0032
    bash scripts/operator/prompt.sh implementation-pr TASK-0032 66
    bash scripts/operator/prompt.sh implementation-pr 66
    node --test tools/forge-validator/test/prompt-generator.test.mjs
    pnpm -C tools/forge-validator verify

## Outcome

READY_FOR_TEST
