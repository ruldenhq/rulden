---
schema_version: 1
task_id: TASK-0049
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0049/plan-001.md
---

# TASK-0049 Build Report — Add Forge guidance to compatibility script help

## Summary

Build outcome: PASS.

TASK-0049 updates compatibility script help and operator-script documentation so the Forge CLI is visibly canonical while raw `bash scripts/operator/...` commands remain available as compatibility/fallback entrypoints.

## Changes

Updated help/usage output for:

- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/check-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/check-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/post-task-check.sh`
- `scripts/operator/prompt.sh`

Updated:

- `docs/OPERATOR_SCRIPTS.md`
- `tools/forge-validator/test/operator-help.test.mjs`
- `tools/forge-validator/package.json`

## Validation

- Shell syntax checks: PASS.
- Focused operator help tests: PASS.
- Guidance scan: PASS.
- Active prompt-template regression scan: PASS.
- Full Forge verification: PASS.

## Acceptance criteria

- AC-01: PASS.
- AC-02: PASS.
- AC-03: PASS.
- AC-04: PASS.
- AC-05: PASS.
- AC-06: PASS.
- AC-07: PASS.
- AC-08: PASS.

## Outcome

PASS.

TASK-0049 is ready for tester verification.
