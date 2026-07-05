---
schema_version: 1
task_id: TASK-0038
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0038/plan-001.md
---

# Build Report for TASK-0038

## Summary

Implemented a read-only Forge PR status command.

The new command is available as:

`forge pr status`

The shorter alias also resolves to the same script:

`forge pr`

## Files changed

- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`
- `tools/forge-validator/test/cli.test.mjs`
- `tools/forge-validator/package.json`

## Behavior implemented

The command reports:

- current branch;
- clean or dirty working tree state;
- active task;
- task status;
- implementation PR state when applicable;
- completion PR state when applicable;
- PR checks summary;
- mergeability;
- next recommended operator action.

The command is read-only. It does not create branches, commits, pushes, pull requests, merges, tags, releases, or deployments.

## Testing

Ran targeted tests:

- `node --test tools/forge-validator/test/pr-status.test.mjs`
- `node --test tools/forge-validator/test/cli.test.mjs`

Ran full verification:

- `pnpm -C tools/forge-validator verify`

Also smoke-tested:

- `node tools/forge-validator/src/cli.mjs pr status`

## Result

READY_FOR_TEST.
