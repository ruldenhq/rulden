---
schema_version: 1
task_id: TASK-0039
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0039/plan-001.md
---

# Build Report for TASK-0039

## Summary

Implemented completion-branch-aware `forge pr status` behavior.

The command now recognizes branches matching:

`chore/complete-TASK-XXXX`

When on such a branch, it derives the workflow task id from the branch even when the task board has no active task. It then resolves the completion PR by the current branch and recommends the next safe operator action.

## Files changed

- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

## Behavior added

Completion branch behavior now covers:

- missing completion PR;
- open completion PR with pending checks;
- open completion PR with failing checks;
- open completion PR with passing checks and mergeable state;
- merged completion PR;
- no active task on `main` still recommending `Define the next task`.

## Testing

Ran:

- `node --test tools/forge-validator/test/pr-status.test.mjs`
- `pnpm -C tools/forge-validator verify`

## Result

READY_FOR_TEST.
