---
schema_version: 1
task_id: TASK-0046
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0046/plan-001.md
  - .forge/artifacts/TASK-0046/build-report-001.md
  - .forge/artifacts/TASK-0046/test-report-001.md
---

# TASK-0046 Review Report — Use Forge PR commands in recommendations

## Summary

Review outcome: ACCEPT.

TASK-0046 successfully updates Forge Next and Forge PR Status so operator-facing PR create/merge recommendations use the Forge PR command surface delivered by TASK-0045.

## Reviewed changes

Changed source files:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`

Changed test files:

- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

Workflow artifacts and task board updates:

- `.forge/artifacts/TASK-0046/plan-001.md`
- `.forge/artifacts/TASK-0046/build-report-001.md`
- `.forge/artifacts/TASK-0046/test-report-001.md`
- `.forge/tasks/TASK-0046.yaml`
- `docs/TASKS.md`

## Acceptance criteria review

### AC-01

PASS.

`forge next` now recommends:

    forge pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"

for ready-for-pr task branches that need an implementation PR.

### AC-02

PASS.

`forge next` now recommends:

    forge pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX

for ready-for-pr main branch completion PR creation.

### AC-03

PASS.

`forge pr status` now recommends:

    forge pr merge-implementation -- --pr ... --id ... --branch ...

for mergeable implementation PRs with passing checks.

### AC-04

PASS.

`forge pr status` now recommends Forge commands for completion PR create and merge paths:

    forge pr create-completion -- --id ... --branch ...
    forge pr merge-completion -- --pr ... --id ... --branch ...

### AC-05

PASS.

Raw `bash scripts/operator/...` PR create/merge scripts are no longer primary `suggestedCommand` recommendations in the touched recommendation source/tests.

### AC-06

PASS.

Protected operator scripts remain unchanged.

### AC-07

PASS.

Focused `next` and `pr-status` tests cover the updated recommendations.

### AC-08

PASS.

Full Forge verification passes.

## Validation performed

Focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Additional review checks:

- Compared changed files against `origin/main`.
- Confirmed all changed files are within TASK-0046 scope.
- Confirmed protected operator scripts are unchanged.
- Confirmed `forge pr create-implementation`, `forge pr merge-implementation`, `forge pr create-completion`, and `forge pr merge-completion` recommendations are present.
- Confirmed stale raw PR script recommendation assertions are absent from touched source/tests.

## Risk assessment

Low.

The implementation changes recommendation strings and associated tests only. It does not alter PR detection logic, check classification, GitHub CLI behavior, or the underlying operator shell scripts.

## Outcome

ACCEPT.

TA-0046 is ready for implementation PR creation.
