---
schema_version: 1
task_id: TASK-0044
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0044/plan-001.md
  - .forge/artifacts/TASK-0044/build-report-001.md
---

# TASK-0044 Test Report — Add Forge post-task check command

## Summary

Tester validation passed for TASK-0044.

The new Forge post-task check command was validated through command smoke tests, focused unit tests, and full Forge verification.

## Commands validated

Help path:

    node tools/forge-validator/src/cli.mjs task check --help

Invalid invocation paths:

    node tools/forge-validator/src/cli.mjs task check
    node tools/forge-validator/src/cli.mjs task check -- --id TASK-44

Current-branch negative path:

    node tools/forge-validator/src/cli.mjs task check -- --id TASK-0044

The current-branch check is expected to fail during tester stage because TASK-0044 is still in_progress and the repository is on a task branch, not main after completion merge.

## Test coverage

Focused tests covered:

- parser accepts --id TASK-XXXX;
- parser accepts optional pnpm separator;
- parser rejects missing task id;
- parser rejects invalid task id;
- parser rejects unknown arguments;
- parser supports help;
- task status parsing;
- task board no-active-task detection;
- passing post-task status collection;
- failure outside main branch;
- failure on dirty working tree;
- failure when task is not completed;
- failure when task board still has an active task;
- failure when Forge verify fails;
- report rendering;
- CLI help dispatch.

## Mutation check

The command smoke tests were followed by a working-tree check. No repository mutation was detected.

## Verification results

Focused test result:

    PASS

Full Forge verify result:

    PASS

## Outcome

TASK-0044 implementation is ready for review.

## Tester correction

A live negative smoke run exposed that the delegated CLI process initially resolved the repository root as `tools/forge-validator` instead of the repository root. This was corrected before review by adding default repository-root resolution based on the module location.

Additional validation after the correction:

- default repository root resolves to the project root;
- `.forge/tasks` is found from the default root;
- `docs/TASKS.md` is found from the default root;
- `task check -- --id TASK-0044` still exits non-zero on the task branch, but now for the intended reasons: not on `main`, task not completed, and active task still present.
