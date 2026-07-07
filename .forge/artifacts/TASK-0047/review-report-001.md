---
schema_version: 1
task_id: TASK-0047
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0047/plan-001.md
  - .forge/artifacts/TASK-0047/build-report-001.md
  - .forge/artifacts/TASK-0047/test-report-001.md
---

# TASK-0047 Review Report — Use Forge task check command in recommendations

## Summary

Review outcome: ACCEPT.

TASK-0047 successfully updates current human-facing post-task-check recommendations to use the first-class Forge command:

    forge task check -- --id TASK-XXXX

instead of exposing the raw shell implementation detail as the primary suggested command:

    bash scripts/operator/post-task-check.sh TASK-XXXX

## Reviewed changes

Source:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`

Tests:

- `tools/forge-validator/test/pr-status.test.mjs`

Workflow artifacts:

- `.forge/artifacts/TASK-0047/plan-001.md`
- `.forge/artifacts/TASK-0047/build-report-001.md`
- `.forge/artifacts/TASK-0047/test-report-001.md`
- `.forge/tasks/TASK-0047.yaml`
- `docs/TASKS.md`

## Acceptance criteria review

### AC-01 — Forge Next completed-task recommendation

PASS.

`forge next` completed-task post-task-check recommendation now uses:

    forge task check -- --id TASK-XXXX

### AC-02 — Forge PR Status completion-merged recommendation

PASS.

`forge pr status` merged completion PR recommendation paths now use:

    forge task check -- --id TASK-XXXX

### AC-03 — Completion branch behavior preserved

PASS.

Completion branch detection and merged completion PR behavior are preserved. The semantic action remains post-task checking; only the suggested command changed.

### AC-04 — Raw script remains supported

PASS.

`scripts/operator/post-task-check.sh` remains unchanged.

### AC-05 — Focused tests updated

PASS.

Focused pr-status coverage now asserts:

    forge task check -- --id TASK-0042

### AC-06 — No stale primary recommendation

PASS.

Touched source/tests no longer contain primary `suggestedCommand` or focused expected assertions for raw `bash scripts/operator/post-task-check.sh ...`.

### AC-07 — Full verification passes

PASS.

Full Forge verification passes.

## Validation performed

Focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Additional review checks:

- Compared changed files against `origin/main`.
- Confirmed all changed files are within TASK-0047 scope.
- Confirmed `scripts/operator/post-task-check.sh` is unchanged.
- Confirmed `forge task check -- --id ...` appears in updated source/tests.
- Confirmed stale raw primary post-task-check recommendations are absent from touched source/tests.

## Risk assessment

Low.

The implementation changes recommendation strings and focused expectations only. It does not alter post-task check semantics, shell script behavior, lifecycle status calculation, PR detection, or completion-branch logic.

## Outcome

ACCEPT.

TASK-0047 is ready for implementation PR creation.
