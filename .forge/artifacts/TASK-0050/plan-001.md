---
schema_version: 1
task_id: TASK-0050
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0050 will add a minimal safe local runner surface to the Forge CLI.

The selected MVP is:

- forge run inspect -- --id TASK-0050
- forge run verify -- --id TASK-0050

This deliberately avoids full planner, builder, tester, and reviewer automation. The current pain is fragile copied shell blocks and false success markers. The safest first slice is to turn common inspection and verification flows into short local Forge commands that report real state and fail honestly.

## Architecture Decision

The current CLI architecture is a thin dispatcher in tools/forge-validator/src/cli.mjs.

Existing patterns:

- top-level commands dispatch to Node scripts;
- task and artifact commands dispatch to task/artifact scripts;
- PR operator commands delegate to existing compatibility shell scripts;
- tests already cover CLI command resolution and dispatch.

TASK-0050 should follow this architecture instead of rewriting it.

Chosen shape:

- forge run inspect -- --id TASK-XXXX
- forge run verify -- --id TASK-XXXX

Implementation target:

- add a new run command group in tools/forge-validator/src/cli.mjs;
- delegate to a new tools/forge-validator/src/operator-runner.mjs;
- add focused tests in tools/forge-validator/test/operator-runner.test.mjs;
- extend existing CLI tests in tools/forge-validator/test/cli.test.mjs;
- update tools/forge-validator/package.json so the new test is part of pnpm run test;
- update docs/OPERATOR_SCRIPTS.md with the new recommended usage.

## Runner Behavior

### forge run inspect

The inspect runner should:

1. validate --id TASK-XXXX;
2. print repository branch and working-tree state;
3. print selected task status when the task contract exists;
4. run/read the same local state sources used by existing Forge status/next commands where practical;
5. print a log path;
6. avoid tracked-file mutation;
7. exit non-zero on invalid arguments or invalid repository/task state.

It should not run remote actions.

### forge run verify

The verify runner should:

1. validate --id TASK-XXXX;
2. record before-state:
   - branch;
   - git short status;
   - selected task status;
3. run the existing verification command:
   - pnpm -C tools/forge-validator verify;
4. record after-state:
   - branch;
   - git short status;
5. write command output to a log file;
6. print the log path;
7. exit with the verification command status;
8. never print a success marker when verification failed.

The runner should not hide stderr. It should either stream output or clearly write it into the log and print where to inspect it.

## Log Path Policy

Runner logs must not dirty the repository.

Preferred implementation:

- use an OS temp directory, for example /tmp/forge-operator-runs/... in WSL/Linux;
- include task ID, runner name, and timestamp in the log filename;
- print the full log path at the end.

If an ignored repository-local log directory already exists and is clearly safe, it may be used instead. Otherwise, prefer OS temp.

## Safety Rules

The runner must not:

- create branches;
- create commits;
- push;
- create PRs;
- merge PRs;
- create releases;
- deploy;
- edit task artifacts automatically;
- modify completed task evidence;
- replace existing compatibility scripts.

forge run is local-only for TASK-0050.

## Files to Change

Planned implementation files:

- tools/forge-validator/src/cli.mjs
- tools/forge-validator/src/operator-runner.mjs
- tools/forge-validator/test/cli.test.mjs
- tools/forge-validator/test/operator-runner.test.mjs
- tools/forge-validator/package.json
- docs/OPERATOR_SCRIPTS.md

Lifecycle files:

- .forge/tasks/TASK-0050.yaml
- docs/TASKS.md
- .forge/artifacts/TASK-0050/build-report-001.md
- .forge/artifacts/TASK-0050/test-report-001.md
- .forge/artifacts/TASK-0050/review-report-001.md

## Test Plan

Focused tests should cover:

1. CLI help includes the new forge run commands.
2. CLI dispatch maps forge run inspect -- --id TASK-XXXX to the operator runner.
3. CLI dispatch maps forge run verify -- --id TASK-XXXX to the operator runner.
4. Runner parser accepts valid task IDs.
5. Runner parser rejects missing task IDs.
6. Runner parser rejects invalid task IDs.
7. Runner parser rejects unknown runner names.
8. Runner reports non-zero status when a child command fails.
9. Runner can write a log path without mutating tracked files.
10. Full pnpm -C tools/forge-validator verify passes.

## Acceptance Criteria Mapping

- AC-01: covered by inspect runner implementation and tests.
- AC-02: covered by verify runner implementation and tests.
- AC-03: covered by parser and CLI error tests.
- AC-04: covered by existing CLI tests and full verify.
- AC-05: covered by new focused tests.
- AC-06: covered by full verify.
- AC-07: covered by Forge artifact validation.

## Risks

### Risk 1: Scope creep into full workflow automation

Full stage automation is tempting, but it would require generating or editing task artifacts, reports, commits, branches, and possibly PR commands. That is too large for TASK-0050.

Mitigation: only implement inspect and verify runners.

### Risk 2: Runner logs dirty the repository

If logs are written inside the repo without ignore rules, the runner creates the same dirty-state problem it is supposed to reduce.

Mitigation: write logs to OS temp by default.

### Risk 3: False success markers

The previous pain point includes success text that can disagree with real git/verify state.

Mitigation: runner exit code must come from actual command results. Summary text must distinguish PASS and FAIL.

### Risk 4: Breaking existing CLI dispatch

cli.mjs already has many command groups.

Mitigation: add run as a small isolated command group and preserve all existing tests.

## Outcome

READY_FOR_APPROVAL
