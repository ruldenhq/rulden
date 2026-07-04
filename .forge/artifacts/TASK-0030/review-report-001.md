---
schema_version: 1
task_id: TASK-0030
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0030/plan-001.md
  - .forge/artifacts/TASK-0030/build-report-001.md
  - .forge/artifacts/TASK-0030/test-report-001.md
---

# TASK-0030 Review Report — Prompt Generator for Forge Roles

## Summary

ACCEPT.

TASK-0030 is ready for implementation PR.

The task adds a local shell-based prompt generator that renders existing Forge role prompt templates with task-specific values and prints copy-ready output to stdout.

## Reviewed Inputs

- `.forge/tasks/TASK-0030.yaml`
- `.forge/artifacts/TASK-0030/plan-001.md`
- `.forge/artifacts/TASK-0030/build-report-001.md`
- `.forge/artifacts/TASK-0030/test-report-001.md`
- `scripts/operator/prompt.sh`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `docs/TASKS.md`

## Scope Review

PASS.

The implementation stays inside approved scope:

- adds `scripts/operator/prompt.sh`
- supports planner, builder, tester, reviewer, recovery, implementation-pr, and completion-pr
- reads task title from the task contract
- substitutes common placeholders
- prints copy-ready prompt text to stdout
- documents usage and supported roles
- keeps the helper shell-based and dependency-light

The task respects out-of-scope boundaries:

- no OpenAI API integration
- no autonomous agent runner
- no validator behavior changes
- no GitHub Actions changes
- no npm package publishing
- no replacement of existing prompt templates
- no automatic PR creation or merge

## Acceptance Criteria Review

- AC-001: ACCEPT — `scripts/operator/prompt.sh` exists.
- AC-002: ACCEPT — supported role mapping includes all required roles.
- AC-003: ACCEPT — generator renders existing `.forge/prompts` templates without modifying repository files.
- AC-004: ACCEPT — generator substitutes `TASK_ID`, `TASK_TITLE`, `REPO_PATH`, and `BRANCH_NAME`.
- AC-005: ACCEPT — optional `PR_NUMBER` substitution works.
- AC-006: ACCEPT — unknown roles, invalid task IDs, missing task contracts, and missing templates fail clearly.
- AC-007: ACCEPT — documentation explains usage, arguments, examples, and supported roles.
- AC-008: ACCEPT — generator does not create PRs, merge branches, call AI APIs, or modify task state.
- AC-009: ACCEPT — shell syntax check passes.
- AC-010: ACCEPT — Forge verify passes.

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

    - [ ] `TASK-0030` — Add prompt generator for Forge roles (`ready_for_pr`).

    - [ ] Prepare PR for `TASK-0030`.

This keeps the completion PR flow compatible with the TASK-0029 board-format hardening.

## Risks

No blocking risks found.

## Decision

ACCEPT.

TASK-0030 may proceed to implementation PR.

## Outcome

ACCEPT
