---
schema_version: 1
task_id: TASK-0056
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0056 will fix two related orchestration reliability problems:

1. Lifecycle transitions can currently mutate task state before all required evidence exists, leaving the repository temporarily invalid.
2. Pull-request checks may register with GitHub after a delay, while Forge can inspect the PR too early and misclassify the situation.

The two fixes belong in one task because both require safe orchestration across multiple state observations and mutations. They will remain separate implementation slices, regression suites, commits, and report sections.

Artifact editing UX, CLI installation, packaging, release creation, and unrelated command redesign are outside this task.

## Confirmed baseline

- TASK-0055 is completed on `main`.
- Canonical verification passes 387 of 387 tests.
- Forge contract validation passes.
- DF-C002 was reproduced during TASK-0055.
- Reviewer staging changed the task to `ready_for_pr` before a valid review report existed.
- The repository then temporarily failed canonical validation.
- Creating the review report restored the valid state.
- DF-C001 remains a candidate until delayed registration is reproduced deterministically against the current implementation.
- Neither finding has a containing release yet.

## Slice 1 — Lifecycle failure reproduction

Add regression coverage for the TASK-0055 failure:

- begin with an `in_progress` task;
- provide valid plan, build, and test artifacts;
- omit the review report;
- request the Reviewer transition;
- assert that `ready_for_pr` is not written;
- assert that the task contract remains unchanged;
- assert that the task board remains unchanged;
- assert that no lifecycle artifact is duplicated or rewritten;
- return a diagnostic identifying the missing review report.

Add controlled failure tests for filesystem writes so rollback behavior can be tested without operating-system races.

## Slice 2 — Transition preparation

Refactor lifecycle staging into a preparation phase and an application phase.

The preparation phase must:

- read the task contract and task board;
- validate the requested transition;
- resolve all required lifecycle evidence;
- validate required artifacts and outcomes;
- compute intended file contents in memory;
- reject invalid source state, missing evidence, invalid evidence, and unsafe retries before writing tracked files.

A transition to `ready_for_pr` must require an existing structurally valid review report.

## Slice 3 — Transactional application and rollback

The application phase must:

- preserve original file bytes;
- write prepared content through temporary files;
- apply changes in a controlled order;
- restore original content if any write or rename fails;
- validate final postconditions;
- report success only after the repository reaches a valid target state.

The implementation must not claim hardware-level atomicity across multiple files. It must provide repository-level transactional behavior through preparation, controlled writes, rollback, and postcondition validation.

Rollback failure must report both the original failure and every path that could not be restored.

## Slice 4 — Idempotency and recovery

A repeated transition may be treated as a successful no-op only when:

- the requested target status is already present;
- the task board represents the same state;
- all required artifacts exist and validate;
- no duplicate board entry exists;
- no contradictory active task exists.

Historical partial states must receive explicit recovery diagnostics rather than false success.

Cover:

- contract and board disagreement;
- target state without required artifact;
- invalid required artifact;
- duplicate board entry;
- invalid source state;
- successful rollback;
- failed rollback;
- safe idempotent retry.

## Slice 5 — Delayed PR-check registration reproduction

Add deterministic tests using injected GitHub responses and an injected clock.

Cover this sequence:

1. no checks are visible;
2. additional polls still show no checks;
3. a check registers within the grace period;
4. the check is pending;
5. the check passes;
6. the PR head SHA remains unchanged.

The final result must be success, not permanent absence or timeout.

Also cover:

- no check ever registers;
- registration occurs after the deadline;
- a registered check stays pending;
- a check fails;
- a check is cancelled;
- mixed check results;
- an unknown GitHub state;
- a GitHub query failure;
- the PR head SHA changes while waiting.

Unit tests must not use real network calls or wall-clock sleeps.

## Slice 6 — Explicit PR-check states

Use one compatible aggregate state model for status and watch behavior:

- `not_registered`
- `pending`
- `passed`
- `failed`
- `timed_out`

Rules:

- an empty check rollup before the registration deadline is `not_registered`;
- an empty rollup after the deadline becomes `timed_out`;
- queued, requested, waiting, expected, or in-progress checks are `pending`;
- all registered checks must complete successfully before aggregate `passed`;
- failed, cancelled, action-required, startup-failure, or unknown states cannot pass;
- registration timeout and execution timeout must have different diagnostics;
- unknown states fail closed.

Prefer one shared pure classifier instead of duplicated state tables.

## Slice 7 — Bounded watcher and head-SHA safety

The watcher must support:

- a bounded registration grace period;
- a bounded execution or overall timeout;
- an explicit polling interval;
- injected query, clock, and sleep dependencies;
- exact expected PR head SHA;
- final head-SHA validation before reporting `passed` or merge-safe status.

A changed PR head must invalidate previously observed check evidence.

Existing CLI defaults must remain compatible. Any new arguments require validation, bounded defaults, help text, and tests.

## File strategy

### Lifecycle

Primary implementation:

- `tools/forge-validator/src/stage-task.mjs`

Change `scaffold-artifact.mjs` or `cli.mjs` only when required to enforce approved lifecycle correctness without duplicating existing path or command rules.

### PR orchestration

Primary implementation:

- `tools/forge-validator/src/pr-watch.mjs`
- `tools/forge-validator/src/pr-status.mjs`

Status may remain a snapshot and watch may poll, but identical check data must not produce contradictory classifications.

### Tests

Use focused suites for:

- lifecycle preconditions;
- mutation rollback;
- safe retries;
- partial-state recovery;
- delayed check registration;
- registration timeout;
- execution timeout;
- failed and cancelled checks;
- mixed states;
- head-SHA changes;
- compatibility with existing successful workflows.

Fixtures must remain repository-independent and deterministic.

## Verification matrix

Lifecycle verification:

- missing review report causes zero tracked-file mutation;
- invalid review report causes zero mutation;
- invalid source status causes zero mutation;
- first-write failure preserves originals;
- later-write failure restores originals;
- valid transition updates every required file;
- safe retry is a no-op;
- partial state receives recovery guidance;
- final successful state passes Forge validation.

PR verification:

- delayed registration inside grace period;
- registration timeout;
- pending execution;
- execution timeout;
- passed checks;
- failed checks;
- cancelled checks;
- mixed states;
- unknown state failure;
- GitHub query failure;
- expected head-SHA mismatch;
- final head-SHA revalidation.

Full verification:

- focused lifecycle suites;
- focused PR suites;
- workflow smoke tests;
- canonical package tests;
- canonical `verify`;
- `git diff --check`;
- clean-tree verification;
- exact allowed-file audit.

## Acceptance mapping

- AC-01 through AC-06: lifecycle preparation, rollback, retry, and recovery tests.
- AC-07 through AC-12: registration grace, state classification, timeout, failure, and head-SHA tests.
- AC-13: focused regression matrix.
- AC-14: existing tests and workflow smoke compatibility.
- AC-15: canonical verification and clean-tree checks.
- AC-16: dogfooding backlog evidence.
- AC-17: exact changed-file audit.
- AC-18: lifecycle artifact and contract validation.

## Dogfooding backlog

For DF-C002:

- retain confirmed classification;
- add TASK-0056 regression and implementation evidence;
- do not mark released.

For DF-C001:

- promote from candidate only after deterministic reproduction;
- record exact reproduction and fix evidence;
- do not mark released before a containing release exists.

Historical TASK-0055 evidence must not be rewritten.

## Planned commits

1. `test: reproduce TASK-0056 lifecycle partial transitions`
2. `feat: make lifecycle transitions transactional`
3. `test: reproduce delayed PR check registration`
4. `feat: hardenestration`
5. `docs: record TASK-0056 dogfooding evidence`
6. normal build, test, and review lifecycle commits

Each slice must pass focused tests before the next slice begins.

## Risks and controls

- Multi-file atomicity may be overstated.
  - Use preparation, temporary writes, rollback, and postcondition validation.
- Lifecycle semantics may be unintentionally redesigned.
  - Preserve all currently valid transitions.
- Placeholder artifacts may satisfy transitions.
  - Require structurally valid artifacts and accepted outcomes.
- Rollback may hide the original failure.
  - Report both initiating and restoration failures.
- PR tests may become slow or flaky.
  - Inject clocks, sleeps, and GitHub responses.
- Unknown GitHub states may pass accidentally.
  - Use explicit allowlists and fail closed.
- The combined task may grow beyond scope.
  - Keep lifecycle and PR work in separate slices, commits, and report sections.

## Execution sequence

1. Approve this plan and create the implementation branch.
2. Reproduce DF-C002.
3. Implement lifecycle preparation, rollback, retry, and recovery.
4. Run focused and canonical verification.
5. Reproduce DF-C001.
6. Implement registration grace, state classification, timeouts, and head-SHA safety.
7. Run focused and canonical verification.
8. Update the dogfooding backlog.
9. Produce build, test, and review artifacts.
10. Complete implementation and completion PR workflows.
11. Do not create a release in TASK-0056.

## Outcome

READY_FOR_APPROVAL
