---
schema_version: 1
task_id: TASK-0059
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0059/plan-001.md
---

# TASK-0059 Build Report

## Summary

Implemented and regression-tested the supported Forge Validator distribution contract without publishing a release.

Forge Validator now has a deterministic candidate package version, produces npm-compatible tarballs, installs into a clean consumer project, executes through the installed project-local binary, and documents the supported consumer workflow.

## Implementation

### Package version and runtime contract

- Added package candidate version `0.6.0`.
- Kept `tools/forge-validator/package.json` as the authoritative version source.
- Added deterministic `forge --version` and `forge -v` output.
- Declared the supported runtime as Node.js 24 or newer.
- Added a package files allowlist containing runtime source files and the package README.
- Preserved the existing `forge` bin entrypoint.

### Artifact selector contract

- Added centralized artifact selector normalization.
- Established canonical external selectors:
  - `plan`;
  - `build-report`;
  - `test-report`;
  - `review-report`.
- Preserved `build_report`, `test_report`, and `review_report` as compatibility aliases.
- Preserved the existing underscored internal artifact metadata values.
- Updated scaffolding, finalization, workflow smoke, CLI help, and current documentation to use the canonical selectors.

### Tarball and installed-consumer contract

- Made both `pnpm pack` and `npm pack` produce `local-forge-validator-0.6.0.tgz`.
- Added exact packed-inventory regression coverage.
- Verified exclusion of tests, lifecycle evidence, Git metadata, lockfiles, source-checkout dependencies, and unrelated repository content.
- Added a clean offline consumer-installation fixture.
- Installed the Forge tarball and its runtime dependency without package links or `NODE_PATH`.
- Verified that installed dependencies resolve inside the consumer project rather than the Project Forge checkout.
- Added installed project-local CLI checks for help, version, repository validation, and bounded workflow smoke.
- Fixed CLI direct-execution detection so an installed symlinked `node_modules/.bin/forge` executes correctly.
- Added `forge validate [REPOSITORY]` routing for installed canonical repository validation.

### Documentation and dogfooding evidence

- Added `docs/DISTRIBUTION.md`.
- Documented source-checkout and release-consumer operating modes.
- Documented npm and pnpm installation, invocation, version inspection, upgrade, downgrade, uninstall, and troubleshooting.
- Explicitly excluded public registry publication and guaranteed global installation from the supported contract.
- Recorded the architecture decision in `docs/DECISIONS.md`.
- Updated current artifact commands to use canonical hyphenated selectors.
- Updated `DF-C004` to `implemented_unreleased`.
- Kept the containing release pending for TASK-0060.

## Verification evidence

The implementation was developed in three bounded commits:

- `c779ca676c4837970ce68cff8dfda7be71b48ccd` — package version, CLI version reporting, and centralized artifact selector contract.
- `0c894564ff6351be5e31ab383ef82c54b5fb8387` — tarball inventory, clean offline installation, installed CLI execution, source-checkout independence, and symlink regression coverage.
- `7b365a1d5a3c70e7eb0675a2a088d8e337d84340` — distribution documentation, architecture decision, canonical command alignment, workflow-smoke alignment, and dogfooding evidence.

Observed verification results:

- Phase 1 targeted tests: 112 passed, 0 failed.
- Phase 2 targeted tests: 55 passed, 0 failed.
- Phase 3 targeted tests: 58 passed, 0 failed.
- Canonical expanded suite: 454 passed, 0 failed.
- Canonical repository validation passed.
- `pnpm pack` passed.
- `npm pack` passed.
- Clean offline consumer installation passed.
- Installed `forge --help` passed.
- Installed `forge --version` printed `0.6.0`.
- Installed `forge validate REPOSITORY` passed.
- Installed `forge smoke` passed.

## Scope and safety

Only TASK-0059-approved implementation, test, documentation, lifecycle, and evidence files were modified.

The implementation did not:

- create or move a Git tag;
- create or edit a GitHub Release;
- publish to a package registry;
- upload a release asset;
- modify GitHub Actions or repository settings;
- modify completed TASK-0001 through TASK-0058 evidence;
- modify ForgePilot;
- start TASK-0060;
- declare version 0.6.0 released.

## Outcome

READY_FOR_TEST
