---
schema_version: 1
task_id: TASK-0058
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0058/plan-001.md
---

# TASK-0058 Release Readiness Audit

## Executive decision

**Release readiness: BLOCKED**

Project Forge source correctness and checkout portability are healthy at the audited baseline. The current distribution, however, cannot satisfy the mandatory release gates.

Both pnpm and npm reject package archive creation because `tools/forge-validator/package.json` has no `version`. No tarball exists, so clean tarball installation, packed-file inspection, installed binary verification, installed lifecycle smoke, and installed consumer validation cannot be performed.

TASK-0058 itself completed successfully as an audit. The containing release remains blocked.

## Audited state

- Builder starting HEAD: `8b266227c317a8f328f766c767dcae9ad2fbba62`
- Audited main baseline: `3119e2bc939c7ee82f9e6b1463c21ad8c5101ddc`
- Latest published release: `v0.5.0`
- Proposed next containing release: `v0.6.0`
- Environment: WSL2 Linux x86_64
- Node.js: `v24.16.0`
- npm: `11.13.0`
- pnpm: `11.6.0`
- Evidence archive: `/tmp/TASK-0058-builder-evidence-supplemented-20260714T231909Z.tar.gz`
- Evidence archive size: `63242` bytes
- Evidence archive SHA-256: `67cc67c95823ee3b79b45f624979d441b6549cf097fbf97e45093656d449288c`

The archive is temporary raw execution evidence. Decision-relevant results are preserved in this tracked report.

## Release-state findings

The audit confirmed:

- `v0.5.0` is the latest published GitHub Release;
- the local and remote annotated tags exist;
- the peeled target matches the expected release commit;
- the release is published, non-draft, and non-prerelease;
- `forge release status` verifies `v0.5.0`;
- TASK-0055, TASK-0056, and TASK-0057 were merged after `v0.5.0`;
- the unreleased range contains the reliability fixes and `artifact finalize`.

The next containing version should be `v0.6.0` because the range adds a new backward-compatible public CLI capability together with substantial reliability improvements.

This version recommendation is conditional on resolving the distribution blockers.

## Dogfooding inventory

| Finding | Severity | Audited status | Required release treatment |
| --- | --- | --- | --- |
| DF-001 | high | implemented, unreleased | include in v0.6.0 |
| DF-002 | high | implemented, unreleased | include in v0.6.0 |
| DF-003 | high | implemented, unreleased | include in v0.6.0 |
| DF-004 | medium | implemented, unreleased | include in v0.6.0 |
| DF-C001 | medium | implemented, awaiting release | include and verify registration polling |
| DF-C002 | high | implemented, awaiting release | include and preserve rollback evidence |
| DF-C003 | medium | implemented, awaiting release | include and verify packaged finalizer |
| DF-C004 | candidate | confirmed as distribution-contract blocker | resolve before release |

No finding may be marked `released` before the containing release exists and is independently verified.

## Package metadata

Observed Validator metadata:

- name: `@local/forge-validator`;
- runtime dependency: `yaml@2.9.0`;
- binary: `forge -> ./src/cli.mjs`;
- package version: absent;
- CLI `--version`: unsupported;
- official distribution and upgrade contract: ambiguous.

The repository currently mixes two product models:

1. a repository-embedded tool;
2. an installable CLI package.

The release cannot safely proceed while both models remain implicit.

## Package archive probes

### pnpm pack

- Exit code: `1`
- Error: `ERR_PNPM_PACKAGE_VERSION_NOT_FOUND`
- Meaning: package version is not defined.

### npm pack fallback

- Exit code: `1`
- Error: `Invalid package, must have name and version`

No Forge package tarball was produced.

Therefore these mandatory probes could not run:

- packed-file inventory;
- actual package checksum;
- clean tarball installation;
- installed `forge` binary resolution;
- installed CLI help and version checks;
- installed lifecycle smoke;
- installed validation against a consumer repository.

This is valid blocker evidence, not an incomplete audit.

## Fresh-checkout verification

A renamed detached checkout was created at:

`3119e2bc939c7ee82f9e6b1463c21ad8c5101ddc`

The corrected package-local installation command was:

`pnpm -C tools/forge-validator install --frozen-lockfile`

Results:

- dependency installation: PASS;
- installed dependency: `yaml@2.9.0`;
- canonical verification: PASS;
- tests: `438`;
- passed: `438`;
- failed: `0`;
- Forge contract validation: PASS;
- package test suite: PASS;
- CLI help: PASS;
- `artifact finalize` appears in help.

This confirms source correctness, deterministic test execution, fixture isolation, cwd independence, and renamed-checkout portability.

## Diagnostic corrections

The original fresh-checkout installation probe invoked `pnpm install` at the repository root.

The root intentionally has no `package.json`, so that result is classified as:

`diagnostic_error`

It is not a Project Forge defect.

Before explicit package-local installation:

- no checkout-local `node_modules` existed;
- `NODE_PATH` was unset;
- direct `yaml` resolution failed;
- canonical verification nevertheless passed.

The source of that pre-install module resolution was not established. It is classified as:

`candidate_finding`

It is not used as clean-install evidence. The explicit post-install verification is authoritative.

## CLI behavior

CLI help succeeds and exposes the expected command surface, including:

`forge artifact finalize`

CLI version reporting fails:

- command: `node tools/forge-validator/src/cli.mjs --version`;
- exit: `1`;
- result: `Unknown command '--version'.`

For an installable CLI contract, package and runtime versions must be deterministic and queryable.

## Release blockers

### B-01 — Package archive cannot be produced

Both pnpm and npm reject the package because its version is absent.

Required resolution:

- choose whether Forge Validator is officially installable;
- add deterministic package versioning when applicable;
- define packed-file controls;
- create and inspect a tarball;
- install it in a clean project;
- verify the installed binary;
- execute installed validation and lifecycle smoke.

### B-02 — Distribution contract is ambiguous

The package exposes a `forge` binary, documentation uses bare `forge` commands, and ForgePilot embeds a separate Validator copy.

Required resolution:

- choose an installable CLI or repository-embedded contract;
- align metadata, documentation, generated commands, upgrade mechanics, and ForgePilot consumption;
- remove contradictory assumptions.

### B-03 — Runtime version is not observable

The CLI has no working `--version` command.

Under an installable model, the CLI must expose the deterministic package and release version and detect mismatches.

## Classification table

| Observation | Classification | Release effect |
| --- | --- | --- |
| pnpm and npm cannot pack the package | release_blocker | blocks distribution |
| package version is absent | release_blocker | blocks deterministic packaging |
| supported delivery model is ambiguous | release_blocker | blocks installation and upgrade guidance |
| CLI version is unavailable | release_blocker within installable model | blocks version verification |
| renamed checkout verifies after install | working_as_designed | confirms portability |
| 438 of 438 tests pass | working_as_designed | confirms source correctness |
| root-level install failed | diagnostic_error | no product impact |
| explicit local dependency installation is required | working_as_designed | expected package behavior |
| pre-install verification passed unexpectedly | candidate_finding | bounded follow-up required |
| finding status vocabulary differs | non_blocking_follow_up | normalize in owning task |
| protected repository state remained unchanged | working_as_designed | non-mutation gate passed |

## Recommended task sequence

1. **TASK-0059 — Define and enforce the supported Forge distribution contract**
   - resolve DF-C004;
   - choose the official delivery model;
   - add package and CLI versioning when applicable;
   - add tarball inventory and clean-install regression tests;
   - align documentation and ForgePilot consumption guidance.

2. **TASK-0060 — Release Forge v0.6.0 reliability improvements**
   - inclu55 through TASK-0059;
   - prepare release notes;
   - create and verify the tag and GitHub Release;
   - publish a package only when required by the chosen contract;
   - update containing-release fields after verification.

3. **ForgePilot TASK-0014 — Validate released Forge end to end**
   - consume Forge through the official contract;
   - verify artifact finalization;
   - verify delayed check registration;
   - complete implementation and completion PR workflows;
   - confirm clean synchronized main.

A release task must not precede blocker resolution.

## Non-mutation evidence

The audit preserved:

- source HEAD and branch;
- working-tree cleanliness;
- `origin/main`;
- local tags;
- release metadata;
- protected implementation files;
- completed task contracts and artifacts;
- dogfooding release statuses;
- ForgePilot state.

No release, tag, version, package publication, remote branch, or ForgePilot mutation occurred.

## Acceptance-criteria result

| Criterion | Result |
| --- | --- |
| AC-01 release state and version recommendation | PASS |
| AC-02 dogfooding inventory | PASS |
| AC-03 release tooling, package, CLI, and documentation audit | PASS |
| AC-04 tarball construction and inventory | PASS as reproducible blocker evidence |
| AC-05 clean tarball installation and installed CLI probes | PASS as unavailable due to confirmed blocker |
| AC-06 fresh renamed checkout verification | PASS |
| AC-07 failure classification | PASS |
| AC-08 explicit READY or BLOCKED decision | PASS — BLOCKED |
| AC-09 repository non-mutation | PASS |
| AC-10 lifecycle chain and canonical verification | pending Tester and Reviewer |

## Candidate finding — inconsistent artifact type tokens

During Builder artifact creation, Forge required two different identifiers for the same artifact type:

- `forge artifact new` accepted `build_report`;
- `forge artifact finalize` accepted `build-report`.

Using the hyphenated form with `artifact new` failed, while using the underscored form with `artifact finalize` failed.

Classification:

`candidate_finding`

This does not independently block v0.6.0, but it creates avoidable operator failures. TASK-0059 should normalize artifact type identifiers across creation, finalization, help output, generated commands, and regression tests while preserving compatibility aliases where practical.

## Builder outcome

TASK-0058 Builder work is complete.

The release-readiness decision is:

**BLOCKED**

The Builder artifact outcome is `DONE` because the audit itself completed successfully and accurately identified the blockers.
