---
schema_version: 1
task_id: TASK-0036
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0036/plan-001.md
  - .forge/artifacts/TASK-0036/build-report-001.md
---

# Test Report: TASK-0036 — Add Forge next command

## Result

PASS.

## Verification performed

Ran the full Forge Validator verification suite:

- tests: 252
- pass: 252
- fail: 0
- Forge contract validation passed

## Manual command checks

Checked CLI help output and confirmed these entries are present:

- forge next
- forge status

Checked forge next output on the active TASK-0036 branch.

Observed expected behavior:

- command rendered Forge Next;
- command reported the current branch;
- command reported working tree state;
- command detected active task TASK-0036;
- command detected task status;
- command recommended the next lifecycle action;
- command suggested the matching Forge prompt command.

## Coverage notes

Automated tests now cover:

- renderHelp includes forge next;
- resolveCommand(["next"]) dispatches to next.mjs;
- forge next runs successfully;
- forge next does not mutate working tree state;
- no-active-task rendering;
- task status extraction from board lines;
- task status reading from task contracts;
- next-action mapping for proposed, approved, in_progress/tester, in_progress/reviewer, ready_for_pr, and blocked states.

## Tester conclusion

TASK-0036 is ready for Reviewer.

## Additional verification after pre-PR correction

A pre-PR UX defect was found and fixed:

- ready_for_pr suggested command now includes the required PR title argument;
- ready_for_pr automated test expectation was updated;
- full Forge Validator verification passes after the correction.
