# npm trusted-publishing bootstrap for Rulden

## Current repository-state notice

The canonical repository is public and the `npm-release` environment exists.

npm authentication, trusted-publisher configuration, registry publication,
dist-tags, and provenance read-back remain unverified.

The dated 2026-07-25 baseline below is preserved as historical evidence. Its
private-repository and missing-environment observations do not describe the
current post-TASK-0085 GitHub state.

## Purpose

This document defines the security and release boundary for the first npm
publication of `@ruldenhq/cli` and the subsequent transition to npm trusted
publishing through GitHub Actions and OpenID Connect.

It records the verified publisher-control baseline, explains the first-package
bootstrap constraint, compares supported publication paths, and defines the
approval and recovery gates for later release tasks.

This document does not authorize publication.

## Historical verified baseline - 2026-07-25

Verification date:

`2026-07-25`

The following state was confirmed through authenticated read-only npm and
GitHub commands:

- npm registry: `https://registry.npmjs.org/`;
- authenticated npm user: `puffynneroun`;
- npm email state: verified;
- npm two-factor authentication mode: `auth-and-writes`;
- npm organization: `ruldenhq`;
- npm organization role: `owner`;
- visible npm team: `ruldenhq:developers`;
- authenticated user belongs to the developers team;
- visible `ruldenhq` package inventory is empty;
- `npm view @ruldenhq/cli` returns `E404`;
- local npm CLI version at verification time: `11.13.0`;
- GitHub organization: `ruldenhq`;
- GitHub repository: `ruldenhq/rulden`;
- repository visibility: private;
- authenticated GitHub permission: administrator;
- publish workflow:
  `.github/workflows/npm-publish.yml`;
- local and remote publish workflow blobs match;
- no dedicated npm publication environment currently exists;
- no package version, dist-tag, trusted publisher, package collaborator,
  publishing credential, GitHub secret, tag, Release, or visibility mutation
  occurred while collecting the evidence.

### Current state delta after TASK-0085

TASK-0085 subsequently established and verified:

- repository visibility: public;
- unauthenticated repository API access: HTTP 200;
- private vulnerability reporting: enabled;
- repository Actions policy: selected immutable references only;
- repository SHA-pinning enforcement: enabled;
- protected-main ruleset and strict required checks: active;
- dedicated release environment: `npm-release`.

No npm package publication, trusted-publisher configuration, Git tag, GitHub
Release, publishing credential, or provenance verification occurred.

The registry `E404` result means that the package is not currently readable.
It does not constitute a permanent name reservation and must be rechecked
immediately before the first publication.

## Canonical package and release identity

The intended package contract is:

- package: `@ruldenhq/cli`;
- executable: `rulden`;
- beta version: `0.7.0-beta.1`;
- beta dist-tag: `beta`;
- stable version: `0.7.0`;
- stable dist-tag: `latest`;
- Node.js support: `>=24 <25`;
- license: Apache-2.0;
- repository: `ruldenhq/rulden`;
- publish workflow: `npm-publish.yml`.

The beta version must never be assigned the `latest` dist-tag.

## Trusted-publishing target state

The required steady-state release mechanism is:

- provider: GitHub Actions;
- GitHub owner: `ruldenhq`;
- GitHub repository: `rulden`;
- workflow: `npm-publish.yml`;
- GitHub-hosted runner;
- repository permission: `contents: read`;
- OIDC permission: `id-token: write`;
- package access: public;
- npm provenance enabled;
- no long-lived npm publishing credential in normal release operation.

The dedicated GitHub environment for later npm publication already exists.
Its verified name is:

`npm-release`

The final environment name must be identical in:

- the GitHub Actions job;
- npm trusted-publisher configuration;
- release documentation;
- verification evidence.

## Trusted-publisher prerequisites

Trusted-publisher administration requires all of the following:

- an npm account with write access to the target package;
- account-level two-factor authentication;
- a supported npm CLI and authentication flow;
- an npm package that already exists in the registry;
- an exact provider identity matching the GitHub owner, repository, workflow,
  and optional environment.

At the time of verification:

- organization ownership is confirmed;
- account-level 2FA is confirmed;
- `@ruldenhq/cli` does not yet exist;
- local npm `11.13.0` is below the `npm trust` command minimum of `11.15.0`.

The npm CLI upgrade is not performed by TASK-0073.

## First-package bootstrap constraint

The desired sequence would be:

1. configure a trusted publisher;
2. publish the first version through OIDC.

That sequence is not available for a brand-new package because trusted
publisher configuration requires an existing package.

This creates a bootstrap boundary:

- the package must first be created through authenticated npm publication;
- only after package creation can trusted publishing be configured;
- all later publication should transition to OIDC.

This is a platform constraint, not a failure of npm ownership or account
configuration.

## Staged publishing limitation

Staged publishing is useful for reviewing a new version of an existing package
before it becomes publicly available.

It is not a bootstrap mechanism for creating a brand-new npm package.

Therefore `npm stage publish` cannot create the initial
`@ruldenhq/cli` package and does not eliminate the need for an authenticated
first publication.

After the package exists, staged publishing may still be evaluated as an
additional release gate. It must not be presented as the first-package
solution.

## Rejected bootstrap approaches

### Local manual publication

Running `npm publish` from the maintainer workstation is rejected.

Reasons:

- it bypasses repository-owned release automation;
- it weakens reproducibility;
- it makes provenance and commit identity harder to enforce;
- local state can diverge from reviewed GitHub state;
- release evidence becomes fragmented;
- accidental publication from the wrong checkout is harder to prevent.

### Placeholder package publication

Publishing an empty or artificial placeholder version only to reserve the name
or unlock trusted publishing is rejected.

Reasons:

- npm versions are immutable;
- placeholder metadata becomes permanent public release history;
- the package would not represent a reviewed Rulden release;
- it creates unnecessary cleanup and user-confusion risk.

### Long-lived general-purpose npm token

A long-lived token with broad organization or account permissions is rejected.

Reasons:

- excessive privilege;
- greater exposure window;
- unnecessary access to unrelated packages;
- conflict with the intended OIDC-only steady state.

## Recommended first-publication bootstrap

The recommended bootstrap is a single-use, minimum-scope npm granular access
token used only from the repository-owned GitHub Actions workflow.

This recommendation is conditional on a later explicit operator approval and a
fresh review of current npm token capabilities.

The current first-publication procedure should be:

1. reverify the current public-readiness, privacy, and repository-governance
   baseline;
2. confirm anonymous access and the exact canonical repository identity;
3. reverify the existing `npm-release` environment, its protection, and its
   binding to the repository-owned publication workflow;
4. confirm the required manual approval gate for the publication environment;
5. create a granular npm token limited as narrowly as npm permits to:
   - the `ruldenhq` organization;
   - package creation and publication;
   - the shortest practical expiration;
6. store the token only as an environment-scoped GitHub secret;
7. run the repository-owned publication workflow from the exact approved
   `main` commit;
8. publish only `@ruldenhq/cli@0.7.0-beta.1`;
9. use public package access;
10. use only the `beta` dist-tag;
11. verify package metadata, tarball contents, package owners, dist-tags,
    installation, and source-checkout independence;
12. configure the npm trusted publisher for the exact GitHub identity;
13. verify the trusted-publisher configuration through authenticated
    read-back;
14. remove the bootstrap secret from the `npm-release` environment;
15. revoke the granular npm token;
16. verify that the revoked credential no longer authenticates;
17. require all later publications to use OIDC.

Token removal and revocation must happen only after trusted-publisher
configuration has been independently verified.

If npm does not permit a sufficiently narrow token for first package creation,
the publication task must stop for a revised security decision.

## Future trusted-publisher identity

The intended configuration is:

| Field | Required value |
| --- | --- |
| Provider | GitHub Actions |
| GitHub owner | `ruldenhq` |
| Repository | `rulden` |
| Workflow | `npm-publish.yml` |
| Environment | `npm-release` |
| Package | `@ruldenhq/cli` |
| Publication operation | `npm publish` |
| Repository permission | `contents: read` |
| OIDC permission | `id-token: write` |
| Runner | GitHub-hosted |

The configured values must be read back and compared exactly. A typo in the
owner, repository, workflow, or environment must fail the release.

## Provenance boundary

The existing workflow requests npm provenance and has the required OIDC
permission.

Provenance must not be considered verified until an actual version is
published from:

- the public canonical GitHub repository;
- a GitHub-hosted runner;
- the exact repository-owned workflow;
- the expected commit and tag;
- npm trusted publishing or another supported provenance-producing identity.

The current public repository satisfies the visibility prerequisite.
Provenance remains unverified until an exact reviewed version is published
through the approved workflow and its registry provenance is read back.

## Approval gates

Separate explicit approval is required before each external mutation.

### Gate 1: repository visibility - satisfied

TASK-0085 made `ruldenhq/rulden` public and verified anonymous repository
access.

No further visibility mutation is authorized by this document. npm publication
remains a separate explicitly approved operation.

### Gate 2: GitHub environment

The `npm-release` environment already exists. Separate explicit approval is
required before modifying its protection, secrets, variables, or workflow
binding.

### Gate 3: bootstrap credential

Approval is required before creating any npm granular access token.

The token value, OTP, password, recovery code and `.npmrc` authentication data
must never be posted in chat or committed to the repository.

### Gate 4: first publication

Approval is required immediately before publishing
`@ruldenhq/cli@0.7.0-beta.1`.

The approval must identify:

- exact package version;
- exact commit;
- exact workflow;
- exact dist-tag;
- exact tarball inventory;
- expected repository visibility;
- rollback limitations.

### Gate 5: trusted publisher

Approval is required before configuring npm trusted publishing.

Configuration must use the exact reviewed identity.

### Gate 6: credential removal and revocation

Approval is required before deleting the GitHub environment secret and revoking
the bootstrap token.

Cleanup must follow successful trusted-publisher read-back verification.

## Pre-publication guards

The release workflow must fail before publication unless all of these checks
pass:

- repository is `ruldenhq/rulden`;
- repository is public;
- branch is `main`;
- HEAD is the exact approved commit;
- local package name is `@ruldenhq/cli`;
- package version is `0.7.0-beta.1`;
- executable is `rulden`;
- package access is public;
- requested dist-tag is exactly `beta`;
- tarball filename is expected;
- tarball inventory contains only approved files;
- canonical verification passes;
- Git working tree is clean;
- no existing registry version conflicts;
- no unexpected `latest` dist-tag exists;
- Git tag and GitHub prerelease contract is satisfied when required by the
  release task.

## Post-publication verification

Immediately after publication, verify:

- `npm view @ruldenhq/cli@0.7.0-beta.1`;
- exact package version;
- exact `beta` dist-tag;
- absence of accidental `latest`;
- public package access;
- package owners and maintainers;
- repository and homepage metadata;
- unpacked tarball inventory;
- package integrity metadata;
- provenance statement;
- clean isolated global installation;
- `rulden --version`;
- execution from a separate consumer directory;
- source-checkout independence.

The first publication is not complete until these checks pass.

## Failure handling

### Before publication

Before an npm version becomes public, the operation may be stopped safely.

Possible recovery actions include:

- remove an unconsumed GitHub secret;
- revoke an unused token;
- correct an unmerged workflow change;
- delete an unused GitHub environment;
- repeat read-only preflight.

### After publication

Publishing an npm version creates persistent external state.

Do not respond to a failed verification by:

- publishing another version automatically;
- changing the dist-tag automatically;
- running a local manual publish;
- retrying with broader credentials;
- replacing the package with a placeholder;
- deleting or unpublishing without a separate incident procedure.

Stop, preserve evidence and classify the failure.

## Credential handling policy

Never store or commit:

- npm passwords;
- OTP values;
- recovery codes;
- npm session tokens;
- granular token values;
- `.npmrc` authentication entries;
- GitHub secret values.

Task evidence may contain only redacted facts such as:

- authenticated username;
- organization role;
- token type;
- token scope description;
- expiration date;
- secret name;
- creation and revocation result;
- command return code.

## Current decision

TASK-0073 concludes:

1. npm account control is restored and verified.
2. `puffynneroun` controls the `ruldenhq` npm organization as owner.
3. Account-level 2FA is enabled.
4. `@ruldenhq/cli` is not currently readable from the npm registry.
5. Trusted publishing cannot be configured before the package exists.
6. Staged publishing cannot create the initial package.
7. The first publication requires authenticated npm publication.
8. Local manual publication is rejected.
9. Placeholder publication is rejected.
10. The recommended future bootstrap is a single-use, narrowly scoped granular
    token used only by the protected repository-owned workflow.
11. The token must be removed and revoked after trusted publishing is
    configured and independently verified.
12. TASK-0073 performs no package publication and no external settings
    mutation.

## Remaining blockers

Before beta publication:

- reverify the current public repository governance baseline;
- reverify the exact `npm-release` environment and workflow binding;
- resolve any remaining installed-package runtime findings;
- approve the bootstrap credential procedure;
- independently recheck npm package and version availability;
- publish and verify the exact reviewed beta;
- configure and independently verify trusted publishing;
- remove and revoke the bootstrap credential;
- perform clean external consumer validation and dogfooding.

Repository visibility, GitHub hardening, private vulnerability reporting, and
creation of the `npm-release` environment are already completed prerequisites.
They must be rechecked before publication, not recreated.
