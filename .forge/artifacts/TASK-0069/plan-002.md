---
schema_version: 1
task_id: TASK-0069
artifact_type: plan
attempt: 2
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0069 Recovery Implementation Plan

## Summary

Correct the current local public identity from the unavailable GitHub/npm tuple
`rulden/rulden` and `@rulden/cli` to the operator-reserved tuple
`ruldenhq/rulden` and `@ruldenhq/cli`.

This is a local, reviewable identity migration only. The product remains
Rulden, the executable remains `rulden`, and the candidate remains
`0.7.0-beta.1`. TASK-0069 does not transfer or expose a repository, configure
trusted publishing, dispatch a workflow, or publish a package.

## Historical recovery inputs

The recovery decision uses these immutable historical artifacts as narrative
inputs:

- `.forge/artifacts/TASK-0069/plan-001.md` documents the original
  `rulden/rulden` and `@rulden/cli` release plan.
- `.forge/artifacts/TASK-0069/build-report-001.md` truthfully records why that
  plan failed closed: the selected GitHub organization and npm scope/package
  were unavailable or unproven, the configured repository was private and had
  a different identity, and no publication occurred.

They remain unchanged. Artifact front matter cannot list them as
`input_artifacts` because the Forge plan schema requires an empty input list;
this section records their required historical role without altering schema.

The recovery operator now confirms:

- GitHub organization `ruldenhq` exists with active admin membership;
- npm organization/scope `ruldenhq` / `@ruldenhq` exists;
- npm owner is `puffynneroun`;
- npm CLI authentication and `auth-and-writes` two-factor authentication are
  active.

These operator facts authorize local identity correction only. They are not
evidence of repository transfer, public visibility, trusted-publisher
configuration, or package publication.

## Planned files

### Package and workflow contract

- `tools/forge-validator/package.json`
- `.github/workflows/npm-publish.yml`

### Tests

- `tools/forge-validator/test/version.test.mjs`
- `tools/forge-validator/test/distribution-contract.test.mjs`

### Current documentation

- `README.md`
- `tools/forge-validator/README.md`
- `docs/DECISIONS.md`
- `docs/DISTRIBUTION.md`
- `docs/DOGFOODING_BACKLOG.md`
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`

### Lifecycle state and evidence

- `.forge/tasks/TASK-0069.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0069/plan-002.md`
- `.forge/artifacts/TASK-0069/build-report-002.md`
- `.forge/artifacts/TASK-0069/test-report-001.md`
- `.forge/artifacts/TASK-0069/review-report-001.md`

The later Builder creates `build-report-002.md` because
`build-report-001.md` remains the immutable blocked attempt. Tester and Reviewer
must reference the successful recovery plan/build artifacts, not reinterpret
the blocked attempt as successful.

## Implementation approach

### 1. Correct package metadata

Update `tools/forge-validator/package.json`:

- `name`: `@ruldenhq/cli`;
- repository URL: `git+https://github.com/ruldenhq/rulden.git`;
- bugs URL: `https://github.com/ruldenhq/rulden/issues`.

Do not change:

- product or public executable name;
- version `0.7.0-beta.1`;
- `private: false`;
- module type;
- Node.js `>=24 <25`;
- `files` inventory;
- scripts;
- `yaml@2.9.0`;
- `bin.rulden`;
- Apache-2.0 license;
- author, description, homepage, keywords, or public `publishConfig`.

The lockfile remains protected because neither dependencies nor dependency
resolution changes and it contains no old identity reference.

### 2. Correct the inert publishing workflow

Update `.github/workflows/npm-publish.yml` so its static contract consistently
uses:

- package `@ruldenhq/cli`;
- repository `ruldenhq/rulden`;
- expected tarball `ruldenhq-cli-0.7.0-beta.1.tgz`.

Update the job display name, repository guard, source-identity assertion,
package assertion, and packed-name assertion. Preserve:

- `workflow_dispatch` as the only trigger;
- repository-public and `main` branch guards;
- least-privilege permissions;
- GitHub-hosted runner;
- `id-token: write` only on the publishing job;
- pinned actions and tool versions;
- frozen installation and canonical verification;
- exact version and binary checks;
- tarball inventory checks;
- `--provenance`, public access, and `beta` dist-tag;
- absence of long-lived publication tokens.

The workflow must not be dispatched or otherwise executed in TASK-0069.

### 3. Update contract tests

Update version and distribution tests to assert:

- package `@ruldenhq/cli`;
- tarball filename `ruldenhq-cli-0.7.0-beta.1.tgz`;
- repository metadata `ruldenhq/rulden` where applicable;
- unchanged version, executable, package contents, dependency, license, and
  source-checkout-independent consumer behavior.

Do not add tests for external npm or GitHub state. This task proves only the
local corrected candidate.

### 4. Align current documentation

Update the listed current documentation so active package references,
installation examples, repository targets, workflow descriptions, and future
consumer instructions use `@ruldenhq/cli` and `ruldenhq/rulden`.

Record an explicit superseding recovery decision in `docs/DECISIONS.md` and
the identity contract:

- the Rulden product and `rulden` executable remain selected;
- the unavailable public namespaces are superseded by the reserved
  `ruldenhq` namespaces;
- TASK-0069 corrects local files only;
- repository transfer/public-readiness is deferred to a separate future task;
- trusted-publisher configuration and first npm publication are deferred to
  another separate future task.

Preserve clearly labeled point-in-time observations and historical task facts
where replacing text would falsify what TASK-0066, TASK-0068, or the blocked
TASK-0069 attempt actually observed. No current section may continue to present
the unavailable tuple as the active target.

Do not claim that the repository is public, that it has moved, that trusted
publishing is configured, or that `@ruldenhq/cli` has been published.

### 5. Preserve historical evidence and invariants

Before and after implementation, compare:

- `.forge/artifacts/TASK-0069/plan-001.md`;
- `.forge/artifacts/TASK-0069/build-report-001.md`;
- completed TASK-0001..TASK-0068 contracts and artifacts;
- root and package Apache-2.0 license files;
- protected runtime sources;
- package lockfile.

Reviewer must reject changes to those files or any mutation beyond the allowed
file list.

## Documentation approach

Documentation changes distinguish three states:

1. historical: TASK-0066/TASK-0068 selected and implemented the unavailable
   tuple, and the first TASK-0069 build correctly blocked;
2. current local candidate: repository references are `ruldenhq/rulden` and the
   unpublished package candidate is `@ruldenhq/cli@0.7.0-beta.1`;
3. future external state: repository transfer/public-readiness and npm trusted
   publishing/publication remain separate, explicitly unperformed tasks.

Installation commands remain conditional on a future verified publication.
Historical v0.6.x release evidence remains untouched.

## Testing approach

Builder and Tester run:

1. `pnpm -C tools/forge-validator verify`;
2. a direct package metadata assertion covering the corrected identities and
   unchanged invariant contract;
3. `npm pack --dry-run --json` using a writable temporary npm cache if needed;
4. inventory checks for exact filename, required files, excluded files, and no
   bundled dependencies;
5. source searches proving current allowed files use the corrected identities
   and any retained old strings are explicitly historical;
6. workflow static review for trigger, permissions, guards, exact package,
   provenance, public access, and `beta` tag;
7. `git diff --check`;
8. exact changed-file review against `allowed_files`;
9. protected and completed historical file integrity review;
10. `git status --short --branch`.

No test may contact npm or GitHub in a way that mutates external state. No
public installation or provenance claim is possible before the separately
deferred publication task.

## Out-of-scope boundaries

This plan does not authorize:

- GitHub repository transfer, rename, ownership, or visibility changes;
- any claim that `ruldenhq/rulden` is already the repository location;
- npm trusted-publisher configuration or mutation;
- npm publish, stage, unpublish, deprecate, or dist-tag commands;
- workflow dispatch or rerun;
- tokens, secrets, credentials, or authentication-file changes;
- commits, pushes, branches, PRs, merges, tags, or GitHub Releases;
- product, binary, version, license, Node.js, dependency, access, inventory, or
  runtime behavior changes;
- edits to historical TASK-0069 attempt-one artifacts;
- edits to completed TASK-0001..TASK-0068 contracts or artifacts;
- unrelated features, refactors, or formatting churn.

## Expected outcome

The repository contains a locally consistent, fully tested, but unpublished
`@ruldenhq/cli@0.7.0-beta.1` candidate whose package metadata, workflow guards,
tests, and current documentation point to `ruldenhq/rulden`.

TASK-0069 is ready for Builder, Tester, and Reviewer evaluation of the local
identity correction. Repository transfer/public-readiness and trusted
publishing/first npm publication remain explicitly separate future tasks.

No external state changes during TASK-0069.

## Outcome

READY_FOR_APPROVAL
