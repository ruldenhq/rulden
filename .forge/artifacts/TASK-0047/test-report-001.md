---
schema_version: 1
task_id: TASK-0047
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0047/plan-001.md
  - .forge/artifacts/TASK-0047/build-report-001.md
---

# TASK-0047 Test Report — Use Forge task check command in recommendations

## Summary

Tester validation passed.

TASK-0047 updates current human-facing post-task-check recommendations to use the first-class Forge command:

    forge task check -- --id TASK-XXXX

instead of exposing the raw shell implementation detail as the primary suggested command.

## Scope tested

Validated current recommendation surfaces in:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

## Checks performed

- Confirmed `forge task check -- --id ...` appears in the updated source/tests.
- Confirmed touched source/tests no longer contain primary `suggestedCommand` recommendations for raw post-task shell script usage.
- Confirmed focused next/pr-status tests pass.
- Confirmed full Forge verification passes.
- Confirmed `scripts/operator/post-task-check.sh` remains unchanged.

## Commands executed

Focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

## Results

- Focused next/pr-status tests: PASS.
- Full Forge verify: PASS.
- Raw primary recommendation scan: PASS.
- Protected shell script unchanged: PASS.

## Outcome

PASS.

TASK-0047 is ready for reviewer validation.
