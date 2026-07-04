---
schema_version: 1
task_id: TASK-0034
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0034 Plan — Prepare Forge v0.3.0 Release Notes

## Summary

Prepare `docs/releases/v0.3.0.md`.

This task documents the next release milestone after v0.2.2.

It does not create the git tag, push the tag, create a GitHub release, or change runtime behavior.

## Release Scope

Forge v0.3.0 should summarize the operator-workflow milestone completed after v0.2.2.

Relevant completed tasks:

- TASK-0027 — Add local operator scripts for Forge PR workflow.
- TASK-0028 — Add role prompt templates for Forge workflow.
- TASK-0029 — Document canonical ready_for_pr task board format.
- TASK-0030 — Add prompt generator for Forge roles.
- TASK-0031 — Add automated tests for prompt generator.
- TASK-0032 — Improve prompt generator UX.
- TASK-0033 — Add Forge prompt CLI command.

## Planned File Changes

Allowed task files:

- `.forge/tasks/TASK-0034.yaml`
- `.forge/artifacts/TASK-0034/plan-001.md`
- `.forge/artifacts/TASK-0034/build-report-001.md`
- `.forge/artifacts/TASK-0034/test-report-001.md`
- `.forge/artifacts/TASK-0034/review-report-001.md`
- `docs/TASKS.md`
- `docs/releases/v0.3.0.md`

No runtime, validator, workflow, role, prompt generator, or CLI implementation files should be changed.

## Release Notes Structure

Create `docs/releases/v0.3.0.md` with sections similar to previous release notes:

1. Title

       # Forge v0.3.0 Release Notes

2. Release preparation disclaimer

   State that this document prepares release notes only.

3. Release summary

   Explain that v0.3.0 is an operator workflow and prompt system release.

4. What changed since v0.2.2

   Summarize the completed tasks from TASK-0027 through TASK-0033.

5. Operator workflow improvements

   Cover local operator scripts for:
   - state checks
   - PR creation
   - PR checks
   - implementation PR merge
   - completion PR creation/check/merge
   - post-task checks

6. Prompt workflow improvements

   Cover:
   - role prompt templates
   - prompt generator
   - prompt generator UX
   - active task shorthand
   - PR number shorthand
   - help/list behavior
   - failure behavior

7. Forge prompt CLI command

   Cover:
   - `forge prompt ROLE [TASK_ID] [PR_NUMBER]`
   - `forge prompt --help`
   - `forge prompt --list`
   - lower-level script fallback
   - read-only behavior

8. Verification baseline

   Include expected baseline:

       tests 239
       pass 239
       fail 0
       Forge contract validation passed.

9. What this release does not include

   State explicitly:
   - no tag created
   - no GitHub release created
   - no package publishing
   - no runtime behavior changes from this release notes task
   - no validator behavior changes from this release notes task
   - no workflow/role contract changes from this release notes task

10. Later tagging checklist

   Include checklist for a later task:
   - ensure no active task
   - confirm `docs/releases/v0.3.0.md` exists
   - confirm tag `v0.3.0` does not already exist
   - run verify
   - create tag `v0.3.0`
   - push tag
   - create GitHub release using these notes
   - verify release appears on GitHub

## Testing Approach

Run:

    pnpm -C tools/forge-validator verify

Also run content checks:

    test -f docs/releases/v0.3.0.md
    grep -Fq "Forge v0.3.0 Release Notes" docs/releases/v0.3.0.md
    grep -Fq "TASK-0027" docs/releases/v0.3.0.md
    grep -Fq "TASK-0033" docs/releases/v0.3.0.md
    grep -Fq "forge prompt ROLE [TASK_ID] [PR_NUMBER]" docs/releases/v0.3.0.md
    grep -Fq "does not create the git tag" docs/releases/v0.3.0.md
    grep -Fq "Forge contract validation passed" docs/releases/v0.3.0.md

## Acceptance Criteria Mapping

- AC-001: create `docs/releases/v0.3.0.md`.
- AC-002: summarize the milestone after v0.2.2.
- AC-003: cover local operator scripts and PR workflow improvements.
- AC-004: cover role prompt templates and prompt generator improvements.
- AC-005: cover the Forge prompt CLI command.
- AC-006: include verification baseline and recommended pre-tag checks.
- AC-007: include later tagging checklist.
- AC-008: clearly state that this task does not create a tag or GitHub release.
- AC-009: avoid implementation/runtime/validator/contract behavior changes.
- AC-010: verify passes.

## Out of Scope

Do not:

- create the v0.3.0 git tag
- push any release tag
- create a GitHub release
- change runtime behavior
- change validator behavior
- change workflow contracts
- change role contracts
- change prompt generator behavior
- change CLI behavior

## Expected Outcome

A high-quality `docs/releases/v0.3.0.md` exists and accurately captures the operator workflow / prompt system milestone.

The task should then proceed to build, test, review, implementation PR, and completion PR using the normal Forge workflow.
