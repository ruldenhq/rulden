---
schema_version: 1
task_id: TASK-0031
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0031 Plan — Automated Tests for Prompt Generator

## Summary

READY_FOR_APPROVAL.

TASK-0031 will add permanent automated tests for `scripts/operator/prompt.sh`.

The purpose is to make the prompt generator part of the Forge verification contract, so future changes cannot silently break role prompt rendering, placeholder substitution, or failure behavior.

## Problem

TASK-0030 added a useful local operator helper:

    scripts/operator/prompt.sh

It was manually tested during the task lifecycle, but those checks currently live only in task artifacts and operator logs.

That means future changes could break the prompt generator without `pnpm -C tools/forge-validator verify` catching the regression.

TASK-0031 fixes that by adding a dedicated automated test file and wiring it into the existing validator test command.

## Planned Files

- `tools/forge-validator/test/prompt-generator.test.mjs`
- `tools/forge-validator/package.json`

Lifecycle files:

- `.forge/tasks/TASK-0031.yaml`
- `.forge/artifacts/TASK-0031/plan-001.md`
- `.forge/artifacts/TASK-0031/build-report-001.md`
- `.forge/artifacts/TASK-0031/test-report-001.md`
- `.forge/artifacts/TASK-0031/review-report-001.md`
- `docs/TASKS.md`

## Test Design

The new test file will use Node's built-in test runner.

It should resolve the repository root from the test location and run commands against the actual local repository.

The test suite should cover:

- shell syntax validation for `scripts/operator/prompt.sh`
- successful rendering for all supported roles
- placeholder substitution for:
  - `TASK_ID`
  - `TASK_TITLE`
  - `REPO_PATH`
  - `BRANCH_NAME`
  - `PR_NUMBER`
- absence of unresolved common placeholders in rendered prompts
- clear failure for unknown roles
- clear failure for invalid task IDs
- clear failure for missing task contracts
- clear failure for missing templates
- no working tree mutation from rendering prompts

## Supported Roles to Test

- `planner`
- `builder`
- `tester`
- `reviewer`
- `recovery`
- `implementation-pr`
- `completion-pr`

## Negative Cases

The test suite should check that these cases fail with non-zero exit code and useful stderr:

- unknown role
- invalid task ID
- missing task contract
- missing template

For the missing template case, the test should temporarily rename an existing prompt template and restore it in a `finally` block.

## Working Tree Safety

The test suite should compare `git status --porcelain` before and after prompt rendering.

If prompt rendering modifies the working tree, the test must fail.

## Package Script Wiring

`tools/forge-validator/package.json` should be updated so the existing test command includes:

    ./test/prompt-generator.test.mjs

This keeps the new test included in:

    pnpm -C tools/forge-validator verify

## Testing Plan

Tester should run:

    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator verify

The test report should confirm:

- new test file exists
- package script includes the new test file
- shell syntax validation is tested
- all roles render successfully
- common placeholders are substituted
- unresolved common placeholders are absent
- failure modes are tested
- rendering does not mutate the working tree
- Forge verify passes

## Out of Scope

This task does not:

- add new prompt generator features
- redesign prompt templates
- change GitHub Actions behavior
- call AI APIs
- add autonomous agent behavior
- publish packages
- create release notes

## Risk Notes

The missing template test must be careful to restore the renamed template even if assertions fail.

The test should avoid relying on exact wording of full prompt templates. It should check stable contract-level behavior instead.

## Expected Outcome

After TASK-0031, `pnpm -C tools/forge-validator verify` should permanently protect the prompt generator from regressions.

## Outcome

READY_FOR_APPROVAL
