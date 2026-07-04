---
schema_version: 1
task_id: TASK-0032
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0032 Plan — Improve Prompt Generator UX

## Summary

READY_FOR_APPROVAL.

TASK-0032 will improve `scripts/operator/prompt.sh` for day-to-day operator usage.

The current script already renders role prompt templates and is protected by automated tests. This task will make it more convenient by adding help/list modes and active-task auto-detection.

## Problem

After TASK-0030 and TASK-0031, the prompt generator works and is tested, but its normal usage is still slightly repetitive:

    bash scripts/operator/prompt.sh builder TASK-0032
    bash scripts/operator/prompt.sh reviewer TASK-0032

During an active Forge task, the task ID is already present in `docs/TASKS.md`.

The operator should be able to run:

    bash scripts/operator/prompt.sh builder

and have the script resolve the active task automatically.

The script should also expose discoverable usage information:

    bash scripts/operator/prompt.sh --help
    bash scripts/operator/prompt.sh --list

## Planned Behavior

### Existing explicit usage must keep working

The following must continue to work:

    bash scripts/operator/prompt.sh builder TASK-0032
    bash scripts/operator/prompt.sh implementation-pr TASK-0032 66
    bash scripts/operator/prompt.sh completion-pr TASK-0032 67

### New help mode

The script should support:

    bash scripts/operator/prompt.sh --help
    bash scripts/operator/prompt.sh -h

The help output should include:

- usage forms
- supported roles
- active task auto-detection behavior
- optional PR number behavior
- examples

### New role list mode

The script should support:

    bash scripts/operator/prompt.sh --list

The output should list all supported roles:

- planner
- builder
- tester
- reviewer
- recovery
- implementation-pr
- completion-pr

### New active-task auto-detection

The script should support:

    bash scripts/operator/prompt.sh builder

When `TASK_ID` is omitted, the script should read `docs/TASKS.md`, inspect the `## Now` section, and extract exactly one active task ID.

It should support both active board formats used by this project:

    - [ ] TASK-0032 — Improve prompt generator UX.

and:

    - [ ] `TASK-0032` — Improve prompt generator UX (`ready_for_pr`).

If the `## Now` section contains:

    - [ ] No active task.

the script should fail clearly.

If the board cannot be parsed or contains an ambiguous active state, the script should fail clearly.

## Implementation Notes

`prompt.sh` should remain shell-based.

Recommended internal functions:

- `usage`
- `list_roles`
- `is_known_role`
- `resolve_active_task_id`
- `render_template`

The script should continue to:

- resolve repo root using `git rev-parse --show-toplevel`
- read `.forge/tasks/${TASK_ID}.yaml`
- read `.forge/prompts/${ROLE}.md`
- substitute:
  - `{{TASK_ID}}`
  - `{{TASK_TITLE}}`
  - `{{REPO_PATH}}`
  - `{{BRANCH_NAME}}`
  - `{{PR_NUMBER}}`
- print to stdout only
- avoid repository mutation

## Test Plan

The existing prompt generator test file should be expanded.

Tests should cover:

- `--help`
- `-h`
- `--list`
- explicit usage still working
- role-only usage resolving the active task from `docs/TASKS.md`
- role-only usage with optional PR number if supported by argument layout
- no active task failure
- unparseable or ambiguous active task failure
- unknown roles still failing clearly
- invalid task IDs still failing clearly
- prompt rendering still not modifying repository state

The tests should avoid brittle full-template assertions. They should check stable contract-level behavior.

## Documentation Plan

Update:

- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`

Documentation should show:

- explicit usage
- active-task shorthand usage
- help usage
- list usage
- implementation/completion PR examples with PR number

## Acceptance Criteria Mapping

- AC-001: help mode will be added.
- AC-002: role listing mode will be added.
- AC-003: explicit usage will be preserved and tested.
- AC-004: active-task auto-detection will be added and tested.
- AC-005: no-active-task failure will be added and tested.
- AC-006: unparseable board failure will be added and tested.
- AC-007: optional PR number substitution will remain tested.
- AC-008: unknown role and invalid task ID failures will remain tested.
- AC-009: automated tests will cover the new UX behavior.
- AC-010: docs will be updated with usage examples.
- AC-011: rendering will remain read-only.
- AC-012: Forge verify must pass.

## Out of Scope

This task will not:

- add new prompt roles
- change prompt template wording
- call OpenAI APIs
- add autonomous agent execution
- create or merge PRs from the prompt generator
- change Forge lifecycle semantics
- publish a release

## Risks

The active-task parser should be conservative.

It should not guess from Completed, Later, or arbitrary task IDs elsewhere in the file.

It should only use the `## Now` section and should fail rather than guess when the board is ambiguous.

## Expected Outcome

After TASK-0032, prompt generation should be easier during normal work:

    bash scripts/operator/prompt.sh builder

should work when one active task exists, while explicit usage remains available for scripts and edge cases.

## Outcome

READY_FOR_APPROVAL
