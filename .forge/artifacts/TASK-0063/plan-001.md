---
schema_version: 1
task_id: TASK-0063
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0063 Release Plan

## Decision

Proceed with Forge Validator v0.6.1 as a backward-compatible patch release.

The release publishes and independently verifies two corrections that are already implemented but not yet included in a published release:

- DF-C005 - completion PR recovery for a prepared valid local completion branch;
- DF-C006 - package-safe installed-consumer routing for prompt and PR operator commands.

This task is limited to release preparation, package verification, publication, downloaded-asset verification, and evidence reconciliation.

## Confirmed baseline

- Base main commit: `503f9032b42bd40d4ca86e759d4046305d3dc7cb`.
- TASK-0063 definition commit: `f2d83cce312486592f7ce795ece6af3f7fafd5cb`.
- Current package version: `0.6.0`.
- Target package version: `0.6.1`.
- Required runtime: Node.js `>=24`.
- Canonical verification baseline: 549 passing tests and zero failures.
- Previous immutable release: `v0.6.0`.
- v0.6.0 release commit: `8992605a6036011d4e77fe9157bc54b0d18fef58`.
- v0.6.0 annotated tag object: `adbfdd678ef32f0d1a1f19321a1c7116c87b14c5`.
- v0.6.1 local tag, remote tag, and GitHub Release are absent.

## Release invariants

1. The existing v0.6.0 tag, release, notes, and assets remain unchanged.
2. Runtime modules implemented by TASK-0061 and TASK-0062 are not redesigned.
3. Distribution remains a project-local npm-compatible tarball.
4. No public or private npm registry publication is introduced.
5. No guaranteed global installation flow is introduced.
6. Automated tests do not mutate real GitHub state.
7. Installed-consumer verification must not depend on the Project Forge checkout.
8. Tag publication occurs only from one exact synchronized reviewed main commit.
9. The published asset must be downloaded and independently verified.
10. Implementation merge, release publication, and completion merge remain separate mutation boundaries.

## Phase 1 - Finding and release evidence audit

Build an evidence matrix for every entry in `docs/DOGFOODING_BACKLOG.md`.

For each finding:

- record current status;
- record resolution commits;
- check whether resolution commits are ancestors of the v0.6.0 release commit;
- check package-content inclusion when the finding concerns packaged runtime behavior;
- check regression evidence;
- check published downloaded-asset evidence;
- determine the exact containing release only when evidence is complete.

Ancestry alone is not sufficient for installed-consumer findings.

DF-C005 and DF-C006 must remain `implemented_unreleased` until v0.6.1 is published and its downloaded asset passes independent verification.

## Phase 2 - Tracked release preparation

Builder will:

1. Change package version from `0.6.0` to `0.6.1`.
2. Preserve `engines.node` as `>=24`.
3. Update exact version assertions in relevant tests.
4. Add `docs/releases/v0.6.1.md`.
5. Correct stale current wording in `docs/DISTRIBUTION.md`.
6. Update README guidance only where required.
7. Apply older backlog status corrections only when the evidence matrix proves them.
8. Keep DF-C005 and DF-C006 unreleased during pre-publication preparation.
9. Leave `docs/releases/v0.6.0.md` unchanged.
10. Leave production runtime modules under `tools/forge-validator/src` unchanged.

The release notes must cover:

- DF-C005 completion recovery;
- DF-C006 package-safe operator routes;
- packaged prompt execution;
- packaged implementation PR execution;
- packaged merge execution;
- detached GitHub Actions branch fallback;
- supported GitHub PR discovery fields;
- regression-suite baseline;
- Node.js `>=24`;
- project-local tarball installation;
- no breaking changes;
- no registry publication.

## Phase 3 - Canonical verification

Run:

    node tools/forge-validator/src/cli.mjs verify

Record:

- discovered tests;
- total tests;
- pass count;
- fail count;
- Forge contract validation result.

Any failure blocks packaging and publication.

## Phase 4 - Independent package production

Create separate temporary output directories and run:

    npm pack --pack-destination <npm-directory>
    pnpm pack --pack-destination <pnpm-directory>

For each produced archive:

- require exactly one archive;
- require filename `local-forge-validator-0.6.1.tgz`;
- record byte size;
- record SHA-256;
- inspect package metadata;
- record complete sorted inventory;
- calculate inventory digest.

npm and pnpm archive bytes may differ if serialization differs. Their approved runtime inventories and semantics must be equivalent.

## Phase 5 - Archive safety audit

Reject archives containing:

- tests or fixtures;
- `.forge` lifecycle evidence;
- Git metadata;
- `node_modules`;
- package links or symlinks;
- temporary files or logs;
- secrets or credentials;
- source-checkout absolute paths;
- repository-specific absolute paths;
- unrelated repository files.

The archive must contain the supported package metadata, README, `forge` binary entrypoint, and approved runtime modules.

## Phase 6 - Clean candidate consumer

Install a locally produced candidate tarball into a new temporary consumer project.

The consumer must not use:

- `NODE_PATH`;
- npm or pnpm links;
- global Forge;
- Project Forge in `PATH`;
- Project Forge `node_modules`;
- repository-local executable paths;
- copied validator source.

Verify:

    forge --version
    forge --help
    forge validate
    forge status
    forge next
    forge smoke
    forge prompt --help
    forge pr create-implementation --help
    forge pr merge-implementation --help
    forge pr create-completion --help
    forge pr merge-completion --help

The installed version must be exactly `0.6.1`.

Installed-consumer regressions must execute without real GitHub mutations.

## Phase 7 - Lifecycle evidence

Builder evidence must record:

- exact changed files;
- version changes;
- documentation changes;
- finding audit results;
- canonical verification;
- npm and pnpm package evidence;
- clean candidate-consumer evidence;
- preserved exclusions;
- commits created.

Tester must independently reproduce:

- canonical verification;
- package creation;
- inventory inspection;
- clean installation;
- CLI probes;
- package-safe routing;
- source-checkout independence.

Reviewer must verify:

- scope compliance;
- evidence accuracy;
- absence of unrelated runtime changes;
- v0.6.0 immutability;
- package safety;
- release-note accuracy;
- no premature released statuses;
- implementation PR readiness.

## Phase 8 - Implementation PR

After Builder, Tester, and Reviewer complete:

1. Confirm task status `ready_for_pr`.
2. Confirm clean branch and exact HEAD.
3. Create implementation PR through the Forge operator.
4. Wait for check registration.
5. Inspect required checks.
6. Verify PR HEAD stability.
7. Merge only after explicit user confirmation.

No release tag may be created from the task branch.

## Phase 9 - Release preflight

After implementation merge:

1. Synchronize local main.
2. Confirm local main equals actual remo main.
3. Confirm clean worktree and index.
4. Rerun canonical verification.
5. Confirm package version `0.6.1`.
6. Regenerate canonical archive from the exact merged main commit.
7. Record filename, size, SHA-256, metadata, and inventory.
8. Reconfirm immutable v0.6.0 state.
9. Confirm local v0.6.1 tag is absent.
10. Confirm remote v0.6.1 tag is absent.
11. Confirm GitHub Release v0.6.1 is absent.
12. Confirm no conflicting assets exist.

The exact synchronized main commit becomes the only authorized release target.

## Irreversible boundary

The irreversible boundary begins immediately before annotated tag creation.

Before crossing it, present:

- exact release commit;
- clean-tree result;
- package version;
- canonical verification result;
- archive filename;
- archive size;
- tarball SHA-256;
- inventory digest;
- local tag absence;
- remote tag absence;
- GitHub Release absence;
- exact planned mutations.

Explicit user confirmation is mandatory.

## Phase 10 - Publication

After confirmation:

1. Create one annotated `v0.6.1` tag at the approved commit.
2. Push only `refs/tags/v0.6.1` without force.
3. Verify remote tag object and peeled commit.
4. Create a non-draft, non-prerelease GitHub Release.
5. Upload:
   - `local-forge-validator-0.6.1.tgz`;
   - `local-forge-validator-0.6.1.tgz.sha256`.
6. Verify release metadata and asset inventory.

If a publication command returns non-zero after a possible mutation, inspect actual remote state before any retry.

## Phase 11 - Downloaded-asset verification

Download both assets from GitHub into new clean storage.

Do not reuse local pre-publication files.

Verify:

- checksum file format;
- checksum result;
- downloaded tarball SHA-256;
- archive inventory;
- package metadata;
- package version;
- Node.js requirement;
- asset names and sizes;
- release target.

Install the downloaded tarball into another clean consumer and rerun every supported CLI and operator-help probe.

Only this step proves the published asset.

## Phase 12 - Post-release evidence

After successful downloaded-asset verification:

- change DF-C005 to `released`;
- set DF-C005 containing release to `v0.6.1`;
- change DF-C006 to `released`;
- set DF-C006 containing release to `v0.6.1`;
- apply proven older backlog corrections;
- record release commit;
- record annotated tag object;
- record GitHub Release metadata;
- record asset sizes;
- record tarball SHA-256;
- record inventory digest;
- record checksum result;
- record clean downloaded-consumer results.

These tracked changes must not alter the published tag or assets.

## Phase 13 - Completion lifecycle

1. Finalize required task evidence.
2. Complete TASK-0063.
3. Prepare completion branch.
4. Create completion PR.
5. Inspect CI.
6. Merge only after separate explicit confirmation.
7. Synchronize final main.
8. Run task check.
9. Rerun canonical verification.
10. Verify final main CI.
11. Confirm immutable v0.6.0 and v0.6.1 state.

## Recovery strategy

For any partial local operation:

- inspect exact branch, HEAD, index, tracked changes, and untracked files;
- do not rerun the full mutation blindly;
- continue from actual state;
- avoid reset, clean, force checkout, or history rewriting.

For any possible remote mutation:

- inspect remote branch, PR, tag, release, and assets;
- classify actual state first;
- reuse exact matching state;
- reject divergence or ambiguity;
- do not repeat a mutation without proof that it did not occur.

## Planner outcome

The task is sufficiently scoped to proceed to Builder after the plan artifact is finalized and the Planner transition succeeds.

This plan authorizes no push, PR, merge, tag, release, or asset upload.
