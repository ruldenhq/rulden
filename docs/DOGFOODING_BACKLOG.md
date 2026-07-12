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
- Upstream status: implemented_unreleased
- Target task: TASK-0055
- Regression evidence: deterministic discovery, normalization, duplicate detection, malformed-path rejection, empty-inventory rejection, completeness comparison, exact-once execution, and automatic new-test discovery in `test/test-runner.test.mjs`; canonical suite reports 19 discovered files and 387 passing tests.
- Resolution commit: `a2e4b170bce2a2c27bca4d5118a71a41806b2f85`
- Containing release: pending

## DF-002 — Validator tests depended on caller working directory

- Classification: confirmed portability defect
- Severity: high
- Confirmation: reproduced from repository root before TASK-0055
- Source: `test/post-task-check.test.mjs`
- Observed behavior: the CLI help regression test launched `./src/cli.mjs` relative to `process.cwd()`, passing from the validator package directory and failing from the repository root.
- Impact: the same test suite produced different results depending on invocation location.
- Consumer workaround: invoke affected tests from `tools/forge-validator`.
- Upstream status: implemented_unreleased
- Target task: TASK-0055
- Regression evidence: post-task-check test passes 18 of 18 from both repository-root and package-directory cwd, including checkout `forge-validator-portable-checkout-1097`.
- Resolution commit: `a2e4b170bce2a2c27bca4d5118a71a41806b2f85`
- Containing release: pending

## DF-003 — Validator fixtures copied live repository contracts and history

- Classification: confirmed test-isolation defect
- Severity: high
- Confirmation: confirmed by inspection of `test/validate.test.mjs`
- Source: Project Forge validator tests
- Observed behavior: every temporary validator fixture copied the current checkout's `.forge`, `docs`, and `AGENTS.md` trees.
- Impact: historical repository changes could alter unrelated test fixtures, create nondeterministic failures, or mask missing fixture inputs.
- Consumer workaround: none; tests depended on the current upstream checkout.
- Upstream status: implemented_unreleased
- Target task: TASK-0055
- Regression evidence: self-contained fixture creates all required project documents, workflow and role contracts, task contracts, valid artifact chains, and the intentional TASK-0004 retry gap; focused validator suite passes 132 of 132 and full verify passes 387 of 387.
- Resolution commit: `5c0ae0f267275a798e3534b11aa294bc17d3f755`
- Containing release: pending

## DF-004 — Test suite assumed checkout basename `ai-project-template`

- Classification: confirmed repository-portability defect
- Severity: medium
- Confirmation: confirmed by hardcoded basename assertion
- Source: `test/post-task-check.test.mjs`
- Observed behavior: a test required the repository directory name to equal `ai-project-template`.
- Impact: valid clones, worktrees, forks, and renamed local checkouts could fail despite identical repository contents.
- Consumer workaround: preserve the original checkout directory name.
- Upstream status: implemented_unreleased
- Target task: TASK-0055
- Regression evidence: root-cwd test, package-cwd test, and canonical verify pass from detached checkout `forge-validator-portable-checkout-1097`; canonical verify reports 387 passing tests and Forge contract validation passes.
- Resolution commit: `a2e4b170bce2a2c27bca4d5118a71a41806b2f85`
- Containing release: pending

---

## DF-C001 — Delayed GitHub PR check registration

- Classification: candidate upstream reliability improvement
- Severity: medium
- Confirmation: consumer behavior confirmed; upstream scope not yet approved
- Source: ForgePilot dogfooding
- Observed behavior: immediately watching a newly created PR can temporarily report no registered checks even though checks appear shortly afterward.
- Impact: operators may treat normal GitHub registration delay as a missing-check failure.
- Consumer workaround: ForgePilot contains a hardened watcher with a check-registration grace period.
- Upstream status: candidate
- Target task: TBD
- Regression evidence: pending upstream reproduction and bounded task
- Resolution commit: pending
- Containing release: pending

## DF-C002 — Lifecycle transition atomicity and recovery

- Classification: confirmed workflow reliability defect
- Severity: high
- Confirmation: reproduced upstream during the TASK-0055 Reviewer transition on 2026-07-13
- Source: Project Forge TASK-0055 Reviewer lifecycle execution
- Observed behavior: the Reviewer stage command changed TASK-0055 and the task board to `ready_for_pr` before a required `review_report` artifact existed. Canonical verification then failed because the new lifecycle status required that artifact.
- Impact: a successful mutating stage command can leave the repository in an invalid intermediate state until a separate artifact-creation step succeeds. An interruption between those steps requires manual diagnosis and recovery.
- Consumer workaround: inspect the task contract, board, artifacts, and Git state after every mutating transition; create the missing append-only artifact without repeating the successful transition; then rerun canonical verification.
- Upstream status: confirmed
- Target task: TBD
- Regression evidence: TASK-0055 Reviewer transition reproduced `in_progress -> ready_for_pr`, followed by a canonical verify result of 386 passed and 1 failed solely because `.forge/artifacts/TASK-0055/review-report-001.md` did not yet exist. No upstream fix or regression test has been implemented.
- Resolution commit: pending
- Containing release: pending
## DF-C003 — Artifact body editing and finalization UX

- Classification: candidate operator-experience improvement
- Severity: medium
- Confirmation: repeated workflow friction observed
- Source: Project Forge task execution
- Observed behavior: artifact scaffolding creates valid metadata but offers no bounded command for replacing scaffold text, validating final content, or finalizing an artifact.
- Impact: operators rely on external editing commands and must manually guard against overwrite or paste corruption.
- Consumer workaround: edit new artifact files directly, verify hashes where needed, and run Forge validation before lifecycle transitions.
- Upstream status: candidate
- Target task: TBD
- Regression evidence: pending
- Resolution commit: pending
- Containing release: pending

## DF-C004 — Local CLI discoverability without a global binary

- Classification: candidate documentation and packaging improvement
- Severity: low
- Confirmation: environment behavior confirmed; not currently classified as a functional defect
- Source: Project Forge and ForgePilot operator sessions
- Observed behavior: the `forge` global command may be unavailable while the repository-local CLI works through `node tools/forge-validator/src/cli.mjs`.
- Impact: copied suggested commands may fail until the operator substitutes the repository-local command surface.
- Consumer workaround: use `node tools/forge-validator/src/cli.mjs ...` or configured package scripts.
- Upstream status: candidate
- Target task: TBD
- Regression evidence: pending decision on supported installation and documentation contract
- Resolution commit: pending
- Containing release: pending

---

## Investigated Non-Finding

### Root-level `pnpm verify`

- Classification: not_upstream_defect
- Explanation: Project Forge intentionally has no root `package.json`. The canonical command is defined in `.forge/project.yaml` as `pnpm -C tools/forge-validator verify`.
- Required action: none unless Project Forge later adopts a root package manifest.
