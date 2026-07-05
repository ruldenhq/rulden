---
schema_version: 1
task_id: TASK-0037
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0037/plan-001.md
  - .forge/artifacts/TASK-0037/build-report-001.md
---

# Test Report for TASK-0037

## Result

PASS.

## Scope tested

Validated completion-aware `forge next` behavior.

## Targeted tests

Command:

`node --test tools/forge-validator/test/next.test.mjs`

Result:



The targeted tests cover:

- no active task guidance;
- task contract status reading;
- proposed, approved, in_progress, blocked phase mapping;
- ready_for_pr on a task branch recommending implementation PR creation;
- ready_for_pr on main recommending completion PR creation;
- dirty working tree rendering while preserving completion PR guidance.

## Full verification

Command:

`pnpm -C tools/forge-validator verify`

Result:

ℹ tests 254
ℹ pass 254
ℹ fail 0
Forge contract validation passed.

## Manual observation

After the builder stage, `forge next` correctly reported the current in-progress task and recommended Tester:

`forge prompt tester TASK-0037`

## Notes

The total automated test count increased from 252 to 254 because TASK-0037 added two new completion-aware tests.
