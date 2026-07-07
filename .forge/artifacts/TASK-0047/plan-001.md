---
schema_version: 1
task_id: TASK-0047
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0047 Plan — Use Forge task check command in recommendations

## Summary

TASK-0047 continues the Forge operator UX cleanup started by TASK-0044, TASK-0045, and TASK-0046.

The repository already has a first-class Forge post-task check command:

    forge task check -- --id TASK-XXXX

But some human-facing recommendations still expose the raw shell implementation detail:

    bash scripts/operator/post-task-check.sh TASK-XXXX

This task will update those primary recommendations to use the Forge command surface while preserving the legacy shell script as a supported implementation entrypoint.

## Current anchors

Observed raw post-task-check recommendation anchors:

- `tools/forge-validator/src/next.mjs`
  - completed task state recommends `bash scripts/operator/post-task-check.sh ...`
- `tools/forge-validator/src/pr-status.mjs`
  - merged completion PR state recommends `bash scripts/operator/post-task-check.sh ...`
  - main/ready completion flow also contains a raw post-task-check recommendation path
- `tools/forge-validator/test/pr-status.test.mjs`
  - assertion still expects `bash scripts/operator/post-task-check.sh TASK-0042`

Historical docs and older artifacts contain references to the shell script. Those are not automatically in implementation scope unless they are current operator-facing recommendation text.

## Goal

Change current primary operator recommendations from:

    bash scripts/operator/post-task-check.sh TASK-XXXX

to:

    forge task check -- --id TASK-XXXX

## In scope

Source files:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`

Test files:

- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

Optional documentation updates only if current user-facing docs explicitly recommend the old shell command as the preferred command:

- `docs/PROMPT_TEMPLATES.md`
- `.forge/prompts/completion-pr.md`
- `docs/OPERATOR_SCRIPTS.md`

## Out of scope

Do not remove or break:

- `scripts/operator/post-task-check.sh`
- `tools/forge-validator/src/post-task-check.mjs`
- CLI routing for `forge task check`
- historical artifact text under `.forge/artifacts/TASK-00XX/...`
- release notes history

Historical references are allowed to remain historical. This task targets current recommendations.

## Implementation approach

1. Update `tools/forge-validator/src/next.mjs`.

   Replace completed-task post-task check recommendations with:

       forge task check -- --id ${taskId}

2. Update `tools/forge-validator/src/pr-status.mjs`.

   Replace post-task check recommendations after merged completion PR states with:

       forge task check -- --id ${taskId}

3. Update focused tests.

   Replace stale assertions that expect:

       bash scripts/operator/post-task-check.sh TASK-0042

   with:

       forge task check -- --id TASK-0042

4. Add or update focused coverage if needed.

   Existing tests may be enough if they assert the changed recommendations directly. If a source branch has no explicit test, add a minimal focused test.

5. Preserve compatibility.

   Do not change the shell script. The shell script remains available for direct use and may continue to appear in implementation documentation.

## Acceptance criteria

### AC-01 — Forge Next completed-task recommendation

`forge next` / `detectNextPhase` must recommend:

    forge task check -- --id TASK-XXXX

instead of:

    bash scripts/operator/post-task-check.sh TASK-XXXX

when a task is completed and post-task checks are the next safe operator action.

### AC-02 — Forge PR Status completion-merged recommendation

`forge pr status` / `computePrStatusNextAction` must recommend:

    forge task check -- --id TASK-XXXX

instead of:

    bash scripts/operator/post-task-check.sh TASK-XXXX

when the completion PR is merged and the next action is the post-task check.

### AC-03 — Completion branch behavior preserved

Completion branch detection, merged completion PR handling, and post-task check action text must remain semantically the same except for the suggested command string.

### AC-04 — Raw script remains supported

`scripts/operator/post-task-check.sh` must remain unchanged and executable as the compatibility/operator implementation entrypoint.

### AC-05 — Focused tests updated

Focused tests for `next` and/or `pr-status` must assert the new Forge task check recommendation.

### AC-06 — No stale primary recommendation

Touched source/tests must not contain primary `suggestedCommand` expectations for:

    bash scripts/operator/post-task-check.sh TASK-XXXX

### AC-07 — Full verification passes

`pnpm -C tools/forge-validator verify` must pass.

## Validation plan

Run focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs

Run full verification:

    pnpm -C tools/forge-validator verify

Run targeted stale recommendation scan:

    grep -RIn -E 'suggestedCommand:.*post-task-check\.sh|post-task-check\.sh TASK-0042'       tools/forge-validator/src/next.mjs       tools/forge-validator/src/pr-status.mjs       tools/forge-validator/test/next.test.mjs       tools/forge-validator/test/pr-status.test.mjs

Expected result after implementation: no primary raw post-task-check recommendations in touched source/tests.

## Risk assessment

Low.

The change is a recommendation-string update, not a workflow semantic change. The largest risk is over-cleaning historical documentation or breaking the shell script compatibility path. Avoid that by restricting implementation to current recommendation surfaces and focused tests.

## Expected files

Likely implementation files:

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`

Required workflow files:

- `.forge/artifacts/TASK-0047/plan-001.md`
- `.forge/tasks/TASK-0047.yaml`
- `docs/TASKS.md`
