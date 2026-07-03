---
schema_version: 1
task_id: TASK-0029
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0029 Plan — Canonical ready_for_pr Task Board Format

## Summary

READY_FOR_APPROVAL.

TASK-0029 will document and reinforce the canonical `ready_for_pr` task board format required by `complete-task.mjs`.

This task exists because TASK-0028 exposed a workflow sharp edge: implementation PR merge succeeded, but completion PR creation failed because `docs/TASKS.md` did not match the strict format expected by the completion command.

The fix in this task is intentionally documentation/template hardening only. It will not change validator behavior, operator scripts, CLI commands, or tests.

## Problem

`complete-task.mjs` expects these exact task board lines before completing a task:

- Now line:
  - `[ ] \`TASK-XXXX\` — Task title (\`ready_for_pr\`).`

- Next line:
  - `[ ] Prepare PR for \`TASK-XXXX\`.`

If review or PR guidance writes a different board line, completion fails even when the task contract, artifacts, CI, and implementation PR are correct.

## Planned Files

- `.forge/prompts/reviewer.md`
- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`

## Documentation Plan

`docs/PROMPT_TEMPLATES.md` will document the canonical `ready_for_pr` board format and explain why it matters.

`docs/OPERATOR_SCRIPTS.md` will document the completion precondition so operators know the board must match the expected format before running completion PR flow.

## Prompt Template Plan

`reviewer.md` will tell the reviewer role to set the canonical task board format when accepting a task and moving it to `ready_for_pr`.

`implementation-pr.md` will explain that the implementation PR must preserve the canonical `ready_for_pr` board format on `main`; the implementation PR must not complete the task.

`completion-pr.md` will explain that completion requires the canonical `ready_for_pr` board format before running completion commands.

## Out of Scope

This task does not:

- build the prompt generator
- change `complete-task.mjs`
- change validator tests
- change operator scripts
- change GitHub Actions
- add new CLI commands

## Testing Plan

Tester should verify:

- docs state the exact canonical Now line
- docs state the exact canonical Next line
- reviewer prompt instructs canonical board update on ACCEPT
- implementation PR prompt says to preserve the canonical board format
- completion PR prompt states the canonical board precondition
- operator documentation mentions completion precondition and expected board format
- task board moves prompt generator follow-up to TASK-0030
- changed files stay inside `allowed_files`
- Forge verify passes

## Expected Outcome

TASK-0029 should reduce the chance of repeating the TASK-0028 completion failure.

After this task, future review/PR guidance should keep the board compatible with `complete-task.mjs`.

## Outcome

READY_FOR_APPROVAL
