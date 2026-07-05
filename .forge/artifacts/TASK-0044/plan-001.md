---
schema_version: 1
task_id: TASK-0044
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0044 Plan — Add Forge post-task check command

## Decision

Approve TASK-0044 for implementation.

The task should add a first-class read-only Forge CLI command for post-task validation. The command should reduce direct operator reliance on:

    bash scripts/operator/post-task-check.sh TASK-XXXX

and provide a consistent CLI entrypoint:

    forge task check -- --id TASK-XXXX

with direct node invocation also supported:

    node tools/forge-validator/src/cli.mjs task check -- --id TASK-XXXX

The existing shell script must remain available for compatibility.

## Problem

The current workflow has a polished CLI surface for common operator decisions:

- forge next
- forge pr status
- forge pr watch
- forge release status
- forge task new
- forge task stage
- forge task complete
- forge artifact new
- forge prompt

But post-task validation is still called directly through a shell script after completion PR merge. That creates an inconsistent operator experience and makes the final workflow step less discoverable from the Forge CLI.

## Scope

Implementation should add a read-only post-task check command that:

- accepts only an explicit task id through --id TASK-XXXX;
- rejects missing, malformed, and unknown arguments with clear help;
- verifies the current branch is main;
- verifies the working tree is clean;
- verifies the selected task contract exists;
- verifies the selected task status is completed;
- verifies the task board has no active task;
- runs or safely delegates existing Forge validation;
- renders a concise report with the next safe operator action;
- does not create, edit, merge, delete, push, or prune anything.

## Command shape

Primary command:

    forge task check -- --id TASK-XXXX

Direct node command:

    node tools/forge-validator/src/cli.mjs task check -- --id TASK-XXXX

Compatibility entrypoint that must remain valid:

    bash scripts/operator/post-task-check.sh TASK-XXXX

## Implementation approach

1. Add a focused module:

    tools/forge-validator/src/post-task-check.mjs

2. Add CLI routing in:

    tools/forge-validator/src/cli.mjs

3. Prefer pure functions for parser, validation, collection, classification, and rendering.

4. Keep shelling out isolated behind a small command runner so tests can simulate success and failure without requiring live GitHub or branch mutations.

5. Decide whether the CLI command should wrap the existing shell script or reimplement the same checks in Node. The safer initial approach is:

    - implement deterministic checks in Node where practical;
    - delegate final full verification through pnpm verify or existing validation command;
    - keep scripts/operator/post-task-check.sh unchanged unless a compatibility wrapper is proven safe.

## Read-only rules

The new command must not call mutating operations such as:

- git commit
- git push
- git merge
- git switch -c
- git branch -d
- gh pr create
- gh pr merge
- gh release create
- rm
- mv

It may run read-only inspection commands such as:

- git status
- git branch --show-current
- git log
- node tools/forge-validator/src/cli.mjs status
- pnpm verify or the existing validator command

If the implementation delegates to the existing shell script, review must prove that the delegated path is acceptable for the CLI contract or explicitly document why the shell script remains separate.

## Test plan

Required deterministic tests:

- parser accepts --id TASK-XXXX;
- parser accepts optional pnpm separator;
- parser rejects missing --id;
- parser rejects malformed task id;
- parser rejects unknown arguments;
- renderer shows passing post-task status;
- renderer shows failed branch requirement;
- renderer shows dirty working tree failure;
- renderer shows non-completed task failure;
- collector handles simulated command failures;
- CLI routes task check to post-task-check.mjs;
- help output includes the new command.

Required integration checks:

- full Forge verify passes;
- command help exits successfully;
- missing --id exits non-zero;
- invalid --id exits non-zero.

Optional live smoke after TASK-0044 is completed:

    forge task check -- --id TASK-0044

This can only be fully validated after completion PR merge, so deterministic tests must carry most of the coverage before that point.

## Acceptance mapping

- AC-01 through AC-05 are satisfied by CLI routing and bin alias behavior.
- AC-06 is satisfied by read-only implementation and mutation checks in review.
- AC-07 through AC-10 are satisfied by collection and verification logic.
- AC-11 is satisfied by leaving scripts/operator/post-task-check.sh available.
- AC-12 is satisfied by focused unit tests and CLI routing tests.

## Risks

Primary risk: duplicating too much shell-script logic in Node can cause drift.

Mitigation: keep shared checks small and explicit, and either delegate to existing verification commands or document the exact difference between CLI post-task check and the legacy shell script.

Secondary risk: a command that runs full verify can be slow.

Mitigation: this command is a post-task safety check, not an interactive hot-path command. Correctness is more important than speed.

## Recommendation

Build the minimal reliable command first:

- CLI route;
- strict parser;
- clear report;
- main branch and clean tree checks;
- completed task and no-active-task checks;
- full Forge verification;
- no mutation;
- tests.

Avoid branch pruning, GitHub Actions listing, GitHub Pages lookup, or remote cleanup in the new CLI command. Those are useful operator script extras, but they are not necessary for a first-class read-only Forge command.
