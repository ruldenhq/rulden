---
schema_version: 1
task_id: TASK-0046
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0046/plan-001.md
---

# TASK-0046 Build Report — Use Forge PR commands in recommendations

## Summary

Implemented TASK-0046.

Forge lifecycle and PR-status recommendations now use the Forge PR operator command surface introduced by TASK-0045 instead of presenting raw operator shell scripts as the primary suggested commands.

## Files changed

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

## Recommendation changes

Updated Forge Next recommendations:

- implementation PR creation:
  - from raw `bash scripts/operator/create-implementation-pr.sh ...`
  - to `forge pr create-implementation -- --id ... --title ...`
- completion PR creation:
  - from raw `bash scripts/operator/create-completion-pr.sh ...`
  - to `forge pr create-completion -- --id ... --branch ...`

Updated Forge PR Status recommendations:

- implementation PR creation:
  - `forge pr create-implementation -- --id ... --title ...`
- implementation PR merge:
  - `forge pr merge-implementation -- --pr ... --id ... --branch ...`
- completion PR creation:
  - `forge pr create-completion -- --id ... --branch ...`
- completion PR merge:
  - `forge pr merge-completion -- --pr ... --id ... --branch ...`

## Compatibility

The existing operator scripts remain unchanged and available:

- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`

The scripts are still the implementation layer. The Forge commands are now the primary recommended operator interface.

## Validation

Executed:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs
    pnpm -C tools/forge-validator verify

Also checked that no primary `suggestedCommand` or focused assertion in the updated recommendation files still points to raw `bash scripts/operator/...` PR create/merge commands.

## Build correction

The first build retry correctly updated implementation and most tests, but one dirty-tree guidance assertion in `next.test.mjs` still expected the old raw completion script string. That stale test expectation was updated to the new `forge pr create-completion` recommendation.

## Outcome

Build completed successfully and is ready for tester validation.
