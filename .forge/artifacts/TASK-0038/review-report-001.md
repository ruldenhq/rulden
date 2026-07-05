---
schema_version: 1
task_id: TASK-0038
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0038/plan-001.md
  - .forge/artifacts/TASK-0038/build-report-001.md
  - .forge/artifacts/TASK-0038/test-report-001.md
---

# Review Report for TASK-0038

## Decision

ACCEPT.

## Review summary

TASK-0038 adds a read-only Forge PR status command.

The implementation introduces:

- `tools/forge-validator/src/pr-status.mjs`;
- CLI routing for `forge pr status`;
- `forge pr` alias;
- help output coverage;
- dedicated PR status tests;
- CLI routing and dispatch tests;
- package test script inclusion.

## Behavior reviewed

The command reports:

- current branch;
- working tree state;
- active task;
- task status;
- implementation PR state when applicable;
- completion PR state when applicable;
- PR checks summary;
- PR mergeability;
- next recommended operator action.

The command stays read-only. It does not create branches, commits, pushes, pull requests, merges, tags, releases, or deployments.

## Safety review

The implementation uses read-only Git and GitHub CLI commands for inspection.

The next-action logic is conservative:

- dirty working tree blocks remote PR action recommendations;
- non-ready tasks delegate to `forge next`;
- missing PRs recommend the corresponding operator script;
- pending checks recommend waiting;
- failing checks recommend inspection;
- unavailable GitHub data recommends manual inspection.

## Test review

Targeted tests cover:

- PR status rendering;
- check summary classification;
- implementation PR recommendations;
- completion PR recommendations;
- dirty working tree behavior;
- unavailable GitHub PR data;
- CLI routing;
- CLI help;
- command dispatch.

Full verification passes.

## Notes

A test-name typo was corrected before review so the test suite does not carry misleading wording.

## Conclusion

The implementation satisfies the TASK-0038 acceptance criteria and is ready for implementation PR.
