---
schema_version: 1
task_id: TASK-0068
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0068/plan-001.md
---

# Build Report

## Summary

Implemented the approved migration from the internal Forge package identity to
the publication-ready Rulden beta candidate.

The implementation prepares `@rulden/cli@0.7.0-beta.1` and the `rulden` binary
without publishing the package or performing any external registry, repository,
release, namespace, or visibility mutation.

## Package identity

Updated `tools/forge-validator/package.json` to provide:

- package name `@rulden/cli`;
- version `0.7.0-beta.1`;
- public package configuration;
- Apache-2.0 license metadata;
- approved repository, homepage, bugs, and keyword metadata;
- Node.js engine range `>=24 <25`;
- only the `rulden` binary;
- no `forge` compatibility binary;
- no `main`, `exports`, funding, or global-installation contract;
- `yaml@2.9.0` as the only production dependency.

Added the exact Apache-2.0 license text to the package inventory.

## CLI identity

Updated public CLI help, version metadata errors, tests, and distribution
fixtures from the former public Forge identity to Rulden.

The public command now reports:

- `Rulden CLI`;
- binary `rulden`;
- package version sourced from `@rulden/cli`;
- Rulden-branded help and release examples.

Repository-local internal paths such as `.forge` and
`tools/forge-validator` remain unchanged because their renaming is outside
TASK-0068.

## Package and consumer verification implementation

Updated distribution-contract and installed-consumer tests to verify:

- exact package name and prerelease version;
- exact `rulden` binary contract;
- absence of a public `forge` binary;
- npm and pnpm tarball agreement;
- required README, LICENSE, package metadata, and runtime modules;
- exclusion of tests, fixtures, lockfiles, task evidence, and unrelated files;
- clean consumer execution without `NODE_PATH`, package linking, private
  repository access, or source-checkout runtime imports.

## Trusted publishing

Added `.github/workflows/npm-publish.yml`.

The workflow:

- is manually dispatched;
- is restricted to public `rulden/rulden` on `main`;
- uses pinned actions;
- grants least-privilege permissions;
- uses GitHub OIDC through `id-token: write`;
- installs and verifies the repository;
- validates exact package identity and version;
- packs and inspects the candidate;
- requires npm provenance;
- publishes only under the `beta` dist-tag;
- contains no long-lived npm token.

The workflow is intentionally inert until external trusted-publisher
registration and publication approval are completed in a later task.

## Documentation

Updated:

- root `README.md`;
- package `README.md`;
- `docs/DISTRIBUTION.md`;
- `docs/PUBLIC_LAUNCH_READINESS.md`;
- task board and TASK-0068 contract wording.

Historical v0.6.x release evidence and completed artifacts retain the former
Forge identity.

## Scope boundaries

No npm publication was executed.

No npm organization, trusted publisher, tag, GitHub Release, release asset,
repository visibility, repository name, owner, ForgePilot repository, or
external namespace was mutated.

## Builder checks

Builder editing checks completed:

- package and CLI identity inspection;
- changed-file boundary inspection;
- Markdown and whitespace validation with `git diff --check`;
- publishing workflow inspection;
- public documentation alignment review.

Full canonical tests, package packing, installed-consumer execution, security
review, and acceptance verification are delegated to Tester.

## Outcome

READY_FOR_TEST
