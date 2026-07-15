---
schema_version: 1
task_id: TASK-0060
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0060 Release Plan

## Planner decision

**Outcome: READY_FOR_APPROVAL**

TASK-0060 is feasible under the approved distribution contract, provided the release is executed through explicit reversible and irreversible phases.

The irreversible boundary begins only when the annotated `v0.6.0` tag is created and pushed. No tag, GitHub Release, asset upload, registry publication, or release-state mutation is authorized by this plan artifact.

## Release objective

Publish Forge Validator `v0.6.0` from one exact synchronized `main` commit as:

- an immutable annotated Git tag;
- a published, non-draft, non-prerelease GitHub Release;
- one canonical npm-compatible tarball;
- one SHA-256 checksum asset.

Then download the published assets from GitHub and independently prove that the downloaded tarball installs and runs as a project-local dependency without relying on the source checkout.

## Authoritative inputs

- completed TASK-0055 through TASK-0059 implementation and evidence;
- TASK-0059 distribution contract;
- package `@local/forge-validator`;
- package and CLI candidate version `0.6.0`;
- supported runtime Node.js `>=24`;
- supported consumer model: project-local npm-compatible tarball;
- unsupported models: registry publication and guaranteed global installation.

## Phase 1 — Reversible tracked preparation

Builder prepares only files allowed by TASK-0060:

- `docs/releases/v0.6.0.md`;
- release references in distribution and package documentation where required;
- dogfooding evidence:
  - retain DF-C004 as unreleased during preparation;
  - add the completion-operator branch-reuse/preflight-ordering finding;
- build report.

No tag, release, or asset is created in this phase.

Required checks:

1. exact changed-file scope;
2. package and CLI version remain `0.6.0`;
3. canonical verify passes;
4. release notes accurately describe changes since `v0.5.0`;
5. npm and pnpm pack succeed;
6. tarball inventories are identical and approved;
7. canonical tarball filename, size, digest, and sorted inventory are recorded;
8. local tag, remote tag, GitHub Release, and conflicting assets remain absent.

## Phase 2 — Independent pre-release testing

Tester independently reproduces:

- canonical test and contract verification;
- npm pack and pnpm pack;
- identical sorted archive inventories;
- archive exclusion checks;
- clean local tarball installation;
- installed help and exact `0.6.0` version;
- canonical validation;
- bounded workflow smoke;
- source-checkout path exclusion;
- release-boundary absence checks.

Tester outcome must be `PASS`.

No irreversible release action occurs during Tester work.

## Phase 3 — Independent Reviewer gate

Reviewer confirms:

- complete artifact chain;
- every acceptance criterion has evidence;
- tracked release files are correct;
- selected package inventory is stable;
- release notes and distribution documentation are accurate;
- no production implementation changed;
- no protected file changed;
- tag and GitHub Release remain absent;
- Tester outcome is `PASS`;
- release recovery rules are explicit.

Reviewer outcome must be `ACCEPT`.

TASK-0060 then moves to `ready_for_pr`.

## Phase 4 — Merge tracked release preparation

Create and merge the implementation PR containing only tracked preparation and lifecycle evidence.

After merge:

1. synchronize local `main` with `origin/main`;
2. require a clean working tree;
3. record the exact release commit SHA;
4. prove package and CLI version `0.6.0`;
5. rerun canonical verification;
6. regenerate the canonical tarball from that exact commit;
7. record filename, size, SHA-256, and inventory;
8. reconfirm absence of local/remote tag, GitHub Release, and conflicting assets.

The exact merged `main` commit becomes the only approved release commit.

## Phase 5 — Final irreversible release gate

Immediately before tag creation, require all conditions simultaneously:

- branch is `main`;
- local `main` equals `origin/main`;
- working tree is clean;
- selected release SHA equals current `main`;
- TASK-0060 tracked preparation is merged;
- package version and CLI version are exactly `0.6.0`;
- canonical verification passes;
- canonical tarball has been freshly produced from the selected SHA;
- digest, size, and inventory match recorded evidence;
- local `v0.6.0` tag is absent;
- remote `v0.6.0` tag is absent;
- GitHub Release `v0.6.0` is absent;
- conflicting release assets are absent;
- GitHub authentication and repository identity are verified.

Any failed condition stops the release before side effects.

## Phase 6 — Immutable release actions

Execute in this exact order:

1. create an annotated local `v0.6.0` tag at the approved release SHA;
2. verify the local tag target;
3. push only `refs/tags/v0.6.0`;
4. verify the remote tag target;
5. create a GitHub Release from the existing exact tag:
   - published;
   - non-draft;
   - non-prerelease;
   - approved release notes;
6. upload:
   - canonical versioned tarball;
   - SHA-256 checksum file;
7. verify release metadata and exact asset inventory.

No force push, tag movement, release replacement, or asset overwrite is permitted.

## Phase 7 — Published-asset verification

Do not reuse the local pre-publication tarball.

Download the release assets from GitHub into new temporary storage and verify:

- exact filenames;
- non-zero sizes;
- checksum file format;
- downloaded SHA-256 equals approved digest;
- tarball package version is `0.6.0`;
- downloaded sorted inventory equals approved inventory;
- no forbidden content exists.

Install the downloaded tarball into a new clean consumer project with:

- no `NODE_PATH`;
- no package link;
- no source-checkout `node_modules`;
- no repository-local executable path;
- source-checkout paths deliberately excluded from resolution.

Run the installed project-local CLI:

- help;
- `--version`;
- canonical validation;
- bounded workflow smoke.

All probes must pass.

## Phase 8 — Post-release evidence updates

Only after Phase 7 succeeds:

- change DF-C004 to `released`;
- record containing release `v0.6.0`;
- record remote tag, GitHub Release, asset names, sizes, digest, downloaded verification, clean installation, and CLI probe evidence;
- finalize Builder, Tester, and Reviewer evidence as required by the lifecycle;
- rerun canonical verification.

Because these are tracked post-release changes, they must be committed and merged through the normal PR lifecycle without altering the already published tag or release assets.

## Failure and recovery policy

### Before local tag creation

Safe to stop and retry after fixing tracked preparation or environment issues. No release side effects exist.

### Local tag created but not pushed

Stop. Verify the tag target. A local tag may only be deleted and recreated when it has never been pushed and no release exists, with the recovery recorded explicitly.

### Remote tag pushed

The release identity is immutable. Never delete, move, or force-update it. Resume by creating or verifying the GitHub Release for that exact tag.

### GitHub Release created

Never replace the release or retag. Resume by inspecting existing release metadata and uploading only missing, non-conflicting approved assets.

### Asset partially uploaded

Never overwrite silently. Compare existing asset name, size, and digest. Any conflict blocks the task and requires explicit recovery evidence.

### Published verification fails

Do not move the tag or replace assets. Mark TASK-0060 blocked, preserve all remote state, record the exact failure, and create a separate corrective task.

## Scope protection

TASK-0060 must not modify:

- Forge Validator production source;
- package version;
- package lockfile;
- tests;
- GitHub Actions;
- repository settings;
- credentials or secrets;
- historical completed tasks;
- ForgePilot;
- existing release notes other than the new `v0.6.0` document.

A defect requiring such a change blocks TASK-0060 and must be handled by another task.

## Acceptance mapping

- AC-01–AC-03: sequencing, exact release commit, release notes.
- AC-04–AC-07: canonical verification, pack parity, inventory, digest evidence.
- AC-08–AC-11: absence guards, tag, release, asset publication.
- AC-12–AC-15: downloaded asset, clean installation, installed CLI, source independence.
- AC-16–AC-18: consumer docs and dogfooding evidence.
- AC-19–AC-20: prohibited side effects and failure-safe idempotency.
- AC-21: completion only after all remote and downloaded-consumer evidence succeeds.

## Planner conclusion

The release is ready to proceed to approval as a guarded release workflow.

No release action is authorized until tracked preparation has passed Builder, Tester, Reviewer, implementation PR merge, and the final exact-commit release gate.
