---
schema_version: 1
task_id: TASK-0044
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0044/plan-001.md
  - .forge/artifacts/TASK-0044/build-report-001.md
  - .forge/artifacts/TASK-0044/test-report-001.md
---

# TASK-0044 Review Report — Add Forge post-task check command

## Decision

ACCEPT.

TASK-0044 is ready for implementation PR.

## Review summary

The implementation adds a first-class read-only Forge post-task check command:

    forge task check -- --id TASK-XXXX

and direct node invocation:

    node tools/forge-validator/src/cli.mjs task check -- --id TASK-XXXX

The command verifies:

- current branch is main;
- working tree is clean;
- selected task contract exists;
- selected task status is completed;
- task board has no active task;
- Forge verify passes.

## Files reviewed

- tools/forge-validator/src/post-task-check.mjs
- tools/forge-validator/src/cli.mjs
- tools/forge-validator/test/post-task-check.test.mjs
- tools/forge-validator/package.json
- .forge/tasks/TASK-0044.yaml
- docs/TASKS.md
- .forge/artifacts/TASK-0044/plan-001.md
- .forge/artifacts/TASK-0044/build-report-001.md
- .forge/artifacts/TASK-0044/test-report-001.md

## Findings

No blocking findings.

A repository-root issue was detected during tester live smoke and fixed before review. Review confirmed the command now resolves the repository root correctly as:

    /home/remem/templates/ai-project-template

The live negative smoke now fails for the intended pre-completion reasons:

- not on main;
- task is still in_progress;
- task board still has an active task.

It also confirms:

- task contract exists;
- working tree check works;
- Forge verify is reachable from the correct root.

## Read-only review

The command implementation was scanned for mutating operations such as:

- git commit
- git push
- git merge
- git switch
- git checkout
- git branch deletion
- gh pr create
- gh pr merge
- gh release create
- rm
- mv

No mutating command path was found in the post-task check module.

## Validation performed

Syntax checks:

- post-task-check.mjs
- cli.mjs

Command smoke checks:

- help exits successfully;
- missing --id exits non-zero;
- malformed task id exits non-zero;
- live task-branch invocation exits non-zero for expected reasons.

Focused tests:

- post-task-check.test.mjs
- cli.test.mjs

Full Forge verify:

    PASS

## Risk assessment

Remaining risk is low.

The command cannot fully pass until after completion PR merge because its success criteria intentionally require main, completed task status, and no active task. That final positive live smoke should be run after TASK-0044 completion merge.

## Recommendation

Proceed to implementation PR.
