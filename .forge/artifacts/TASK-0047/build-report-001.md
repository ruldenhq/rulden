---
schema_version: 1
task_id: TASK-0047
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0047/plan-001.md
---

# TASK-0047 Build Report — Use Forge task check command in recommendations

## Summary

Implemented TASK-0047.

Current human-facing post-task-check recommendations now use the first-class Forge command:

    forge task check -- --id TASK-XXXX

instead of exposing the raw shell implementation detail:

    bash scripts/operator/post-task-check.sh TASK-XXXX

## Files changed

Source:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`

Tests:

- `tools/forge-validator/test/pr-status.test.mjs`

Workflow:

- `.forge/artifacts/TASK-0047/build-report-001.md`
- `.forge/tasks/TASK-0047.yaml`
- `docs/TASKS.md`

## Behavior changed

Updated post-task check suggested commands in:

- `forge next` completed-task recommendation.
- `forge pr status` merged completion PR recommendation paths.

## Compatibility

The shell script remains unchanged:

- `scripts/operator/post-task-check.sh`

It remains available as the compatibility/operator implementation entrypoint. TASK-0047 only changes the primary recommendation surface.

## Validation

Executed focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs

Executed full verification:

    pnpm -C tools/forge-validator verify

Executed targeted scans confirming:

- `forge task check -- --id ...` appears in the updated source/tests.
- touched source/tests no longer contain primary `suggestedCommand` or focused expected assertions for `bash scripts/operator/post-task-check.sh ...`.
- `scripts/operator/post-task-check.sh` remains unchanged.

## Outcome

Build completed successfully and is ready for tester validation.
