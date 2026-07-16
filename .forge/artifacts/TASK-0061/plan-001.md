---
schema_version: 1
task_id: TASK-0061
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

Implement a preflight-first and idempotent state machine for
`forge pr create-completion`.

The compatibility shell entrypoint remains available, but deterministic
state discovery, validation, recovery classification, and execution logic
will move into a testable Node.js module.

## Problem

The current operator switches to `main`, pulls, and only then checks whether
the requested local completion branch already exists.

A valid prepared completion branch is therefore rejected after the caller's
branch has already changed. Remote branch and pull-request state are checked
too late, and repeat execution cannot reliably resume from partial success.

## Safety invariants

1. Discover local Git, remote branch, and pull-request state before unsafe
   mutation.
2. A failed preflight must not switch branches or modify tracked files.
3. Never use force push, automatic rebase, reset, or branch deletion.
4. Never overwrite a remote completion branch whose HEAD differs locally.
5. Never create a duplicate completion pull request.
6. Run canonical verification before remote mutation.
7. Report exact local HEAD, remote HEAD, base, inventory, and PR state when
   refusing recovery.

## Architecture

Add `tools/forge-validator/src/completion-pr.mjs`.

The module will contain:

- argument and task-ID validation;
- dependency-injected command execution;
- local branch and HEAD discovery;
- actual remote ref discovery;
- pull-request discovery and normalization;
- completion-branch topology validation;
- completion inventory validation;
- recovery-state classification;
- bounded execution of the selected state;
- deterministic result and error rendering.

Keep `scripts/operator/create-completion-pr.sh` as a thin compatibility
entrypoint that delegates to the Node.js implementation.

Change `scripts/operator/lib.sh` only when a genuinely shared helper remains
necessary.

## Recovery states

### Fresh

No local completion branch, no remote branch, and no matching PR exist.

After successful preflight:

1. prepare synchronized `main`;
2. create the completion branch;
3. run the canonical task completion mutation;
4. verify the repository;
5. create one completion commit;
6. push the branch;
7. create one completion PR.

### Prepared local

A local completion branch exists and contains a completed task mutation.

Validate:

- expected branch name;
- clean current worktree;
- synchronized expected base;
- direct bounded completion topology;
- completed task status on the branch;
- required task-contract and task-board changes;
- no source, test, package, workflow, protected, or historical-task mutation;
- any additional documentation evidence is explicitly task-allowed;
- canonical repository validity.

After validation, continue with push or PR creation.

### Remote matching

The remote completion branch exists at the exact local HEAD.

Do not push again. Continue to PR discovery or creation.

### Remote divergent

The remote completion branch exists at another HEAD.

Fail closed, print both OIDs, and perform no force push or PR creation.

### Existing open PR

Exactly one matching open completion PR exists.

Validate its head branch, head OID, and base branch, then reuse it.

### Existing merged PR

Exactly one matching merged completion PR exists.

Return idempotent success and recommend:

`forge task check -- --id TASK-XXXX`

### Invalid or ambiguous

Fail before remote mutation for:

- dirty worktree;
- wrong branch base;
- unexpected commit topology;
- invalid completion inventory;
- closed-unmerged PR;
- multiple matching PRs;
- inconsistent local and remote state;
- malformed or unavailable GitHub state.

## Inventory policy

A prepared completion commit must include:

- `.forge/tasks/TASK-XXXX.yaml`;
- `docs/TASKS.md`.

Additional completion-time evidence may be accepted only when it is:

- explicitly present in the task's allowed files;
- documentation or release evidence rather than implementation code;
- not protected historical evidence;
- accepted by canonical Forge validation.

This preserves release-task workflows such as TASK-0060 while preventing
new implementation code from entering through a completion PR.

## Testing strategy

Add deterministic regression coverage for:

1. fresh completion path;
2. valid prepared local branch;
3. dirty completion branch;
4. wrong-base branch;
5. unexpected topology;
6. invalid inventory;
7. matching remote HEAD;
8. divergent remote HEAD;
9. existing open PR;
10. existing merged PR;
11. closed-unmerged PR;
12. ambiguous multiple PRs;
13. retry after branch creation;
14. retry after push;
15. retry after PR creation;
16. no branch switch on preflight failure;
17. no tracked-file mutation on preflight failure;
18. no remote command on fail-closed paths;
19. compatibility shell help;
20. compact verification behavior.

Tests must use temporary repositories and injected or fake GitHub command
responses. They must not mutate the real GitHub repository.

## Dogfooding evidence

After implementation and tests:

- change DF-C005 to `implemented_unreleased`;
- record the exact regression coverage;
- record the resolution commits;
- leave containing release as pending until v0.6.1 is published.

## Explicit exclusions

This task does not:

- bump the package version;
- publish v0.6.1;
- modify v0.6.0;
- change merge-completion without a separate defect;
- clean unrelated backlog entries;
- add registry publication or global installation;
- redesign the entire operator layer.

## Completion conditions

The plan is complete when the recovery state machine is implemented,
focused tests pass, canonical verification passes, DF-C005 is updated, and
the full lifecycle evidence chain is ready for review.
