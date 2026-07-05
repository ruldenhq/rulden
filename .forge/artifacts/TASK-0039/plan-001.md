---
schema_version: 1
task_id: TASK-0039
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan for TASK-0039

## Objective

Make `forge pr status` completion-branch-aware.

TASK-0038 added `forge pr status`, and it works correctly for:

- task branches before implementation PR creation;
- task branches with an open implementation PR;
- `main` after implementation PR merge;
- no active task on clean `main`.

However, during TASK-0038 completion PR creation we observed a gap:

- branch: `chore/complete-TASK-0038`;
- local task contract: `completed`;
- task board: `No active task`;
- completion PR: open and not merged yet.

In that state, `forge pr status` reported `Active task: none` and recommended defining the next task. That is misleading because the active operator workflow is still the completion PR flow.

TASK-0039 should fix that specific gap.

## Desired behavior

When the current branch matches:

`chore/complete-TASK-XXXX`

`forge pr status` should:

- derive `TASK-XXXX` from the branch name;
- treat it as the workflow task even when the board has no active task;
- read the task contract when available;
- resolve the completion PR by the current branch;
- show completion PR state, checks, mergeability, and URL;
- recommend the correct next action.

## Completion branch scenarios

### Completion PR missing

If on `chore/complete-TASK-0042` and no completion PR exists:

- show workflow task `TASK-0042`;
- show completion PR head branch `chore/complete-TASK-0042`;
- show state `missing`;
- recommend creating or inspecting the completion PR.

This should be conservative, because normally the completion branch exists after the operator script already created a PR.

### Completion PR open with pending checks

If completion PR is open and checks are pending:

- recommend waiting for checks;
- suggested command: `gh pr checks PR_NUMBER --watch`.

### Completion PR open with failing checks

If completion PR is open and checks are failing:

- recommend inspecting checks;
- suggested command: `gh pr checks PR_NUMBER`.

### Completion PR open with passing checks and mergeable

If completion PR is open, checks are passing, and mergeability is `MERGEABLE`:

- recommend merge completion PR;
- suggested command: `bash scripts/operator/merge-completion-pr.sh PR_NUMBER TASK_ID chore/complete-TASK_ID`.

### Completion PR merged

If completion PR is already merged:

- recommend post-task check;
- suggested command: `bash scripts/operator/post-task-check.sh TASK_ID`.

## Implementation approach

Modify only:

- `tools/forge-validator/src/pr-status.mjs`;
- `tools/forge-validator/test/pr-status.test.mjs`.

Add helpers in `pr-status.mjs`:

- detect a completion branch;
- derive task id from `chore/complete-TASK-XXXX`;
- preserve current active-task behavior when active task exists;
- use derived completion branch context only when no active task exists or when current branch itself is a completion branch.

The current `collectPrStatus` flow should be extended carefully:

1. collect lifecycle status as it does today;
2. read active task from board;
3. inspect current git branch;
4. derive completion branch task id when branch matches `chore/complete-TASK-XXXX`;
5. set workflow task id to active task id first, otherwise derived completion task id;
6. set task status from active board when available, otherwise use task contract status if feasible or derived `completed` context;
7. resolve completion PR when current branch is a completion branch.

## Conservative next-action logic

Update `computePrStatusNextAction` so that completion branch context does not fall into the generic no-active-task behavior.

The branch-specific rule should run before the no-task rule:

- if current branch is `chore/complete-TASK-XXXX`, use completion PR state to decide next action.

This keeps `main` with no active task unchanged:

- on clean `main` with no active task, still recommend defining the next task.

## Test approach

Add focused tests to `tools/forge-validator/test/pr-status.test.mjs`.

Required scenarios:

- detects completion branch and derives task id;
- completion branch with missing PR;
- completion branch with open pending PR;
- completion branch with open failing PR;
- completion branch with open passing mergeable PR;
- completion branch with merged PR;
- no active task on `main` still recommends defining next task;
- existing ready_for_pr task branch behavior remains unchanged;
- existing ready_for_pr main branch behavior remains unchanged.

## Verification

Run:

- `node --test tools/forge-validator/test/pr-status.test.mjs`
- `pnpm -C tools/forge-validator verify`

## Risk

The main risk is accidentally changing the normal no-active-task behavior on `main`. Tests must explicitly lock that behavior down.

Another risk is making `forge pr status` too magical. The fix should stay narrow: only conventional completion branches should trigger this behavior.

## Decision

Proceed with a narrow completion-branch-aware fix in `pr-status.mjs` and targeted tests.
