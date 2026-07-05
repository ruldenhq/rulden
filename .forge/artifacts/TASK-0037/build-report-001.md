---
schema_version: 1
task_id: TASK-0037
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0037/plan-001.md
---

# Build Report for TASK-0037

## Summary

Implemented completion-aware `forge next` recommendations.

The ready_for_pr recommendation now checks the current branch:

- on non-main task branches, `forge next` recommends creating an implementation PR;
- on `main`, `forge next` recommends creating a completion PR;
- dirty working tree state remains visible in the rendered output.

## Files changed

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/test/next.test.mjs`

## Implementation details

Updated `detectNextPhase(status)` so the `ready_for_pr` branch uses `status.git.branch`.

For `main`, the suggested command is:

`bash scripts/operator/create-completion-pr.sh TASK_ID chore/complete-TASK_ID`

For task branches, the existing implementation PR command is preserved:

`bash scripts/operator/create-implementation-pr.sh TASK_ID "TASK_ID: Implementation"`

## Tests added

Added coverage for:

- ready_for_pr on a task branch recommending implementation PR creation;
- ready_for_pr on main recommending completion PR creation;
- dirty working tree rendering while still showing completion PR guidance.

## Verification

Targeted next tests passed:

- `node --test tools/forge-validator/test/next.test.mjs`

Full verification passed:

ℹ tests 254
ℹ pass 254
ℹ fail 0
Forge contract validation passed.
