---
schema_version: 1
task_id: TASK-0059
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0059 Implementation Plan

## Planner decision

**Planner outcome: READY_FOR_APPROVAL**

TASK-0059 has a bounded and implementable design.

The task will establish a release-consumer distribution contract and remove the blockers recorded by TASK-0058 without publishing, tagging, or releasing Forge.

## Architectural decisions

### 1. Supported distribution model

The supported released-consumer artifact will be a versioned npm-compatible tarball produced from:

`tools/forge-validator`

The tarball will later be attached to a verified GitHub Release by TASK-0060.

TASK-0059 will not:

- publish to the public npm registry;
- publish to a private registry;
- require a globally installed `forge`;
- create a tag;
- create a GitHub Release;
- upload a release asset.

Repository-local execution remains supported for Forge development.

Consumer installation will use the release tarball as a project-local dependency.

### 2. Authoritative version source

`tools/forge-validator/package.json` will be the authoritative package-version source.

The candidate package version will be:

`0.6.0`

A new module:

`tools/forge-validator/src/version.mjs`

will resolve the adjacent package metadata relative to its own module location rather than `process.cwd()`.

It will expose a deterministic package-version reader for the CLI and tests.

The CLI will recognize:

- `forge --version`;
- `forge -v`.

Both forms will print only the exact package version and exit with code 0.

This remains a candidate version until TASK-0060 creates and verifies the containing release.

### 3. Package boundary

`tools/forge-validator/package.json` will define deterministic package metadata, including:

- `version`;
- the existing `forge` bin;
- supported Node.js engines;
- an explicit packed-file allowlist;
- runtime dependency metadata.

The packed artifact should contain only the files required to install and run Forge Validator, principally:

- `package.json`;
- package README;
- runtime files under `src`;
- automatically included npm package metadata where applicable.

The package must exclude:

- tests;
- `.forge` task and artifact evidence;
- repository-level documentation;
- Git metadata;
- temporary output;
- unrelated project files;
- source-checkout-only fixtures.

Both `pnpm pack` and `npm pack` must succeed into temporary destinations.

Tests must inspect the actual tarball inventory rather than infer it from configuration.

### 4. Clean consumer installation

A deterministic helper will create isolated temporary workspaces for:

- package output;
- consumer project;
- Forge repository fixture.

The generated tarball will be installed into a clean consumer project without:

- `NODE_PATH`;
- package linking;
- source repository `node_modules`;
- a repository-local CLI path;
- system PATH mutation.

The tests will execute the exact consumer-local binary from:

`node_modules/.bin/forge`

The consumer checks will cover:

- `--help`;
- `--version`;
- Forge validation against an isolated repository fixture;
- a bounded workflow or lifecycle smoke scenario supported by the installed package.

The source repository must not participate in runtime module resolution.

### 5. Artifact selector contract

A new central module:

`tools/forge-validator/src/artifact-types.mjs`

will own the mapping between:

- canonical external selectors;
- legacy compatibility aliases;
- internal metadata values;
- filenames;
- producing roles and expected outcomes where shared behavior benefits from centralization.

Canonical external selectors:

- `plan`;
- `build-report`;
- `test-report`;
- `review-report`.

Legacy aliases retained for compatibility:

- `build_report`;
- `test_report`;
- `review_report`.

Internal YAML metadata remains unchanged:

- `plan`;
- `build_report`;
- `test_report`;
- `review_report`.

`artifact new` and `artifact finalize` will use the same normalization path.

CLI help and current documentation will advertise hyphenated selectors as canonical.

The compatibility aliases will remain tested but will not be presented as the preferred interface.

### 6. Documentation contract

A new document:

`docs/DISTRIBUTION.md`

will define:

- supported source-checkout mode;
- supported release-consumer mode;
- tarball installation;
- project-local invocation;
- version inspection;
- upgrade;
- downgrade;
- uninstall;
- troubleshooting;
- unsupported npm-registry and guaranteed-global-install assumptions;
- separation between candidate package version and verified release state.

Relevant commands in the root README, package README, bootstrap guide, and demo will be aligned with the canonical artifact selectors and distribution model.

`docs/DECISIONS.md` will record the distribution decision.

`docs/DOGFOODING_BACKLOG.md` will record implementation and regression evidence while leaving findings unreleased until TASK-0060.

## Implementation sequence

### Phase 1 — Centralize artifact selectors

1. Add `src/artifact-types.mjs`.
2. Define canonical selector records.
3. Add underscore compatibility aliases.
4. Refactor `scaffold-artifact.mjs`.
5. Refactor `finalize-artifact.mjs`.
6. Update CLI help and routing where required.
7. Add focused selector and compatibility tests.

This phase should be completed before documentation changes so the documented command surface matches implemented behavior.

### Phase 2 — Add package version and CLI reporting

1. Add package version `0.6.0`.
2. Add supported Node.js engine metadata.
3. Add deterministic packed-file configuration.
4. Add `src/version.mjs`.
5. Route `--version` and `-v` before normal command dispatch.
6. Add source-checkout version tests.
7. Confirm existing help and unknown-command behavior remains compatible.

### Phase 3 — Enforce the packed distribution

1. Add the distribution test fixture helper.
2. Run `pnpm pack` into temporary storage.
3. Run `npm pack` into separate temporary storage.
4. Resolve the produced tarball paths deterministically.
5. Inspect complete packed inventories.
6. Assert required runtime files exist.
7. Assert forbidden content is absent.
8. Install a produced tarball into a clean consumer project.
9. Execute the installed local CLI.
10. Validate an isolated Forge fixture.
11. Run bounded installed smoke behavior.
12. Remove or hide source-checkout resolution paths during the installed probes.

### Phase 4 — Align documentation and findings

1. Add `docs/DISTRIBUTION.md`.
2. Update root README.
3. Update Validator README.
4. Update bootstrap and demo examples.
5. Record the architectural decision.
6. Update DF-C004 and related distribution evidence.
7. Preserve release status as pending.

### Phase 5 — Full verification

1. Run targeted version tests.
2. Run targeted selector tests.
3. Run distribution-contract tests.
4. Run workflow smoke tests.
5. Run the full package test suite.
6. Run canonical Forge verification.
7. Confirm the expanded suite includes all prior 438 passing tests.
8. Confirm package and test commands leave tracked files unchanged.
9. Confirm no tag, release, publication, or release-status mutation occurred.

## Planned file responsibilities

### Package and runtime

- `tools/forge-validator/package.json`
  - version, engines, files, bin and scripts.

- `tools/forge-validator/pnpm-lock update only when package-manager metadata requires it.

- `tools/forge-validator/src/version.mjs`
  - module-relative package-version resolution.

- `tools/forge-validator/src/artifact-types.mjs`
  - canonical selector and compatibility-alias normalization.

- `tools/forge-validator/src/cli.mjs`
  - version routing and canonical help.

- `tools/forge-validator/src/scaffold-artifact.mjs`
  - shared selector normalization.

- `tools/forge-validator/src/finalize-artifact.mjs`
  - shared selector normalization.

- `tools/forge-validator/src/workflow-smoke.mjs`
  - update only where canonical selectors or installed smoke require it.

### Tests

- `test/version.test.mjs`
  - source and installed version behavior.

- `test/distribution-contract.test.mjs`
  - pack, inventory, install, installed CLI and independence probes.

- `test/helpers/distribution-fixture.mjs`
  - temporary pack and consumer environments.

- existing CLI, scaffold, finalize and workflow tests
  - regression and compatibility coverage.

### Documentation

- `docs/DISTRIBUTION.md`
  - authoritative distribution contract.

- root and package READMEs
  - accurate entry points and links.

- bootstrap and demo documents
  - canonical selector examples.

- `docs/DECISIONS.md`
  - architectural record.

- `docs/DOGFOODING_BACKLOG.md`
  - implemented but unreleased evidence.

## Test strategy

The distribution suite will use real subprocesses and real package artifacts.

Mock-only coverage is insufficient for:

- package creation;
- package inventory;
- dependency installation;
- bin generation;
- installed runtime resolution.

Every subprocess must record:

- command;
- working directory;
- sanitized environment;
- exit code;
- stdout;
- stderr.

Temporary directories must be unique and removed after successful tests, while failure diagnostics must identify the relevant path.

Tests must not require network access. Installation will consume the locally generated tarball and the existing lockfile/cache-compatible runtime dependency setup.

## Risks and controls

### Package-manager output differences

`npm pack` and `pnpm pack` may format output differently.

Control: discover produced `.tgz` files from the requested temporary destination and assert exactly one expected archive instead of parsing human output alone.

### Source-checkout leakage

Installed tests could accidentally resolve `yaml` or Forge source from the repository.

Control:

- unset `NODE_PATH`;
- execute the consumer-local binary;
- avoid linked dependencies;
- use isolated temporary directories;
- test after excluding the source checkout from execution paths.

### Version drift

CLI version could diverge from package metadata.

Control: package metadata remains authoritative and version tests compare exact output against the parsed package version.

### Artifact compatibility regression

Canonicalizing selectors could break existing scripts.

Control: retain underscore aliases and test canonical and legacy forms against identical artifact metadata and filenames.

### Tarball inventory drift

New files could enter the package unnoticed.

Control: maintain explicit required and forbidden inventory assertions in the distribution-contract test.

### False release state

A candidate package version could be confused with an actual release.

Control: documentation and dogfooding records must distinguish `implemented`, `candidate version`, and `released`. TASK-0059 performs no release mutation.

## Acceptance mapping

- AC-01 through AC-09: distribution documentation, package metadata, pack, clean install and consumer operation.
- AC-10 through AC-12: canonical artifact selectors and compatibility aliases.
- AC-13 through AC-16: focused regression coverage and canonical verification.
- AC-17 and AC-18: dogfooding evidence and strict non-release guarantees.
- AC-19: bounded file scope and compatibility.
- AC-20: append-only lifecycle evidence.

## Planner outcome

**READY_FOR_APPROVAL**

The plan is sufficiently specific for Builder execution after Planner lifecycle approval.
