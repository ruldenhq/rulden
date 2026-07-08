---
schema_version: 1
task_id: TASK-0050
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0050/plan-001.md
---

# Build Report

## Summary

Implemented the approved TASK-0050 MVP: a local `forge run` command surface for safe operator runners.

Added supported commands:

- `forge run inspect -- --id TASK-XXXX`
- `forge run verify -- --id TASK-XXXX`

The implementation stays intentionally small. It does not automate branches, commits, PRs, merges, releases, deployments, or lifecycle artifact content generation.

## Changes

### CLI dispatch

Updated `tools/forge-validator/src/cli.mjs` so the top-level `run` command delegates to `tools/forge-validator/src/operator-runner.mjs`.

Updated CLI help so the new runner commands are visible next to existing Forge commands.

### Operator runner

Added `tools/forge-validator/src/operator-runner.mjs`.

Implemented:

- task ID validation for `TASK-XXXX`;
- parser support for optional `--` separator;
- `inspect` runner;
- `verify` runner;
- OS-temp log path generation;
- log file writing outside tracked project files;
- before/after state reporting for verify;
- real exit-code propagation from the verification command;
- clear errors for missing IDs, invalid IDs, unknown runner names, and missing task contracts.

### Tests

Added `tools/forge-validator/test/operator-runner.test.mjs`.

Updated `tools/forge-validator/test/cli.test.mjs`.

Updated `tools/forge-validator/package.json` so the new focused test is part of the normal `pnpm run test` suite.

### Documentation

Updated `docs/OPERATOR_SCRIPTS.md` with recommended usage and local fallback commands.

## Verification

Builder verification commands run:

- `node --test tools/forge-validator/test/cli.test.mjs tools/forge-validator/test/operator-runner.test.mjs`
- `pnpm -C tools/forge-validator verify`
- `node tools/forge-validator/src/cli.mjs run inspect -- --id TASK-0050`
- `node tools/forge-validator/src/cli.mjs run verify -- --id TASK-0050`

## Outcome

READY_FOR_TEST
