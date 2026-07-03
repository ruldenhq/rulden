---
schema_version: 1
task_id: TASK-0028
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0028 Plan — Role Prompt Templates for Forge Workflow

## Summary

READY_FOR_APPROVAL.

TASK-0028 will add reusable prompt templates for the main Forge workflow roles:

- Planner
- Builder
- Tester
- Reviewer
- Recovery
- Implementation PR
- Completion PR

The goal is to reduce repeated ad-hoc ChatGPT instructions and create a stable prompt layer that guides AI-assisted work through the existing Forge lifecycle.

This task is intentionally limited to documentation and reusable markdown templates. It will not add a prompt generator, CLI command, validator changes, or operator script changes.

## Planned Files

- `.forge/prompts/README.md`
- `.forge/prompts/planner.md`
- `.forge/prompts/builder.md`
- `.forge/prompts/tester.md`
- `.forge/prompts/reviewer.md`
- `.forge/prompts/recovery.md`
- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`

## Prompt Directory Plan

`.forge/prompts/README.md` will explain:

- what the prompt templates are for
- when to use each template
- how templates fit into the Forge lifecycle
- what placeholders should be replaced before use
- what must not be bypassed

## Role Template Plan

`planner.md` will guide the AI to create a plan artifact from a task contract without implementing code early.

`builder.md` will guide the AI to implement only approved in-scope changes, stay within allowed files, and produce a build report.

`tester.md` will guide the AI to verify acceptance criteria, run required checks, and produce a test report.

`reviewer.md` will guide the AI to review task scope, artifacts, acceptance criteria, and test evidence before accepting or rejecting the task.

`recovery.md` will guide the AI to inspect failed state carefully, avoid destructive actions, and propose minimal recovery steps.

`implementation-pr.md` will guide the AI/operator through implementation PR creation and checking while preserving the task as `ready_for_pr`.

`completion-pr.md` will guide the AI/operator through completion PR creation and checking after implementation merge.

## Documentation Plan

`docs/PROMPT_TEMPLATES.md` will be user-facing documentation explaining:

- the role of prompt templates in Forge
- the recommended sequence
- how to copy and use templates
- how templates interact with task contracts, artifacts, checks, and operator scripts
- why prompt generation is out of scope for this task

## Design Principles

- Keep templates copy-ready.
- Keep templates generic across Forge-based projects.
- Make task contract and allowed files central.
- Require explicit artifact evidence.
- Warn against bypassing Planner, Builder, Tester, Reviewer, PR, and Completion stages.
- Avoid project-specific hardcoding where possible.
- Keep prompt generator work separate for a later task.

## Testing Plan

Tester should verify:

- `.forge/prompts` exists.
- All seven role templates exist.
- Prompt README exists.
- `docs/PROMPT_TEMPLATES.md` exists.
- Templates mention task contracts, allowed files, required artifacts, checks, and role expectations.
- Templates warn not to bypass the Forge lifecycle.
- Templates avoid unnecessary project-specific hardcoding.
- Forge verify passes.

## Out of Scope

This task does not add a prompt generator command, CLI command, validator changes, operator script changes, or project-specific application prompts.

## Outcome

READY_FOR_APPROVAL
