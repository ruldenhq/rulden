---
schema_version: 1
task_id: TASK-0039
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0039/plan-001.md
  - .forge/artifacts/TASK-0039/build-report-001.md
  - .forge/artifacts/TASK-0039/test-report-001.md
---

# Review Report for TASK-0039

## Decision

ACCEPT.

## Summary

TASK-0039 implemented the intended narrow improvement: `forge pr status` now recognizes conventional completion branches named `chore/complete-TASK-XXXX`.

This fixes the gap discovered during TASK-0038, where the local completion branch had no active task on the board and `forge pr status` incorrectly recommended defining the next task.

## Reviewed behavior

The implementation now supports:

- deriving `TASK-XXXX` from `chore/complete-TASK-XXXX`;
- preserving the board active task when one exists;
- using derived completion branch context when no active task exists;
- resolving the completion PR by current completion branch;
- recommending wait/inspect/merge/post-task-check actions based on completion PR state;
- preserving clean `main` with no active task behavior;
- preserving existing task branch and `main` ready_for_pr behavior;
- keeping `forge pr status` read-only.

## Evidence reviewed

Tests cover:

- completion branch detection;
- missing completion PR;
- pending checks;
- failing checks;
- passing mergeable completion PR;
- merged completion PR;
- no-active-task behavior on `main`;
- collectPrStatus deriving workflow task from completion branch.

Verification passed:

- targeted PR status tests;
- full Forge Validator verification;
- read-only smoke.

## Risk assessment

Risk is acceptable.

The branch-specific behavior is limited to conventional completion branches and does not broaden remote write behavior. The command remains read-only.

## Conclusion

TASK-0039 is ready for implementation PR.
