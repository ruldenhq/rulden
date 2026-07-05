---
schema_version: 1
task_id: TASK-0038
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan for TASK-0038

## Objective

Add a read-only Forge PR status command.

The goal is to reduce repeated manual GitHub CLI checks during the Forge PR workflow. Today the operator manually runs commands such as `gh pr view`, `gh pr checks`, branch checks, and local Forge status checks to understand whether the next safe action is to wait, create a PR, merge an implementation PR, create a completion PR, or merge a completion PR.

TASK-0038 should introduce a small CLI command that summarizes this state without mutating the repository or GitHub.

## Proposed CLI shape

Add:

`forge pr status`

Optionally, if the router shape supports it cleanly, allow the shorter alias:

`forge pr`

The canonical command should be:

`forge pr status`

## Expected behavior

The command should print a clear status summary with:

- repository branch;
- working tree clean or dirty;
- active task id if present;
- task status if present;
- likely implementation PR status when it can be resolved;
- likely completion PR status when it can be resolved;
- checks state when available;
- mergeability when available;
- safe next action.

## Read-only requirement

The command must not:

- create branches;
- create commits;
- push;
- create PRs;
- merge PRs;
- delete branches;
- modify files.

It may call read-only commands such as:

- `git branch --show-current`
- `git status --short --branch`
- `gh pr view`
- `gh pr list`
- `gh pr checks`

## PR resolution strategy

Use the active task and current branch to infer likely PRs.

For implementation PRs:

- If on a task branch, look for an open PR with the current branch as head.
- If on main with an active ready_for_pr task, the implementation PR may already be merged. In that case, do not fail if no open implementation PR exists.
- The command may report implementation PR as missing, open, merged, or unknown.

For completion PRs:

- Derive the conventional completion branch as `chore/complete-TASK_ID`.
- Look for a PR with that branch as head.
- Report completion PR as missing, open, merged, or unknown.

## Next action rules

Suggested next action should be conservative and safe:

1. No active task:
   - Recommend defining the next task.

2. Active task not ready_for_pr:
   - Recommend following `forge next`.

3. Active task ready_for_pr on task branch:
   - If implementation PR is missing, recommend creating implementation PR.
   - If implementation PR checks are pending, recommend waiting.
   - If implementation PR checks fail, recommend inspecting PR checks.
   - If implementation PR is open, clean, and checks pass, recommend merging implementation PR.
   - If implementation PR is merged, recommend switching to main and continuing completion flow.

4. Active task ready_for_pr on main:
   - If completion PR is missing, recommend creating completion PR.
   - If completion PR checks are pending, recommend waiting.
   - If completion PR checks fail, recommend inspecting PR checks.
   - If completion PR is open, clean, and checks pass, recommend merging completion PR.
   - If completion PR is merged, recommend running post-task check.

5. Dirty working tree:
   - Keep the state visible and recommend cleaning or reviewing local changes before remote actions.

## Implementation approach

Add `tools/forge-validator/src/pr-status.mjs`.

The module should expose pure functions for tests, likely:

- parsing PR view payloads;
- summarizing check states;
- rendering a PR status report;
- computing next action from a supplied status object.

The runtime command can collect data from:

- existing lifecycle status collection from `status.mjs`;
- GitHub CLI through injectable command runners.

Tests should avoid real GitHub calls by injecting fake command runners.

Update `tools/forge-validator/src/cli.mjs`:

- route `forge pr status` to `pr-status.mjs`;
- include the command in help output.

Update `tools/forge-validator/package.json` if a new dedicated test file must be included in the test script.

Add `tools/forge-validator/test/pr-status.test.mjs`.

Update `tools/forge-validator/test/cli.test.mjs` for routing and help coverage.

## Test approach

Automated tests should cover:

- help and routing for `forge pr status`;
- no active task rendering;
- ready_for_pr task branch with missing implementation PR;
- ready_for_pr task branch with open implementation PR and pending checks;
- ready_for_pr task branch with open implementation PR and passing checks;
- ready_for_pr main branch with missing completion PR;
- ready_for_pr main branch with open completion PR and passing checks;
- graceful handling when GitHub CLI data is unavailable;
- renderer does not imply mutation.

## Acceptance criteria mapping

- AC-01 is covered by CLI help and router tests.
- AC-02 is covered by renderer tests using lifecycle status.
- AC-03 is covered by implementation and completion PR scenario tests.
- AC-04 is covered by check summary and mergeability tests.
- AC-05 is covered by next action tests and read-only implementation review.
- AC-06 is covered by missing GitHub CLI and missing PR scenario tests.
- AC-07 is covered by CLI and PR status test files.
- AC-08 is covered by `pnpm -C tools/forge-validator verify`.

## Risks

The main risk is overbuilding the command into a full PR orchestrator. TASK-0038 should stay read-only and focused on status reporting.

Another risk is relying too much on live GitHub state in tests. Tests should inject fake command responses and avoid network access.

## Verification

Run:

- `node --test tools/forge-validator/test/pr-status.test.mjs`
- `node --test tools/forge-validator/test/cli.test.mjs`
- `pnpm -C tools/forge-validator verify`

## Decision

Proceed with a small read-only command and focused tests.
