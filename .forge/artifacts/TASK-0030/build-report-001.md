---
schema_version: 1
task_id: TASK-0030
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0030/plan-001.md
---

# TASK-0030 Build Report — Prompt Generator for Forge Roles

## Summary

READY_FOR_TEST.

Added a local operator prompt generator script that renders existing Forge role prompt templates with task-specific values.

## Files Created

- `scripts/operator/prompt.sh`

## Files Updated

- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `.forge/tasks/TASK-0030.yaml`
- `docs/TASKS.md`

## Implementation Notes

The generator is shell-based and dependency-light.

Usage:

    bash scripts/operator/prompt.sh ROLE TASK_ID [PR_NUMBER]

Supported roles:

- planner
- builder
- tester
- reviewer
- recovery
- implementation-pr
- completion-pr

The script maps roles to templates under `.forge/prompts/`, reads the selected task title from `.forge/tasks/TASK_ID.yaml`, resolves the repository root, reads the current Git branch, substitutes placeholders, and prints the rendered prompt to stdout.

Substituted placeholders:

- `{{TASK_ID}}`
- `{{TASK_TITLE}}`
- `{{REPO_PATH}}`
- `{{BRANCH_NAME}}`
- `{{PR_NUMBER}}`

The script does not modify repository files, create PRs, merge PRs, call AI APIs, or change task state.

## Acceptance Criteria Mapping

- AC-001: `scripts/operator/prompt.sh` exists.
- AC-002: Supported role mapping includes planner, builder, tester, reviewer, recovery, implementation-pr, and completion-pr.
- AC-003: The script renders existing `.forge/prompts` templates and prints to stdout.
- AC-004: The script substitutes `TASK_ID`, `TASK_TITLE`, `REPO_PATH`, and `BRANCH_NAME`.
- AC-005: The script supports optional `PR_NUMBER`.
- AC-006: The script fails clearly for invalid task IDs, unknown roles, missing task contracts, and missing templates.
- AC-007: Documentation explains usage, arguments, examples, and supported roles.
- AC-008: The generator does not create PRs, merge branches, call AI APIs, or modify task state.
- AC-009: Shell syntax check must pass.
- AC-010: Forge verify must pass.

## Checks

Builder should run:

    bash -n scripts/operator/prompt.sh
    bash scripts/operator/prompt.sh builder TASK-0030
    bash scripts/operator/prompt.sh implementation-pr TASK-0030 62
    pnpm -C tools/forge-validator verify

## Known Limitations

The generator renders prompts only. It intentionally does not execute AI workflows or automate Forge lifecycle transitions.

## Outcome

READY_FOR_TEST
