---
schema_version: 1
task_id: TASK-0032
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0032/plan-001.md
  - .forge/artifacts/TASK-0032/build-report-001.md
  - .forge/artifacts/TASK-0032/test-report-001.md
---

# TASK-0032 Review Report — Improve Prompt Generator UX

## Summary

ACCEPT.

TASK-0032 is ready for implementation PR.

## Decision

The prompt generator UX improvements are accepted.

The implementation adds discoverable help/list behavior and active-task shorthand while preserving explicit task usage and PR number substitution.

## Review Findings

PASS.

The implementation:

- supports `--help` and `-h`
- supports `--list`
- keeps explicit `ROLE TASK_ID [PR_NUMBER]` usage working
- resolves active task ID from `docs/TASKS.md` when `TASK_ID` is omitted
- supports the active ready_for_pr board format
- supports PR-number shorthand for implementation/completion PR roles
- fails clearly for no active task, unparseable board, ambiguous board, unknown role, invalid task id, missing task contract, and missing template
- keeps prompt rendering read-only
- updates automated tests
- updates operator documentation

## Acceptance Criteria

AC-001 through AC-012: ACCEPT.

## Required Checks

PASS.

Forge verification passes.

## Scope Review

PASS.

The task stays within scope.

It does not add new prompt roles, change prompt template wording, call AI APIs, add autonomous execution, change PR creation/merge behavior, alter Forge lifecycle semantics, or create release notes.

## Notes

No blocking issues found.

There is one minor wording typo in the human-readable body of the test report, but artifact metadata and validation outcome are correct. It does not affect task correctness or Forge validation.

## Outcome

ACCEPT
