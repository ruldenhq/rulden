---
schema_version: 1
task_id: TASK-0044
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0044/plan-001.md
---

# TASK-0044 Build Report — Add Forge post-task check command

## Summary

Implemented a first-class read-only Forge post-task check command.

Primary command:

    forge task check -- --id TASK-XXXX

Direct node command:

    node tools/forge-validator/src/cli.mjs task check -- --id TASK-XXXX

## Files changed

- tools/forge-validator/src/post-task-check.mjs
- tools/forge-validator/src/cli.mjs
- tools/forge-validator/test/post-task-check.test.mjs
- tools/forge-validator/package.json
- .forge/artifacts/TASK-0044/build-report-001.md
- .forge/tasks/TASK-0044.yaml
- docs/TASKS.md

## Implementation details

Added a focused post-task check module with:

- argument parsing;
- task id validation;
- task status parsing;
- task board no-active-task detection;
- read-only git branch and working tree checks;
- full Forge verification delegation;
- report rendering;
- script main entrypoint.

Added CLI routing for:

    task check

The implementation keeps the command read-only. It performs inspection and verification only.

## Validation

Ran command smoke checks:

- task check help exits successfully;
- missing --id exits non-zero;
- malformed task id exits non-zero.

Ran focused tests:

- post-task-check.test.mjs
- cli.test.mjs

Ran full Forge verification after implementation.

## Outcome

Build completed successfully and is ready for tester validation.
