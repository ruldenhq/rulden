---
schema_version: 1
task_id: TASK-0029
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0029/plan-001.md
  - .forge/artifacts/TASK-0029/build-report-001.md
  - .forge/artifacts/TASK-0029/test-report-001.md
---

# TASK-0029 Review Report — Canonical ready_for_pr Board Format

## Summary

ACCEPT.

TASK-0029 is ready for implementation PR.

The task documents the canonical `ready_for_pr` board format required by `complete-task.mjs` and reinforces that requirement in prompt templates and operator documentation.

## Reviewed Inputs

- `.forge/tasks/TASK-0029.yaml`
- `.forge/artifacts/TASK-0029/plan-001.md`
- `.forge/artifacts/TASK-0029/build-report-001.md`
- `.forge/artifacts/TASK-0029/test-report-001.md`
- `.forge/prompts/reviewer.md`
- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `docs/TASKS.md`

## Scope Review

PASS.

The task stays inside approved scope:

- documents the exact canonical `ready_for_pr` Now line
- documents the exact canonical `ready_for_pr` Next line
- updates Reviewer, Implementation PR, and Completion PR prompts
- updates prompt template documentation
- updates operator documentation
- moves prompt generator follow-up to TASK-0030

The task respects out-of-scope boundaries:

- no prompt generator
- no `complete-task.mjs` behavior changes
- no validator test changes
- no operator script behavior changes
- no GitHub Actions changes
- no new CLI command

## Acceptance Criteria Review

- AC-001: ACCEPT — canonical Now line is documented.
- AC-002: ACCEPT — canonical Next line is documented.
- AC-003: ACCEPT — Reviewer prompt sets canonical board format on ACCEPT.
- AC-004: ACCEPT — Implementation PR prompt preserves ready_for_pr board format on main.
- AC-005: ACCEPT — Completion PR prompt states canonical board precondition.
- AC-006: ACCEPT — Operator script documentation mentions completion precondition and expected board format.
- AC-007: ACCEPT — task board moved prompt generator follow-up to TASK-0030.
- AC-008: ACCEPT — Forge verify passes.

## Artifact Review

PASS.

Artifact chain is present:

- `plan-001.md` outcome `READY_FOR_APPROVAL`
- `build-report-001.md` outcome `READY_FOR_TEST`
- `test-report-001.md` outcome `PASS`

This review report uses outcome `ACCEPT`.

## Required Checks

PASS.

Forge verification passes.

## Canonical Board Requirement

The accepted review updates `docs/TASKS.md` to the exact canonical format expected by `complete-task.mjs`:

    - [ ] `TASK-0029` — Document canonical ready_for_pr task board format (`ready_for_pr`).

    - [ ] Prepare PR for `TASK-0029`.

This is required so the later completion PR flow can run without manual board recovery.

## Risks

No blocking risks found.

## Decision

ACCEPT.

TASK-0029 may proceed to implementation PR.

## Outcome

ACCEPT
