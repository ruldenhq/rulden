---
schema_version: 1
task_id: TASK-0037
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan for TASK-0037

## Objective

Make `forge next` completion-aware.

The issue discovered during TASK-0036 is that after an implementation PR is merged, the task remains `ready_for_pr` on `main` until the separate completion PR is created and merged. In that state, the current `forge next` recommendation can still point to the implementation PR command, even though the correct operator action is to create the completion PR.

## Current behavior

Observed after TASK-0036 implementation merge:

- Branch: `main`
- Working tree: clean
- Active task: `TASK-0036`
- Task status: `ready_for_pr`
- `forge next` recommended creating another implementation PR.

That recommendation is not workflow-aware enough because implementation PR work was already merged into `main`.

## Desired behavior

`forge next` should distinguish `ready_for_pr` recommendations by branch context:

1. If the active task is `ready_for_pr` and the current branch is not `main`, recommend creating an implementation PR.
2. If the active task is `ready_for_pr` and the current branch is `main`, recommend creating a completion PR.
3. If there is no active task on clean `main`, continue recommending defining the next task.
4. If the working tree is dirty, keep showing the dirty-tree warning while still showing the relevant next action.

## Implementation approach

Update `tools/forge-validator/src/next.mjs`:

- Keep the existing collection model.
- Use the current branch from the collected repository state.
- Change the `ready_for_pr` branch of `detectNextPhase` or equivalent recommendation logic.
- For non-main branches, preserve the implementation PR recommendation.
- For `main`, return a completion PR recommendation.

Expected suggested commands:

- Task branch ready_for_pr:
  `bash scripts/operator/create-implementation-pr.sh TASK-0037 "TASK-0037: Implementation"`

- Main ready_for_pr:
  `bash scripts/operator/create-completion-pr.sh TASK-0037 chore/complete-TASK-0037`

- Clean main with no active task:
  `forge task new -- --id TASK-XXXX --title "Task title"`

## Test approach

Update `tools/forge-validator/test/next.test.mjs`:

- Add or adjust a test where `ready_for_pr` on a task branch recommends implementation PR creation.
- Add a test where `ready_for_pr` on `main` recommends completion PR creation.
- Keep existing no-active-task behavior covered.
- Keep dirty working tree behavior covered if currently tested.
- Ensure the completion recommendation uses the real operator script signature.

## Acceptance criteria mapping

- AC-01 is covered by the task-branch ready_for_pr test.
- AC-02 and AC-03 are covered by the main ready_for_pr completion test.
- AC-04 is covered by the no-active-task test.
- AC-05 is covered by preserving dirty-tree warning behavior.
- AC-06 is covered by the updated automated tests.
- AC-07 is covered by `pnpm -C tools/forge-validator verify`.

## Risks

The main risk is overfitting the recommendation to branch name only. For this task, that is acceptable because the existing Forge workflow uses implementation branches for implementation PRs and `main` as the post-implementation merge state before completion PR creation.

Another risk is accidentally changing operator script signatures. This is explicitly out of scope.

## Verification

Run:

- `pnpm -C tools/forge-validator verify`
- `node tools/forge-validator/src/cli.mjs next` in the relevant local state when useful.

## Decision

Proceed with a small scoped implementation in `next.mjs` and focused tests in `next.test.mjs`.
