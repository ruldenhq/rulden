---
schema_version: 1
task_id: TASK-0072
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Objective

Safely move the existing private GitHub repository from
`puffynNeroun/ai-project-template` to `ruldenhq/rulden` without changing its
visibility, rewriting history, publishing npm artifacts, or mutating tags and
Releases.

The transfer itself is an external and potentially disruptive mutation.
Therefore this task is divided into evidence gates, with an explicit operator
approval checkpoint immediately before the transfer command.

## Current trusted baseline

The task begins from the following repository-local baseline:

- branch: `main`;
- working tree: clean before TASK-0072 scaffolding;
- canonical pre-task main HEAD:
  `5acb497277845b72fca813367a896f2793814cfc`;
- TASK-0071 completed;
- no active pull requests at completion of TASK-0071;
- canonical verification passed with 557 tests;
- prior complete reachable-history secret scan classified the repository as
  clean;
- source repository identity:
  `puffynNeroun/ai-project-template`;
- intended destination:
  `ruldenhq/rulden`;
- intended post-transfer visibility: private.

These statements must still be rechecked through authenticated read-only
commands. Prior evidence does not authorize relying on stale GitHub state.

## Safety model

This task uses five gates.

### Gate 1: authenticated read-only preflight

Collect current evidence for:

- authenticated GitHub identity;
- source repository owner, name, visibility, default branch, URL, and HEAD;
- source repository administrative permission;
- organization membership and administrative capability for `ruldenhq`;
- current existence or nonexistence of `ruldenhq/rulden`;
- open pull requests and repository activity that could race with transfer;
- local, origin, and remote main synchronization;
- repository refs, branches, tags, Releases, issues, pull requests, workflows,
  environments, Pages, and security-related settings.

No transfer command is permitted if authenticated organization access,
destination state, source administration, or source synchronization remains
ambiguous.

### Gate 2: backup and recovery evidence

Create a complete local backup using a Git bundle or an equivalently complete
format that includes all refs required for recovery.

Record:

- absolute backup path;
- creation timestamp;
- backup size;
- SHA-256 checksum;
- `git bundle verify` or equivalent verification result;
- included refs;
- exact restore procedure into a new local repository;
- limitations: GitHub settings, issues, pull requests, Actions metadata,
  environments, Pages, and security configuration are not recoverable from a
  Git bundle alone.

The backup must be created outside the tracked repository tree and must never
be committed.

### Gate 3: approval checkpoint

After preflight and backup evidence are displayed, stop.

The operator must separately and explicitly approve the transfer. General
approval of TASK-0072, approval of this plan, or permission to continue the
workflow does not count as approval to execute the transfer.

Immediately after approval and immediately before mutation, recheck:

- source repository identity and private visibility;
- source administrative permission;
- organization access;
- destination availability;
- source HEAD;
- absence of new open or changing pull-request state;
- local working-tree and main synchronization.

Any disagreement invalidates the approval and requires a new review.

### Gate 4: transfer and post-transfer verification

Use the authenticated Gitransfer the existing
repository while preserving history.

After the command returns:

- verify that the old repository URL redirects or otherwise resolves as
  expected;
- verify canonical identity `ruldenhq/rulden`;
- verify private visibility;
- verify default branch and exact expected HEAD;
- compare branches, refs, tags, Releases, issues, pull requests, workflows,
  environments, Pages, and security-related settings;
- document unavailable fields and any configuration that GitHub requires to be
  recreated manually.

Do not update local `origin` until canonical destination identity, private
visibility, and expected HEAD are confirmed independently.

### Gate 5: local origin update and final verification

After successful transfer verification:

- update `origin` to the canonical destination;
- fetch from the new origin;
- verify local `main`, `origin/main`, and remote `main`;
- verify remote connectivity without creating a new commit or tag;
- run canonical Rulden verification;
- record final repository state and remaining blockers.

A push dry-run may be used only if it is confirmed not to mutate the remote.
No force flags are permitted.

## Repository-local deliverables

### `docs/PRIVATE_REPOSITORY_TRANSFER_RUNBOOK.md`

Create a factual runbook containing:

- source and destination identities;
- preflight commands and evidence fields;
- backup procedure;
- explicit approval boundary;
- exact transfer procedure;
- post-transfer verification matrix;
- origin update procedure;
- recovery guidance;
- settings that cannot be restored from Git alone;
- remaining npm and public-launch blockers.

### `docs/REPOSITORY_PUBLICATION_STRATEGY.md`

Update only where necessary to record the actual transfer result and canonical
repository identity. Preserve the prior strategy and decision history.

### `docs/PUBLIC_LAUNCH_READINESS.md`

Update only factual GitHub ownership, repository-location, and remaining
blocker status. Do not mark npm or public-launch gates complete unless separately
verified.

## Execution phases

### Phase 1: Planner

- replace the generic task contract with the bounded contract;
- create this plan;
- validate contracts;
- transition the Planner stage;
- stop before Builder work and before all external mutation.

### Phase 2: Builder preflight

- create a task branch from the exact approved main;
- collect authenticated read-only GitHub and Git evidence;
- create and verify the external backup;
- write the transfer runbook and pre-transfer documentation;
- produce build evidence;
- stop at the explicit transfer approval checkpoint.

The Builder must not infer approval from prior conversation.

### Phase 3: Approved mutation continuation

Only after explicit approval:

- rerun immediate pre-mutation checks;
- execute exactly one transfer attempt;
- verify destination identity and private visibility;
- update origin only after successful destination verification;
- collect post-transfer comparison evidence;
- update factual documentation.

If the transfer fails or returns ambiguous state, stop without attempting
cleanup mutation, destination deletion, force-push, history rewrite, or a
second transfer attempt.

### Phase 4: Tester

Independently verify:

- source-to-destination identity evidence;
- private visibility;
- expected HEAD and history;
- branch and tag inventories;
- Releases, issues, pull requests, workflows, environments, Pages, and
  security-setting comparison;
- backup checksum and verification;
- canonical origin;
- prohibited-action absence;
- documentation assertions;
- canonical project verification.

### Phase 5: Reviewer

Challenge:

- whether the destination truly is canonical;
- whether visibility remained private;
- whether evidence was collected after rather than assumed before transfer;
- whether origin was updated too early;
- whether any GitHub setting was silently lost;
- whether npm or public publication was accidentally performed;
- whether recovery guidance overstates what a Git bundle can restore.

The Reviewer must reject on missing, stale, contradictory, or ambiguous
transfer evidence.

## Fail-closed rules

Stop without mutation when any of the following occurs:

- source HEAD changes;
- local and remote main diverge;
- source repository is not private;
- source administrative permission is not confirmed;
- organization administration is not confirmed;
- destination state is ambiguous or occupied;
- backup creation or checksum verification fails;
- open PR or concurrent repository activity creates uncertainty;
- transfer response is ambiguous;
- destination visibility or HEAD cannot be verified;
- canonical verification fails;
- changed files exceed `allowed_files`.

Prohibited recovery actions include:

- `git reset --hard`;
- force-push;
- history rewrite;
- tag recreation or replacement;
- deletion of the source or destination repository;
- automatic retry of the transfer;
- publication as a workaround.

## External blockers that remain outside this task

Even after a successful private transfer, public launch remains blocked by
separate evidence and approvals, including:

- valid npm authentication;
- authenticated administration of `@ruldenhq`;
- confirmation of package-name state;
- npm trusted publishing and provenance;
- explicit public-visibility approval;
- first beta publication;
- clean-room installation against the public npm registry;
- external consumer dogfooding;
- final legal and namespace revalidation.

## Planner outcome

READY_FOR_APPROVAL

The task is sufficiently bounded for Builder preflight work. Approval of this
plan authorizes read-only preflight, backup creation outside the repository,
and repository-local documentation work. It does not authorize repository
transfer or any other external mutation.
