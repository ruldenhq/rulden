---
schema_version: 1
task_id: TASK-0046
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0046 Plan — Use Forge PR commands in recommendations

## Goal

Update Forge's human-facing recommendations so the workflow now points operators to the new `forge pr ...` command surface delivered by TASK-0045 instead of recommending raw `bash scripts/operator/...` entrypoints as the primary path.

This is a UX consistency task, not a behavior rewrite.

## Problem

TASK-0045 added and dogfooded these commands:

    forge pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"
    forge pr merge-implementation -- --pr 123 --id TASK-XXXX --branch task/TASK-XXXX-example
    forge pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX
    forge pr merge-completion -- --pr 124 --id TASK-XXXX --branch chore/complete-TASK-XXXX

However, after TASK-0045 completion, `forge next` and `forge pr status` still recommend direct shell scripts for create/merge actions.

That leaves the product in a half-migrated state:

- the new command surface exists;
- the operator can use it manually;
- but the tool itself still teaches the older raw script interface.

## Scope

Update only recommendation strings and tests around those recommendation strings.

Allowed implementation targets:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

Do not change the operator scripts.

## Required recommendation changes

### Forge Next

For ready-for-pr task branch implementation PR creation, recommend:

    forge pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"

For ready-for-pr main branch completion PR creation, recommend:

    forge pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX

### Forge PR Status

For implementation PR creation, recommend:

    forge pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"

For implementation PR merge, recommend:

    forge pr merge-implementation -- --pr 123 --id TASK-XXXX --branch task/TASK-XXXX-example

For completion PR creation, recommend:

    forge pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX

For completion PR merge, recommend:

    forge pr merge-completion -- --pr 124 --id TASK-XXXX --branch chore/complete-TASK-XXXX

## Compatibility requirement

Raw scripts must remain available and untouched:

- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`

This task must not remove direct script support.

The direct scripts remain implementation details and escape hatches. The new Forge commands become the primary recommended path.

## Implementation approach

1. Inspect current recommendation builders in `next.mjs` and `pr-status.mjs`.
2. Replace primary suggested command strings with the corresponding `forge pr ...` command.
3. Keep existing state detection logic unchanged.
4. Keep existing PR status/check classification unchanged.
5. Update focused tests that assert suggested command text.
6. Add negative or targeted assertions where useful to ensure raw scripts are not the primary recommendation for create/merge actions.
7. Run focused tests.
8. Run full Forge verification.

## Test plan

Run:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs
    pnpm -C tools/forge-validator verify

Expected:

- Focused next/pr-status tests pass.
- Full Forge verification passes.
- No protected operator script changes.
- `forge next` still routes states correctly.
- `forge pr status` still routes states correctly.
- Only recommendation command strings change.

## Acceptance criteria mapping

### AC-01

Covered by updated `next.test.mjs` assertion for ready-for-pr task branch with missing implementation PR.

### AC-02

Covered by updated `next.test.mjs` assertion for ready-for-pr main branch needing completion PR.

### AC-03

Covered by updated `pr-status.test.mjs` assertion for passing mergeable implementation PR.

### AC-04

Covered by updated `pr-status.test.mjs` assertions for completion PR creation and merge paths.

### AC-05

Covered by focused assertions that primary suggested commands use `forge pr ...` rather than raw `bash scripts/operator/...`.

### AC-06

Protected files are checked by workflow; this task does not touch operator scripts.

### AC-07

Covered by focused next/pr-status tests.

### AC-08

Covered by full `pnpm -C tools/forge-validator verify`.

## Risk assessment

Low risk.

The task changes recommendation text, not the underlying operator behavior. The main risk is breaking expected test fixtures or missing one state path. That is mitigated by focused tests on both `next` and `pr-status`.

## Out of scope reminders

Do not:

- edit operator shell scripts;
- change PR merge behavior;
- change GitHub CLI usage;
- add new PR operator commands;
- modify workflow semantics.
