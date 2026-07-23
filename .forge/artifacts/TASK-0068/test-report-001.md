---
schema_version: 1
task_id: TASK-0068
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0068/plan-001.md
  - .forge/artifacts/TASK-0068/build-report-001.md
---

# Test Report

## Summary

Verified the TASK-0068 Rulden package and CLI migration candidate.

The package, CLI identity, repository validation, automated tests, npm and pnpm
package inventory, license, documentation formatting, and Builder artifact all
passed the required Tester checks.

## Automated tests

Command:

    pnpm -C tools/forge-validator test

Result:

- tests: 555;
- passed: 555;
- failed: 0;
- cancelled: 0;
- skipped: 0;
- todo: 0.

The test suite includes package metadata, installed-consumer isolation,
distribution inventory, CLI routing, lifecycle validation, artifact validation,
PR operators, release status, security workflow, and workflow smoke coverage.

## Canonical verification

Command:

    pnpm -C tools/forge-validator verify

Result:

- canonical package test inventory executed successfully;
- all 555 tests passed;
- repository contract validation passed.

## CLI identity

Commands:

    node tools/forge-validator/src/cli.mjs --version
    node tools/forge-validator/src/cli.mjs help

Verified:

- version output is exactly `0.7.0-beta.1`;
- help title is `Rulden CLI`;
- public command is `rulden`;
- release example uses `Rulden v0.4.0`;
- required lifecycle, artifact, prompt, PR, and release routes are present.

## Package metadata

Verified:

- package name: `@rulden/cli`;
- version: `0.7.0-beta.1`;
- only public binary: `rulden`;
- binary target: `./src/cli.mjs`;
- no `forge` compatibility binary;
- Node.js engine: `>=24 <25`;
- license: Apache-2.0;
- public npm access configuration;
- no `main`, `exports`, or funding field.

## Package inventory

Commands:

    npm pack --dry-run
    pnpm pack --dry-run

Both package managers produced the expected candidate:

    rulden-cli-0.7.0-beta.1.tgz

Verified required inventory:

- `LICENSE`;
- `README.md`;
- `package.json`;
- 23 required runtime modules under `src/`.

Verified excluded inventory:

- tests;
- fixtures;
- lockfiles;
- repository task history;
- repository workflows;
- unrelated documentation;
- bundled dependencies.

## License

Verified that `tools/forge-validator/LICENSE` is present, non-empty, and contains
the Apache License 2.0 text.

## Installed-consumer evidence

The automated distribution-contract test passed and proved that npm-compatible
tarballs install and execute independently of the source checkout.

The consumer test verifies execution without:

- `NODE_PATH`;
- package links;
- private GitHub access;
- source-checkout runtime imports;
- undeclared runtime dependencies.

## Publishing workflow review

Inspected `.github/workflows/npm-publish.yml`.

Verified:

- manual `workflow_dispatch`;
- exact repository, visibility, and main-branch gates;
- least-privilege permissions;
- GitHub OIDC through `id-token: write`;
- exact package and version validation;
- candidate pack inspection;
- npm provenance;
- public access;
- `beta` dist-tag;
- no long-lived npm publication token.

No publication was executed.

## Artifact validation

Validated:

    .forge/artifacts/TASK-0068/build-report-001.md

Result:

- artifact validation passed;
- mode: validation;
- state: validated;
- changed: no.

## Formatting and boundaries

Verified:

- `git diff --check` passes;
- all changed and untracked paths are within TASK-0068 allowed files;
- immutable v0.6.x release evidence remains unchanged;
- no npm, GitHub Release, tag, namespace, repository visibility, or external
  publication mutation occurred.

## Residual observations

Some internal implementation names and historical test descriptions still use
Forge terminology.

These references describe existing internal `.forge` contracts, compatibility
scripts, historical evidence, and protected repository infrastructure. Their
renaming is outside TASK-0068 and does not expose a public `forge` package
binary.

## Outcome

PASS
