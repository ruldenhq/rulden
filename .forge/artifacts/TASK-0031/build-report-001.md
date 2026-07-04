---
schema_version: 1
task_id: TASK-0031
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0031/plan-001.md
---

# TASK-0031 Build Report — Automated Tests for Prompt Generator

## Summary

READY_FOR_TEST.

Added permanent automated tests for `scripts/operator/prompt.sh` and wired them into the existing forge-validator test command.

## Files Created

- `tools/forge-validator/test/prompt-generator.test.mjs`

## Files Updated

- `tools/forge-validator/package.json`
- `.forge/tasks/TASK-0031.yaml`
- `docs/TASKS.md`

## Implementation Notes

The new test file uses Node's built-in test runner.

It verifies:

- shell syntax for `scripts/operator/prompt.sh`
- successful rendering for all supported roles
- substitution of `TASK_ID`
- substitution of `TASK_TITLE`
- substitution of `REPO_PATH`
- substitution of `BRANCH_NAME`
- substitution of optional `PR_NUMBER`
- absence of unresolved common placeholders
- clear failure for unknown roles
- clear failure for invalid task IDs
- clear failure for missing task contracts
- clear failure for missing templates
- no working tree mutation from prompt rendering

The missing-template test uses a temporary Git repository instead of renaming templates in the real repository. This keeps the test safer when the full validator suite runs.

## Package Script Change

`tools/forge-validator/package.json` now includes:

    ./test/prompt-generator.test.mjs

inside the existing `scripts.test` command.

That means the prompt generator test is included in:

    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator verify

## Acceptance Criteria Mapping

- AC-001: A new automated test file exists for the prompt generator.
- AC-002: The forge-validator test command runs the new prompt generator test.
- AC-003: The tests verify shell syntax validation.
- AC-004: The tests verify all supported roles render successfully.
- AC-005: The tests verify placeholder substitution.
- AC-006: The tests verify unresolved common placeholders are absent.
- AC-007: The tests verify unknown roles fail clearly.
- AC-008: The tests verify invalid task IDs fail clearly.
- AC-009: The tests verify missing task contracts fail clearly.
- AC-010: The tests verify missing templates fail clearly.
- AC-011: The tests verify rendering does not modify the working tree.
- AC-012: Forge verify must pass.

## Checks

Builder should run:

    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator verify

## Known Limitations

The tests focus on prompt generator contract behavior, not exact full prompt template wording.

## Outcome

READY_FOR_TEST
