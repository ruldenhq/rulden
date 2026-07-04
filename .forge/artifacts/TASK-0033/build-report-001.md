---
schema_version: 1
task_id: TASK-0033
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0033/plan-001.md
---

# TASK-0033 Build Report — Add Forge Prompt CLI Command

## Summary

READY_FOR_TEST.

TASK-0033 adds a first-class Forge CLI prompt command while keeping `scripts/operator/prompt.sh` as the source of truth for prompt rendering.

## Changed Files

- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/test/cli.test.mjs`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `docs/TASKS.md`
- `.forge/tasks/TASK-0033.yaml`
- `.forge/artifacts/TASK-0033/build-report-001.md`

## Implementation Summary

The Forge CLI now supports:

    forge prompt ROLE [TASK_ID] [PR_NUMBER]
    forge prompt --help
    forge prompt --list

The command delegates to:

    scripts/operator/prompt.sh

The CLI preserves the delegated script's stdout, stderr, and exit code.

The command uses the repository root as its working directory when invoking the script, while the existing CLI package commands continue to run from the package root.

## Acceptance Criteria Mapping

- AC-001: implemented through the new `prompt` command route.
- AC-002: implemented by delegating to `scripts/operator/prompt.sh`.
- AC-003: explicit task usage is covered by CLI tests.
- AC-004: active-task shorthand is preserved by forwarding arguments to the existing prompt generator.
- AC-005: PR-number shorthand is preserved by forwarding arguments to the existing prompt generator.
- AC-006: help/list behavior is delegated and tested.
- AC-007: delegated failures return non-zero and surface the script error.
- AC-008: existing script usage is unchanged.
- AC-009: CLI tests cover success and failure behavior.
- AC-010: documentation explains preferred CLI usage and script fallback.
- AC-011: tests verify prompt rendering does not mutate repository state.
- AC-012: Forge verification passes.

## Checks Run

- `node --test tools/forge-validator/test/cli.test.mjs`
- `node --test tools/forge-validator/test/prompt-generator.test.mjs`
- `pnpm -C tools/forge-validator test`
- `pnpm -C tools/forge-validator verify`
- documentation grep checks
- read-only git status checks
- allowed_files check

## Known Limitations

The CLI command does not implement prompt rendering itself. This is intentional.

`forge prompt` is a thin operator-friendly command that delegates to the existing prompt generator script.

## Outcome

READY_FOR_TEST
