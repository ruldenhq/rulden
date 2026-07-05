---
schema_version: 1
task_id: TASK-0036
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan: TASK-0036 — Add Forge next command

## Goal

Add a read-only `forge next` CLI command that acts as the local operator compass for Forge.

The command must inspect the current lifecycle state and tell the operator the next recommended step without changing files, git state, tasks, artifacts, PRs, releases, or tags.

## Current architecture observations

Forge already has most of the required data collection in `tools/forge-validator/src/status.mjs`:

- git branch and working tree state through `readGitState`;
- task board parsing through `parseTaskBoard`;
- active task extraction through `activeTaskFromBoard`;
- lifecycle collection through `collectLifecycleStatus`;
- artifact presence and stale verification scans.

Forge CLI command routing lives in `tools/forge-validator/src/cli.mjs`.

Existing tests already cover:

- CLI dispatch in `tools/forge-validator/test/cli.test.mjs`;
- lifecycle status parsing/rendering in `tools/forge-validator/test/status.test.mjs`.

So the correct implementation is not a second independent parser. The correct implementation is a thin next-action layer on top of existing lifecycle collection.

## Implementation plan

1. Add `tools/forge-validator/src/next.mjs`.

2. In `next.mjs`, export pure functions where practical:

   - `extractTaskStatusFromBoardLine(line)`;
   - `detectNextPhase(status)`;
   - `renderForgeNext(status)`;
   - `collectForgeNext(options)` or equivalent wrapper using `collectLifecycleStatus`.

3. Reuse `collectLifecycleStatus` from `status.mjs` for repository state.

4. Add CLI routing in `tools/forge-validator/src/cli.mjs`:

   - map `forge next` to `next.mjs`;
   - include `forge next` in help output.

5. Output should be concise and operator-facing.

   Required information:

   - branch;
   - working tree state;
   - active task;
   - task status when available;
   - next recommended action;
   - suggested command when applicable.

6. Required representative behavior:

   No active task:

   - action: define the next task;
   - suggested command: none or current task scaffold command.

   `proposed`:

   - action: plan the active task;
   - suggested command: `forge prompt planner TASK-XXXX`.

   `approved`:

   - action: build the active task;
   - suggested command: `forge prompt builder TASK-XXXX`.

   `in_progress` with board Next containing Tester/Test:

   - action: test the active task;
   - suggested command: `forge prompt tester TASK-XXXX`.

   `in_progress` with board Next containing Reviewer/Review:

   - action: review the active task;
   - suggested command: `forge prompt reviewer TASK-XXXX`.

   `ready_for_pr`:

   - action: create implementation PR;
   - suggested command: use existing operator PR scripts for now.

   `blocked`:

   - action: resolve blocker or run recovery;
   - suggested command: `forge prompt recovery TASK-XXXX`.

   `completed`:

   - action: no active implementation work; define the next task or run post-task check depending on board state.

7. Add tests:

   - CLI help includes `forge next`;
   - `resolveCommand(["next"])` maps to `next.mjs`;
   - `forge next` dispatches successfully;
   - representative rendering for no active task;
   - representative rendering for proposed;
   - representative rendering for approved;
   - representative rendering for in_progress tester/reviewer board lines;
   - representative rendering for ready_for_pr;
   - read-only behavior: running `forge next` does not mutate repository state.

8. Run verification:

   - `pnpm -C tools/forge-validator verify`;
   - optionally `pnpm -C tools/forge-validator run next` manually once implemented;
   - optionally `pnpm -C tools/forge-validator run status` to compare state.

## Risks

1. Duplicating lifecycle parsing in `next.mjs`.

   Mitigation: import and reuse `collectLifecycleStatus`, `parseTaskBoard`, and related existing logic.

2. Making `forge next` too smart too early.

   Mitigation: keep it deterministic and read-only. No auto-actions.

3. Overfitting to current board wording.

   Mitigation: use task status as primary signal and board Next line only to distinguish tester vs reviewer inside `in_progress`.

4. Creating hidden side effects.

   Mitigation: tests must check that `forge next` does not mutate the working tree.

## Non-goals

This task must not add:

- Telegram bot;
- web dashboard;
- TUI;
- MCP integration;
- autonomous agent runner;
- auto-PR creation;
- auto-merge;
- release automation;
- new workflow model.

## Acceptance mapping

- AC-01: CLI route and help update.
- AC-02: read-only test around `forge next`.
- AC-03: rendered output includes required state and next action.
- AC-04: fixture tests for representative states.
- AC-05: `next.test.mjs` and `cli.test.mjs` coverage.
- AC-06: full Forge Validator verify passes.

## Planner recommendation

Approve TASK-0036 for Builder.

The task is small, valuable, and aligned with v0.4.0 local operator UX. It improves daily usability without prematurely jumping into UI, Telegram, or unsafe automation.
