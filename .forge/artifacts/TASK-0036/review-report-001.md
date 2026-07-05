---
schema_version: 1
task_id: TASK-0036
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0036/plan-001.md
  - .forge/artifacts/TASK-0036/build-report-001.md
  - .forge/artifacts/TASK-0036/test-report-001.md
---

# Review Report: TASK-0036 — Add Forge next command

## Decision

ACCEPT.

## Review scope

Reviewed the implementation of the read-only forge next command, CLI routing, help output, automated tests, task artifact chain, and verification evidence.

## Acceptance criteria review

AC-01: PASS

forge next is available through the Forge CLI and appears in help output.

AC-02: PASS

forge next is read-only. Automated CLI test coverage checks working tree state before and after running the command.

AC-03: PASS

forge next reports branch, working tree state, active task, task status, next recommended action, and suggested command where applicable.

AC-04: PASS

Representative lifecycle states are covered by automated tests, including no active task, proposed, approved, in_progress tester/reviewer routing, ready_for_pr, and blocked.

AC-05: PASS

Tests cover CLI dispatch and next-action rendering behavior.

AC-06: PASS

Full Forge Validator verification passes.

## Verification reviewed

Latest verification result:

- tests: 252
- pass: 252
- fail: 0
- Forge contract validation passed

## Reviewer notes

The implementation correctly reuses existing lifecycle/status collection instead of creating a separate unrelated parser.

The command stays within the intended scope: it guides the operator but does not mutate repository state, create PRs, run agents, merge, tag, or release.

The only implementation concern observed during build was a temporary invalid help-line patch. It was repaired before acceptance, syntax checks passed, and full verification passed afterward.

## Conclusion

TASK-0036 is accepted and ready for implementation PR.

## Additional reviewer note after pre-PR check

Pre-PR inspection found that the ready_for_pr suggested command omitted the required PR title argument for create-implementation-pr.sh.

The issue was corrected before opening the implementation PR.

Reviewer acceptance remains valid after the correction because the fix is within the accepted TASK-0036 scope and full verification passes.
