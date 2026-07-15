---
schema_version: 1
task_id: TASK-0060
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0060/plan-001.md
---

# Build Report

## Summary

TASK-0060 Builder preparation is complete and ready for independent Tester verification.

The Builder prepared tracked v0.6.0 release material, recorded the deferred completion-operator finding, reproduced npm and pnpm packaging, selected a canonical pre-release tarball candidate, and verified that the candidate installs and runs independently of the Project Forge source checkout.

No Git tag, GitHub Release, release asset, registry publication, or deployment was created.

## Tracked preparation

Builder documentation commit:

- `285c891b60f0925c4f78b7bb520aaa16ec1c2e99` — `docs: prepare Forge v0.6.0 release`

Prepared files:

- `docs/releases/v0.6.0.md`;
- `docs/DISTRIBUTION.md`;
- `docs/DOGFOODING_BACKLOG.md`;
- `README.md`;
- `tools/forge-validator/README.md`.

The release documentation preserves v0.6.0 as prepared but unpublished.

DF-C004 remains `implemented_unreleased`.

DF-C005 records that `forge pr create-completion` cannot reuse a valid prepared local completion branch. The finding remains confirmed and deferred to a separate corrective task.

## Builder environment

- Source commit: `285c891b60f0925c4f78b7bb520aaa16ec1c2e99`
- Node.js: `v24.16.0`
- npm: `11.13.0`
- pnpm: `11.6.0`
- Package: `@local/forge-validator`
- Package version: `0.6.0`
- Runtime requirement: Node.js `>=24`

## Canonical verification

Builder verification passed before and after the tracked documentation commit:

- tests: 454;
- pass: 454;
- fail: 0;
- Forge contract validation passed.

## Packaging evidence

Both package managers completed successfully:

- `npm pack`: PASS;
- `pnpm pack`: PASS.

Observed package contract:

- package file count: 20;
- npm and pnpm inventories: identical;
- package manifests: semantically identical;
- raw manifest bytes: not identical;
- non-manifest files: 19;
- non-manifest contents: byte-identical;
- forbidden package content: absent.

The raw `package.json` difference is limited to JSON key ordering and final-newline serialization. Parsed package metadata is identical.

The npm and pnpm `.tgz` files are therefore not expected to be byte-identical.

## Canonical pre-release candidate

The Builder selected the npm-produced archive as the canonical candidate:

- filename: `local-forge-validator-0.6.0.tgz`;
- producer: `npm pack`;
- byte size: `43095`;
- SHA-256: `2f43be1545960ba890920c96ee692a758213d3222f9b09286afafe12c9507989`;
- inventory SHA-256: `0de801d80f26dc9ef39fdefcbef14619b731f7780343f4e335ccbeb84e3a13d3`;
- normalized manifest SHA-256: `75a6b872841a8d421479b60179a033fb5d2586f374274c02e3537804e7dc4e64`;
- shared runtime manifest SHA-256: `6da4fb261ea43c56dcac769b4bd7feec4c56dabc8de125e3f76bbc388a0b385f`.

This is pre-release Builder evidence only. The release tarball must be regenerated from the exact merged `main` release commit before tag creation.

## Canonical package inventory

01. `README.md`
02. `package.json`
03. `src/artifact-types.mjs`
04. `src/cli.mjs`
05. `src/complete-task.mjs`
06. `src/finalize-artifact.mjs`
07. `src/next.mjs`
08. `src/operator-runner.mjs`
09. `src/post-task-check.mjs`
10. `src/pr-status.mjs`
11. `src/pr-watch.mjs`
12. `src/release-status.mjs`
13. `src/scaffold-artifact.mjs`
14. `src/scaffold-task.mjs`
15. `src/stage-task.mjs`
16. `src/status.mjs`
17. `src/test-runner.mjs`
18. `src/validate.mjs`
19. `src/version.mjs`
20. `src/workflow-smoke.mjs`

## Clean consumer verification

The canonical candidate was installed into a new temporary consumer project.

Isolation conditions:

- `NODE_PATH` unset;
- source-checkout paths removed from `PATH`;
- no package link;
- installed binary resolves inside consumer `node_modules`;
- package dependency resolution remains inside the consumer project;
- validatiofixture created with `git archive`;
- fixture contains no `.git`;
- fixture contains no source-checkout `node_modules`.

Installed probes:

- installation: PASS;
- dependency resolution: PASS;
- `forge --version`: PASS, output `0.6.0`;
- `forge --help`: PASS;
- canonical validation: PASS;
- bounded workflow smoke: PASS.

## Release boundary

Builder confirmed:

- local `v0.6.0` tag: absent;
- remote `v0.6.0` tag: absent;
- GitHub Release `v0.6.0`: absent;
- release assets: not uploaded;
- npm registry publication: not performed.

No irreversible release action is authorized by this report.

## Acceptance progress

- AC-01: PASS — guarded release sequence is documented.
- AC-02: PARTIAL — Builder source commit recorded; final release commit is selected after implementation PR merge.
- AC-03: PASS — v0.6.0 release notes prepared.
- AC-04: PASS — canonical verification reports 454/454.
- AC-05: PASS — npm and pnpm pack succeed.
- AC-06: PASS — inventories match and forbidden content is absent.
- AC-07: PASS — candidate filename, size, digest, and complete inventory are recorded.
- AC-08: PASS — pre-release absence guards pass.
- AC-09–AC-15: PENDING — require immutable tag, published assets, download, and post-publication consumer verification.
- AC-16: PASS — project-local npm and pnpm consumer documentation prepared.
- AC-17: PENDING — DF-C004 remains unreleased until published verification succeeds.
- AC-18: PASS — DF-C005 recorded with reproduction, impact, workaround, and deferred status.
- AC-19: PASS — prohibited publication and implementation changes did not occur.
- AC-20: PASS — failure and recovery boundaries are defined.
- AC-21: PENDING — task completion remains blocked on actual publication and downloaded-asset verification.

## Outcome

READY_FOR_TEST
