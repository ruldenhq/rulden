# Dogfooding Backlog

## Purpose

This document is the canonical Project Forge registry for confirmed dogfooding findings, unresolved candidates, consumer workarounds, upstream implementation status, regression evidence, resolution commits, and containing releases.

A consumer-side workaround does not resolve an upstream Project Forge finding. A finding becomes released only after its implementation and regression evidence are included in a published Project Forge release.

## Status Vocabulary

- `confirmed`: reproduced against Project Forge and not yet implemented upstream.
- `candidate`: observed friction or a possible defect that still requires bounded upstream confirmation.
- `implemented_unreleased`: implemented upstream with regression evidence, but not included in a published release.
- `released`: implemented, verified, and included in a published Project Forge release.
- `not_upstream_defect`: investigated behavior that is working as designed or belongs to consumer configuration.

## Update Rules

Each entry must retain its stable identifier. Resolution commit and containing release fields must remain empty until corresponding evidence exists. Consumer task or PR evidence may document a workaround, but cannot be used as the upstream resolution commit.

---

## DF-001 — Fragile manually enumerated Validator test inventory

- Classification: confirmed validator defect
- Severity: high
- Confirmation: reproduced during ForgePilot and Project Forge TASK-0055 reconnaissance
- Source: ForgePilot dogfooding; Project Forge validator package script
- Observed behavior: the package test script manually listed every `.test.mjs` path, allowing malformed concatenated paths and newly added tests to be silently omitted.
- Impact: canonical verification could report success without executing the complete intended test suite.
- Consumer workaround: ForgePilot corrected its local malformed path and used explicit verification.
- Upstream status: released
- Target task: TASK-0055
- Regression evidence: deterministic discovery, normalization, duplicate detection, malformed-path rejection, empty-inventory rejection, completeness comparison, exact-once execution, and automatic new-test discovery in `test/test-runner.test.mjs`; canonical suite reports 19 discovered files and 387 passing tests.
- Release evidence: resolution ancestry and TASK-0055 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commit: `a2e4b170bce2a2c27bca4d5118a71a41806b2f85`
- Containing release: v0.6.0

## DF-002 — Validator tests depended on caller working directory

- Classification: confirmed portability defect
- Severity: high
- Confirmation: reproduced from repository root before TASK-0055
- Source: `test/post-task-check.test.mjs`
- Observed behavior: the CLI help regression test launched `./src/cli.mjs` relative to `process.cwd()`, passing from the validator package directory and failing from the repository root.
- Impact: the same test suite produced different results depending on invocation location.
- Consumer workaround: invoke affected tests from `tools/forge-validator`.
- Upstream status: released
- Target task: TASK-0055
- Regression evidence: post-task-check test passes 18 of 18 from both repository-root and package-directory cwd, including checkout `forge-validator-portable-checkout-1097`.
- Release evidence: resolution ancestry and TASK-0055 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commit: `a2e4b170bce2a2c27bca4d5118a71a41806b2f85`
- Containing release: v0.6.0

## DF-003 — Validator fixtures copied live repository contracts and history

- Classification: confirmed test-isolation defect
- Severity: high
- Confirmation: confirmed by inspection of `test/validate.test.mjs`
- Source: Project Forge validator tests
- Observed behavior: every temporary validator fixture copied the current checkout's `.forge`, `docs`, and `AGENTS.md` trees.
- Impact: historical repository changes could alter unrelated test fixtures, create nondeterministic failures, or mask missing fixture inputs.
- Consumer workaround: none; tests depended on the current upstream checkout.
- Upstream status: released
- Target task: TASK-0055
- Regression evidence: self-contained fixture creates all required project documents, workflow and role contracts, task contracts, valid artifact chains, and the intentional TASK-0004 retry gap; focused validator suite passes 132 of 132 and full verify passes 387 of 387.
- Release evidence: resolution ancestry and TASK-0055 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commit: `5c0ae0f267275a798e3534b11aa294bc17d3f755`
- Containing release: v0.6.0

## DF-004 — Test suite assumed checkout basename `ai-project-template`

- Classification: confirmed repository-portability defect
- Severity: medium
- Confirmation: confirmed by hardcoded basename assertion
- Source: `test/post-task-check.test.mjs`
- Observed behavior: a test required the repository directory name to equal `ai-project-template`.
- Impact: valid clones, worktrees, forks, and renamed local checkouts could fail despite identical repository contents.
- Consumer workaround: preserve the original checkout directory name.
- Upstream status: released
- Target task: TASK-0055
- Regression evidence: root-cwd test, package-cwd test, and canonical verify pass from detached checkout `forge-validator-portable-checkout-1097`; canonical verify reports 387 passing tests and Forge contract validation passes.
- Release evidence: resolution ancestry and TASK-0055 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commit: `a2e4b170bce2a2c27bca4d5118a71a41806b2f85`
- Containing release: v0.6.0

---

## DF-C001 — Delayed GitHub PR check registration

- Classification: confirmed upstream reliability defect
- Severity: medium
- Confirmation: consumer behavior confirmed and deterministically reproduced upstream
- Source: ForgePilot dogfooding
- Observed behavior: immediately watching a newly created PR can temporarily report no registered checks even though checks appear shortly afterward.
- Impact: operators may treat normal GitHub registration delay as a missing-check failure or continue without trustworthy merge-safety evidence.
- Consumer workaround: use the hardened watcher with bounded registration polling and fail-closed result classification.
- Upstream status: released
- Target task: TASK-0056
- Regression evidence: `pr-watch.test.mjs` covers immediate registration, delayed registration, registration exhaustion, malformed or unavailable GitHub responses, pending checks, failed checks, cancelled checks, bounded watch timeout, and PR head changes before and after watch.
- Release evidence: resolution ancestry and TASK-0056 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commits: `2a47fb6b5b28579c30ef5cd52f11c13f594e71f9`, `d9ba86e32e991bdc1385d487f26f74c36dba122a`
- Containing release: v0.6.0

## DF-C002 — Lifecycle transition atomicity and recovery

- Classification: confirmed workflow reliability defect
- Severity: high
- Confirmation: reproduced upstream during the TASK-0055 Reviewer transition on 2026-07-13
- Source: Project Forge TASK-0055 Reviewer lifecycle execution
- Observed behavior: the Reviewer stage command changed TASK-0055 and the task board to `ready_for_pr` before a required `review_report` artifact existed. Canonical verification then failed because the new lifecycle status required that artifact.
- Impact: a successful mutating stage command could leave the repository in an invalid intermediate state and require manual diagnosis after interruption.
- Consumer workaround: use the hardened lifecycle transition command, preserve append-only artifacts, follow partial-state recovery diagnostics, and rerun canonical verification before remote actions.
- Upstream status: released
- Target task: TASK-0056
- Regression evidence: `stage-task.test.mjs` reproduces missing Reviewer evidence, verifies zero mutation on validation failure, verifies rollback after a later write failure, verifies successful retry, verifies safe idempotent no-op behavior, and verifies explicit recovery diagnostics for historical partial states. `workflow-smoke.test.mjs` verifies the complete compatible lifecycle.
- Release evidence: resolution ancestry and TASK-0056 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commits: `9b28a5fa7730a05287e061220b07713611801c55`, `9287e6b1b4dfb15ccf2050d3feaadcfb826ab369`, `41328cdbfdc3dadd81b18e4d586fd209846670a4`
- Containing release: v0.6.0

## DF-C003 — Artifact body editing and finalization UX

- Classification: confirmed operator-experience defect
- Severity: medium
- Confirmation: repeated workflow friction reproduced during Project Forge task execution
- Source: Project Forge task execution
- Observed behavior: artifact scaffolding created valid metadata but offered no bounded command for replacing scaffold text, validating final body content, or restoring the artifact after a failed edit.
- Impact: operators relied on external editing commands and had to manually guard against front matter damage, wrong-attempt edits, paste corruption, scaffold residue, invalid repository state, and incomplete rollback.
- Consumer workaround: use `forge artifact finalize` through the repository-local CLI with an explicit task ID, artifact type, attempt, and optional body file.
- Upstream status: released
- Target task: TASK-0057
- Regression evidence: `finalize-artifact.test.mjs` covers explicit selectors, body replacement, exact front matter preservation including CRLF, validation-only operation, absolute and repository-relative body paths, identical-content no-op behavior, invalid arguments, unsafe body input, scaffold residue, canonical validation failure, partial write recovery, exact rollback, rollback failure reporting, and unrelated-file preservation. CLI and scaffold regressions verify routing, help output, and the shared canonical placeholder. Canonical verification reports 438 passing tests.
- Release evidence: resolution ancestry and TASK-0057 evidence are included in immutable release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; `docs/releases/v0.6.0.md` records the correction, and TASK-0060 independently verified the published release assets.
- Resolution commits: `dccaf8eb819e40f4838e2d278c8dec682a84639e`, `d1be7727ffdd107e5f2018b3583a86852bbc2502`
- Containing release: v0.6.0

## DF-C004 — Local CLI discoverability without a global binary

- Classification: packaging and documentation improvement
- Severity: low
- Confirmation: confirmed during Project Forge and ForgePilot operator sessions
- Source: Project Forge and ForgePilot operator sessions
- Observed behavior: a global `forge` command may be unavailable even though the repository-local CLI works.
- Impact: commands can fail when they assume global installation or do not distinguish source-checkout development from release-consumer installation.
- Consumer workaround: before the containing release, use the repository-local CLI or package scripts. After release, install the verified tarball as a project-local dependency and invoke `forge` through npm or pnpm.
- Upstream status: released
- Target task: TASK-0059
- Regression evidence: candidate version 0.6.0 is reported by `forge --version`; npm and pnpm pack succeed; archive inventory is constrained; a clean offline consumer installation invokes its own `node_modules/.bin/forge` without `NODE_PATH`, links, source-checkout dependencies, or repository-local executable paths; installed help, version, canonical validation, and workflow smoke pass. Canonical verification reports 454 passing tests before documentation alignment.
- Release evidence: annotated tag `v0.6.0` object `adbfdd678ef32f0d1a1f19321a1c7116c87b14c5` resolves to release commit `8992605a6036011d4e77fe9157bc54b0d18fef58`; GitHub Release `Forge v0.6.0` contains the canonical tarball and checksum; the downloaded tarball SHA-256 is `2f43be1545960ba890920c96ee692a758213d3222f9b09286afafe12c9507989`; the approved 20-file inventory SHA-256 is `0de801d80f26dc9ef39fdefcbef14619b731f7780343f4e335ccbeb84e3a13d3`; checksum verification, clean installation, installed version, help, validation, and workflow smoke all pass.
- Related TASK-0058 blockers: package version, pack failure, installed version reporting, clean installation, source-checkout independence, consumer invocation, and artifact selector inconsistencies are implemented and regression-covered.
- Resolution commits: `c779ca676c4837970ce68cff8dfda7be71b48ccd`, `0c894564ff6351be5e31ab383ef82c54b5fb8387`; documentation is recorded by the containing TASK-0059 commit.
- Containing release: v0.6.0


## DF-C005 — Completion PR operator cannot reuse a prepared local branch

- Classification: operator idempotency and recovery improvement
- Severity: medium
- Confirmation: reproduced during Project Forge TASK-0059 completion on 2026-07-15
- Source: Project Forge TASK-0059 completion workflow
- Observed behavior: `forge pr create-completion` switched to and verified `main`, then failed because the expected local completion branch already existed, even though that branch contained the correct clean completion commit and no remote completion branch or pull request existed.
- Reproduction: prepare and commit the valid completion mutation on `chore/complete-TASK-XXXX`, leave the branch local-only, then run `forge pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX`.
- Impact: a safe retry cannot continue from valid prepared state. The operator changes the checked-out branch before reporting the conflict and requires manual restoration, revalidation, push, and pull-request creation.
- Consumer workaround: verify the existing branch base, exact HEAD, clean tree, completion-only inventory, lifecycle state, and canonical checks; then push the existing branch and create or reuse the completion pull request without creating another completion commit.
- Upstream status: released
- Target task: TASK-0061
- Regression evidence: deterministic node:test coverage now validates fresh, prepared-local, matching-remote, open-PR, merged-PR, dirty, divergent, ambiguous, invalid-topology, invalid-inventory, and fail-closed states. Discovery is read-only before classification failure; executor verification occurs before mutation; the packaged CLI route and thin compatibility adapter are covered; and an independently installed tarball successfully runs `forge pr create-completion --help`. Final Builder canonical verification passed 489/489 tests.
- Resolution commits: `ccb2f60d207246d9ba649f6cad523b5b6654c0aa`, `8a9b25b5bcbfc86f235a717ba4555b19a21839ca`, `d0e265cc4834567163e9a1496ebe445525807e9c`, `c782e932fa4cf8c55ee234edad56a2bfc3183d82`, `765b7ec1af807c5a5f7a0a679daaf8421828b26a`, and `6c37766bae70f1315a5b123092a7860a898d6d57`.
- Containing release: v0.6.1

## DF-C006 — Installed consumer operator routing resolves repository scripts under node_modules

- Classification: confirmed distribution and canonical PR workflow defect
- Severity: high
- Confirmation: deterministically confirmed during TASK-0061 Builder reconnaissance from the installed package path calculation, CLI operator resolver, and published package inventory
- Source: Project Forge TASK-0061 Builder reconnaissance
- Observed behavior: the CLI derives the repository root as two directories above the validator package. This resolves correctly in the Project Forge source checkout, but a project-local tarball installation resolves it to the consumer's node_modules directory. Shell-routed PR and prompt commands then look for scripts under node_modules/scripts/operator even though the package publishes only src and README.md.
- Reproduction: install the Forge tarball as a project-local dependency and invoke a shell-routed PR operator. The resolver targets a scripts/operator path beneath node_modules instead of a valid consumer repository or packaged runtime entrypoint.
- Impact: the installed release consumer cannot execute the advertised full PR lifecycle independently of the Project Forge source checkout. This blocks real ForgePilot release-consumer dogfooding.
- Consumer workaround: use the Project Forge source checkout or invoke suitable repository scripts manually. This workaround violates the intended source-checkout-independent consumer contract.
- Upstream status: released
- Target task: TASK-0062
- Regression evidence: deterministic node:test coverage validates shared repository-root and command primitives, packaged prompt rendering, implementation-PR creation, implementation and completion merge flows, strict argument parsing, fail-closed preflight behavior, safe recovery states, thin compatibility adapters, and caller-root preservation. An independently installed tarball executes help for `forge pr create-implementation`, `forge pr merge-implementation`, `forge pr merge-completion`, and `forge prompt`, and renders a real prompt from the isolated consumer repository without resolving `node_modules/scripts/operator`. Final Builder verification passed 545/545 tests with no real GitHub mutation.
- Resolution commits: `2d54f3cea38f6620b065d2d7b5b5f4e6b62c5784`, `7687ac44a743235562adb8b66c0e3940c36c300a`, `3b62c33a9af22ca232a052f7e83fe868a6c2044f`, `11e2de6bdb189e444fca4eb7948bb5cbbaf194c0`, `7a1aa6f2cf570b6b72200cb0ae75382edf3f2a47`, `bf2b47328bcbc7f793241a3bb9417a6bde8c6872`, `5cad4b6d9f1ae231d3afe813f7396e87d3eae6c5`, `62e6ebc74cb505f3f122403ebebc701d259b5b35`, and `99f885a94ba88f6d04ed326307b52b4f2ba92ace`.
- Containing release: v0.6.1


## DF-C007 — Installed repository-aware commands resolve the consumer repository under node_modules

- Classification: confirmed installed-distribution repository-root defect
- Severity: high
- Confirmation: deterministically reproduced during TASK-0063 Builder clean-consumer verification on 2026-07-20
- Source: Project Forge TASK-0063 Builder package verification
- Observed behavior: an independently installed `forge status` process starts in the consumer repository but resolves `docs/TASKS.md` beneath the consumer `node_modules` directory and exits with ENOENT. The same package-relative dispatch model affects `forge next`, `forge pr status`, and the working directory used by direct implementation and merge PR operator runtimes.
- Reproduction: install the v0.6.1 candidate tarball as a project-local dependency in an isolated Forge consumer, initialize Git in that consumer, and run plain `forge status`.
- Impact: installed consumers cannot reliably use lifecycle inspection and affected PR routes independently of the Project Forge source checkout. This blocks v0.6.1 publication.
- Consumer workaround: use the Project Forge source checkout or pass an explicit repository root where a command supports it. This is not acceptable for the advertised plain installed CLI workflow.
- Upstream status: released
- Target task: TASK-0063
- Regression evidence: canonical verification passes 549/549; the independently installed candidate executes plain `forge status`, `forge next`, and `forge pr status` against its isolated consumer Git repository; PR operator cwd propagation is covered without real GitHub mutation.
- Resolution commits: `269be569c3890d66b0dba5195f4ed6e51ce96fd7`.
- Containing release: v0.6.1

---

## Investigated Non-Finding

### Root-level `pnpm verify`

- Classification: not_upstream_defect
- Explanation: Project Forge intentionally has no root `package.json`. The canonical command is defined in `.forge/project.yaml` as `pnpm -C tools/forge-validator verify`.
- Required action: none unless Project Forge later adopts a root package manifest.

## DF-C008 - Private GitHub Release assets are not a public package channel

Status: open
Severity: release-blocking for external consumers
Class: distribution architecture limitation
Observed: 2026-07-21
Source consumer: ForgePilot TASK-0014

### Observation

ForgePilot attempted to adopt the immutable Forge v0.6.1 package from a private
GitHub Release.

Authenticated GitHub-specific asset retrieval succeeded, while the ordinary
private Release URL was unavailable to the package manager and installation
failed with HTTP 404 behavior.

### Impact

A consumer cannot install the package through its normal dependency workflow
without private repository credentials.

ForgePilot TASK-0014 is blocked before Builder execution and retains its copied
validator until a public package exists.

### Rejected workaround

Do not require a personal access token from each user or CI system.

That approach would:

- make installation credential-dependent;
- require cross-repository secret distribution;
- complicate local onboarding;
- create avoidable CI privilege and rotation requirements;
- fail the intended public distribution contract.

### Required remediation

- implement the selected Rulden identity and `@ruldenhq/cli` package contract;
- complete TASK-0067 ownership and licensing;
- publish an explicitly approved exact public npm beta;
- use trusted publishing and provenance;
- verify npm and pnpm installation without PAT or private repository access;
- verify Linux, macOS, and Windows consumers;
- resume ForgePilot TASK-0014 with a new Planner attempt against the exact
  public version.

### TASK-0066 identity contract

TASK-0066 selects Rulden as the open-source product recommendation and
historically selected the unavailable `rulden/rulden`, `@rulden`, and
`@rulden/cli` public namespace tuple.

TASK-0069 supersedes that tuple with the current local targets
`ruldenhq/rulden`, `@ruldenhq`, and `@ruldenhq/cli`. The product remains
Rulden and the executable remains `rulden`.

ForgePilot TASK-0014 remains blocked. It must not consume a guessed,
unpublished, floating, private, or repository-backed dependency.

After separate trusted-publication and consumer-validation tasks publish and
verify an exact beta, ForgePilot must restart planning against the exact
approved version, beginning with `@ruldenhq/cli@0.7.0-beta.1` or the later exact
beta that actually passes the release gate.

No ForgePilot file, task, repository, or external setting is changed by
TASK-0066.

### Classification

This is not a Forge CLI v0.6.1 runtime defect.

GitHub Release tarballs may remain immutable secondary verification artifacts,
but npm must be the primary consumer channel.

## DF-C009 - Independent full-history scanner gate

Status: resolved by TASK-0065
Severity: public-launch blocking before resolution
Class: security assurance gap
Observed: 2026-07-21
Resolved: 2026-07-21

### Observation

TASK-0064 found no confirmed secret through manual current-tree and history
checks, but no independent full-history scanner result existed.

GitHub secret scanning was unavailable on the private repository and Gitleaks
was not installed.

### Resolution

TASK-0065 adds:

- Gitleaks 8.30.1 pinned to an official Linux x64 archive checksum;
- a fail-closed repository-owned runner;
- complete reachable history scanning;
- 100 percent redaction;
- deletion of raw report and scanner log material;
- a least-privilege PR and main workflow;
- focused contract tests;
- zero broad allowlists or baseline suppressions.

The read-only prescan returned `CLEAN` with zero findings.

The exact implementation revision is scanned again before Builder evidence is
finalized.

### Residual risk

Regex and entropy scanning cannot prove that no secret exists.

Future findings must be handled without exposing values. Credential rotation,
revocation, or Git-history rewriting requires a separate explicitly authorized
task.

## TASK-0067 licensing outcome

The ownership and licensing audit found no blocker candidates. Apache-2.0 is adopted for the Rulden core, with external code contributions temporarily closed. ForgePilot package adoption remains deferred until the later public-package and cross-platform gates are completed.
