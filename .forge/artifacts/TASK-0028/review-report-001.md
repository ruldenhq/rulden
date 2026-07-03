---
schema_version: 1
task_id: TASK-0028
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0028/plan-001.md
  - .forge/artifacts/TASK-0028/build-report-001.md
  - .forge/artifacts/TASK-0028/test-report-001.md
---

# TASK-0028 Review Report — Role Prompt Templates

## Summary

ACCEPT.

TASK-0028 is ready for implementation PR.

The implementation adds reusable Forge prompt templates and user-facing documentation while staying inside the approved scope.

## Reviewed Inputs

- .forge/tasks/TASK-0028.yaml
- .forge/artifacts/TASK-0028/plan-001.md
- .forge/artifacts/TASK-0028/build-report-001.md
- .forge/artifacts/TASK-0028/test-report-001.md
- .forge/prompts/README.md
- .forge/prompts/planner.md
- .forge/prompts/builder.md
- .forge/prompts/tester.md
- .forge/prompts/reviewer.md
- .forge/prompts/recovery.md
- .forge/prompts/implementation-pr.md
- .forge/prompts/completion-pr.md
- docs/PROMPT_TEMPLATES.md
- docs/TASKS.md

## Scope Review

PASS.

The implementation stays within TASK-0028 in_scope:

- documented .forge/prompts directory
- role prompt templates
- user-facing prompt template documentation
- lifecycle, allowed files, artifacts, checks, and role expectations
- generic reusable templates

The implementation respects out_of_scope:

- no prompt generator
- no new CLI command
- no validator behavior changes
- no operator script changes
- no project-specific application prompts

## Acceptance Criteria Review

- AC-001: ACCEPT — prompt directory exists.
- AC-002: ACCEPT — planner template exists.
- AC-003: ACCEPT — builder template exists.
- AC-004: ACCEPT — tester template exists.
- AC-005: ACCEPT — reviewer template exists.
- AC-006: ACCEPT — recovery template exists.
- AC-007: ACCEPT — implementation PR template exists.
- AC-008: ACCEPT — completion PR template exists.
- AC-009: ACCEPT — documentation explains usage.
- AC-010: ACCEPT — templates mention task contracts, allowed files, artifacts, checks, and role expectations.
- AC-011: ACCEPT — templates warn not to bypass Forge lifecycle.
- AC-012: ACCEPT — templates avoid unnecessary project-specific hardcoding through placeholders.
- AC-013: ACCEPT — Forge verify passes.

## Artifact Review

PASS.

Artifact chain is present:

- plan-001.md outcome READY_FOR_APPROVAL
- build-report-001.md outcome READY_FOR_TEST
- test-report-001.md outcome PASS

This review report uses outcome ACCEPT.

## Required Checks

PASS.

Forge verification passes.

## Risks

No blocking risks.

One limitation remains intentional and correctly out of scope: prompt generation is not automated yet.

## Decision

ACCEPT.

TASK-0028 may proceed to implementation PR.

## Outcome

ACCEPT
