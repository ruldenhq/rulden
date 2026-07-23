---
schema_version: 1
task_id: TASK-0068
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0068 Implementation Plan

## Summary

Migrate the unpublished internal package `@local/forge-validator@0.6.1` and its
`forge` binary to the approved public beta contract
`@rulden/cli@0.7.0-beta.1` with binary `rulden`.

The implementation prepares a publishable npm candidate and trusted-publishing
workflow, but does not publish the package or mutate npm, GitHub identity,
repository visibility, tags, or releases.

## Current baseline

- Package location remains `tools/forge-validator`.
- Current package identity is `@local/forge-validator@0.6.1`.
- Current exported binary is `forge`.
- Current production dependency is exactly `yaml@2.9.0`.
- Current package is private and produces an npm-compatible tarball.
- Existing distribution tests prove source-checkout-independent installation.
- TASK-0067 established Apache-2.0 licensing.
- TASK-0066 established the public Rulden package and binary contract.

## Planned files

### Package contract

- `tools/forge-validator/package.json`
- `tools/forge-validator/pnpm-lock.yaml`
- `tools/forge-validator/LICENSE`

### CLI and package implementation

- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/src/version.mjs`
- `tools/forge-validator/README.md`

### Tests and fixtures

- `tools/forge-validator/test/version.test.mjs`
- `tools/forge-validator/test/cli.test.mjs`
- `tools/forge-validator/test/distribution-contract.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`

### Publishing workflow

- `.github/workflows/npm-publish.yml`

### Current documentation

- `README.md`
- `docs/DECISIONS.md`
- `docs/DISTRIBUTION.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/OPERATOR_SCRIPTS.md`

### Lifecycle evidence

- `.forge/tasks/TASK-0068.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0068/plan-001.md`
- later Builder, Tester, and Reviewer artifacts

Files will only be changed when required by implementation evidence. Historical
release notes and completed task evidence will remain untouched.

## Implementation approach

### 1. Public package metadata

Update `tools/forge-validator/package.json` to the approved contract:

- name: `@rulden/cli`;
- version: `0.7.0-beta.1`;
- private: `false`;
- type: `module`;
- approved public description;
- license: `Apache-2.0`;
- approved repository, homepage, bugs, and keywords;
- engines: `>=24 <25`;
- publish access: public;
- binary: only `rulden`;
- files: runtime source, package README, and package LICENSE.

Do not add `forge`, `main`, `exports`, or `funding`.

### 2. Package-local license

Copy the exact reviewed Apache-2.0 root license into
`tools/forge-validator/LICENSE` so npm packaging includes the license from the
package root.

Do not create `NOTICE` because TASK-0067 found no concrete notice requirement.
The package `files` contract must therefore not require a nonexistent NOTICE.

### 3. CLI identity migration

Update public CLI help, labels, examples, and executable-facing text to Rulden.

The public executable contract becomes:

    rulden --version
    rulden help
    rulden validate
    rulden status
    rulden next

Internal repository paths and historical Forge lifecycle terminology may remain
where changing them would rewrite implementation structure or historical
evidence. Public package onboarding must not advertise a `forge` binary.

### 4. Version and metadata tests

Update version tests to assert the complete `0.7.0-beta.1` public metadata
contract and exact `rulden` binary map.

Continue proving that `--version` and `-v` print only the authoritative package
version.

### 5. Distribution fixtures and consumer tests

Update pack and consumer fixtures for:

- tarball filename `rulden-cli-0.7.0-beta.1.tgz`;
- package name `@rulden/cli`;
- binary `rulden`;
- package-local LICENSE inclusion;
- absence of `forge` from installed package binaries;
- npm and pnpm inventory equality;
- no bundled dependencies;
- no tests, repository history, workflows, lockfiles, credentials, or unrelated
  files in the tarball;
- installed execution without `NODE_PATH`, source imports, package linking, or
  private repository access.

Run applicable installed routes for help, version, validation, status, next,
prompt, lifecycle workflow, PR, and release behavior.

### 6. Trusted-publishing workflow

Add `.github/workflows/npm-publish.yml` as a controlled release workflow.

The workflow must:

- use an explicit human-triggered or tightly constrained release trigger;
- use least-privilege default permissions;
- grant `id-token: write` only to the publishing job;
- avoid `NPM_TOKEN` and long-lived publication secrets;
- install with the frozen lockfile;
- run canonical verification before publication;
- assert package name and exact version `0.7.0-beta.1`;
- assert the source ref and version are mutually consistent;
- pack and inspect the candidate before publication;
- publish with provenance, public access, and `beta` dist-tag;
- never publish as `latest`.

The workflow file is implementation preparation only. TASK-0068 will not run it
and will not register an npm trusted publisher.

### 7. Documentation migration

Update current public-facing documentation to explain:

- Project Forge was the internal codename for Rulden;
- the beta package is `@rulden/cli@0.7.0-beta.1`;
- the binary is `rulden`;
- installation is exact and project-local through npm or pnpm;
- the beta dist-tag is required;
- publication uses OIDC trusted publishing and provenance;
- no long-lived npm token is approved;
- TASK-0068 prepares but does not publish;
- external trusted-publisher registration remains a human-controlled mutation;
- failed publication recovery must not overwrite or republish an inconsistent
  version.

Historical v0.6.0 and v0.6.1 evidence remains unchanged.

## Testing approach

Builder and Tester must collect evidence for:

1. `node tools/forge-validator/src/cli.mjs validate`;
2. `pnpm -C tools/forge-validator verify`;
3. package metadata assertions;
4. `rulden --version` and help behavior;
5. `npm pack --dry-run --json`;
6. actual npm pack inventory;
7. actual pnpm pack inventory;
8. npm and pnpm inventory equality;
9. package-local Apache-2.0 license equality;
10. absence of excluded or sensitive files;
11. clean npm consumer installation;
12. clean pnpm consumer installation;
13. installed binary and route verification;
14. no `forge` binary in installed metadata or executable directory;
15. no source-checkout module resolution;
16. trusted-publishing workflow static security review;
17. exact changed-file boundary;
18. clean final working tree.

TASK-0069, not TASK-0068, owns real macOS and Windows compatibility evidence.

## Security and release review

Reviewer must reject the implementation if:

- a long-lived npm token is introduced;
- publishing can occur from an arbitrary branch or inconsistent version;
- provenance or the beta dist-tag is omitted;
- `forge` remains a public binary;
- source-checkout imports remain possible;
- excluded or sensitive files enter the tarball;
- npm publication or external namespace mutation occurs during this task.

## Out-of-scope boundaries

This plan does not authorize:

- npm publication;
- npm organization or trusted-publisher mutation;
- tags or GitHub Releases;
- repository, owner, directory, or visibility renames;
- public `forge` compatibility aliases;
- Node support outside `>=24 <25`;
- global-installation requirements;
- a JavaScript library API;
- ForgePilot migration;
- TASK-0069 or TASK-0070 work;
- modification of historical v0.6.x evidence.

## Expected outcome

The branch contains a fully tested, publication-ready but unpublished
`@rulden/cli@0.7.0-beta.1` candidate, a secure trusted-publishing workflow, and
aligned current documentation.

The package is ready for independent Tester and Reviewer evaluation, followed by
the normal implementation and completion PR lifecycle.

## Outcome

READY_FOR_APPROVAL
