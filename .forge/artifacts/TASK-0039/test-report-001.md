---
schema_version: 1
task_id: TASK-0039
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0039/plan-001.md
  - .forge/artifacts/TASK-0039/build-report-001.md
---

# Test Report for TASK-0039

## Result

PASS.

## Scope tested

Validated completion-branch-aware `forge pr status` behavior.

## Targeted tests

Ran:

- `node --test tools/forge-validator/test/pr-status.test.mjs`

The targeted tests cover:

- detecting conventional `chore/complete-TASK-XXXX` branches;
- deriving the task id from a completion branch;
- completion branch with missing completion PR;
- completion branch with pending completion PR checks;
- completion branch with failing completion PR checks;
- completion branch with passing and mergeable completion PR;
- completion branch with already merged completion PR;
- preserving no-active-task behavior on `main`;
- preserving existing task-branch and main-branch behavior;
- `collectPrStatus` deriving workflow task and completion PR state from completion branch context.

## Full verification

Ran:

- `pnpm -C tools/forge-validator verify`

Expected result:

- all tests pass;
- Forge contract validation passes.

## Read-only smoke

Ran:

- `node tools/forge-validator/src/cli.mjs pr status`

Confirmed the command did not mutate the working tree.

## Conclusion

TASK-0039 is ready for review.
