---
schema_version: 1
task_id: TASK-0080
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0080 hardens the existing completion pull-request operators with bounded recovery, clearer diagnostics, and deterministic regression coverage.

The implementation must preserve the existing fail-closed lifecycle model. Retry behavior is permitted only for explicitly classified transient GitHub discovery or delayed-visibility failures. Repository-state and safety failures must remain immediate and non-retryable.

## Evidence and context

The current implementation already provides substantial safety and idempotency:

- dirty working trees are rejected;
- completion branch names and topology are validated;
- local and remote HEAD mismatches fail closed;
- existing open completion pull requests are reused;
- already-merged completion pull requests produce idempotent guidance;
- pull-request creation is followed by state rediscovery;
- merge execution already handles an exact already-merged race.

The remaining reliability gaps must be established from the implementation and deterministic tests rather than assumed from incidental diagnostic environments.

In particular:

- a manually created detached worktree is not, by itself, evidence of an official operator defect;
- a failed GitHub command must not automatically be classified as transient;
- authentication, authorization, malformed responses, failed checks, merge conflicts, changed HEADs, and invalid repository state must not be retried.

## Objective

Improve completion PR creation and merge recovery without changing the public CLI syntax or lifecycle state machine.

The implementation should:

- retry only explicitly classified transient read-only GitHub discovery operations;
- support bounded post-mutation rediscovery when GitHub state visibility is delayed or a mutation result is ambiguous;
- preserve exact pull-request, branch, HEAD, task-status, topology, inventory, checks, and mergeability validation;
- render actionable diagnostics when recovery is exhausted;
- keep all tests deterministic, offline, and free of real delays.

## Scope

### 1. Deterministic bounded retry utility

Introduce a small reusable retry utility with:

- a fixed maximum attempt count;
- an injected operation;
- an injected retry classifier;
- an injected delay function;
- no real delay in tests;
- exact attempt metadata when recovery is exhausted.

The utility must not decide which domain errors are retryable. That decision remains with the completion or merge operator.

### 2. Transient GitHub failure classification

Classify only narrowly evidenced GitHub CLI failures as retryable.

Candidates may include:

- service-unavailable HTTP responses such as 500, 502, 503, and 504;
- temporary connection reset or timeout conditions;
- delayed pull-request visibility after a successful or ambiguous mutation.

Non-retryable failures include:

- authentication and authorization failures;
- invalid command usage;
- malformed GitHub responses;
- dirty working trees;
- invalid task contracts;
- wrong branches;
- changed HEADs;
- failed checks;
- merge conflicts;
- pull-request identity or topology mismatches.

### 3. Completion PR discovery and creation recovery

Harden completion pull-request discovery and post-create rediscovery while preserving:

- existing branch reuse;
- existing open PR reuse;
- matching remote branch reuse;
- no duplicate completion commit;
- no duplicate push;
- no duplicate pull request.

An ambiguous `gh pr create` result may be followed by bounded read-only rediscovery. A second PR creation attempt must not occur unless exact state proves that no PR exists and the original mutation did not succeed.

### 4. Completion PR merge recovery

Review the merge operator’s existing already-merged race recovery and GitHub discovery path.

Add bounded retry only where a transient read-only discovery failure is explicitly classified. Preserve:

- exact PR number and branch identity;
- unchanged PR HEAD;
- required checks;
- mergeability;
- completion inventory;
- post-merge synchronization and validation.

### 5. Diagnostics

Exhausted failures should expose, where applicable:

- operation stage;
- command and arguments;
- exit status;
- relevant stdout and stderr;
- attempt count;
- whether a mutation may already have occurred;
- a concrete recovery recommendation.

Sensitive values must not be invented or unnecessarily exposed.

### 6. Branch-context review

Review the official completion operator path for actual detached-HEAD assumptions.

Do not add a fallback merely because a manually constructed diagnostic worktree was detached. Add behavior only when a reproducible official execution path and regression test demonstrate the need.

### 7. Regression coverage

Add deterministic tests for:

- transient discovery failure followed by success;
- exhausted transient discovery attempts;
- non-retryable failure with exactly one attempt;
- delayed rediscovery after completion PR creation;
- idempotent existing open and already-merged states;
- actionable diagnostic metadata;
- existing completion merge race recovery;
- branch-context behavior actually used by the official operator.

## Non-goals

TASK-0080 does not:

- introduce new public CLI commands;
- redesign the lifecycle state machine;
- change artifact schemas;
- perform real GitHub or network integration tests;
- add blanket retries;
- weaken fail-closed safety checks;
- release Rulden 1.0.0.

## Acceptance criteria mapping

- AC-01 and AC-07: bounded deterministic retry tests.
- AC-02 and AC-05: non-retryable safety and validation tests.
- AC-03: post-mutation rediscovery and idempotency tests.
- AC-04: structured diagnostic assertions.
- AC-06: evidence-based branch-context review.
- AC-08: focused tests and canonical verification.
- AC-09: valid linked lifecycle artifacts.

## Risks and mitigations

Retry logic could hide deterministic failures or duplicate mutations.

Mitigation:

- retry read-only discovery, not arbitrary mutation;
- use narrow error classification;
- bound all attempts;
- preserve exact state validation after every recovery;
- inject command results and delays in tests;
- keep mutation ordering covered by regression tests.

## Outcome

READY_FOR_APPROVAL
