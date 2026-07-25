---
schema_version: 1
task_id: TASK-0073
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0073 establishes an auditable npm publisher-control baseline and defines
the safest feasible bootstrap path for the first publication of
`@ruldenhq/cli`.

This task is documentation and decision work only. It does not publish a
package, create a package placeholder, create or expose an npm token, configure
a trusted publisher, modify a GitHub environment, change repository visibility,
or modify the publish workflow.

The task must remain fail-closed if the official npm platform does not support
the intended zero-token first-publication sequence.

## Confirmed current state

Read-only evidence collected immediately before this plan confirmed:

- authenticated npm user: `puffynneroun`;
- npm email verification: enabled;
- npm account-level two-factor authentication mode: `auth-and-writes`;
- npm organization: `ruldenhq`;
- authenticated organization role: `owner`;
- visible organization team: `ruldenhq:developers`;
- authenticated user is a member of that team;
- accessible organization package inventory: empty;
- `@ruldenhq/cli` registry query currently returns `E404`;
- locally installed npm CLI version: `11.13.0`;
- package candidate version: `0.7.0-beta.1`;
- repository: `ruldenhq/rulden`;
- repository visibility: private;
- GitHub administrative access: confirmed;
- publish workflow:
  `.github/workflows/npm-publish.yml`;
- workflow job currently grants:
  `contents: read` and `id-token: write`;
- no dedicated npm publishing GitHub environment currently exists;
- no npm publication, dist-tag, trusted publisher, package owner, package
  collaborator, GitHub secret, GitHub environment, tag, Release, or visibility
  mutation occurred during preflight.

The npm `E404` result establishes only that the package is not currently
readable from the registry. It must not be described as a permanent reservation
or absolute proof that no inaccessible package state exists.

## Official platform constraints

Current official npm documentation establishes the following constraints.

### Trusted publisher administration

The `npm trust` command requires:

- npm CLI `11.15.0` or newer;
- write access to the target package;
- account-level two-factor authentication;
- supported authentication;
- an existing package in the npm registry.

The current account satisfies the organization-control and 2FA requirements,
but the local npm CLI is below the command minimum and
`@ruldenhq/cli` does not yet exist.

Therefore a trusted publisher cannot currently be created or inspected through
the documented `npm trust` flow.

Updating npm is not part of TASK-0073.

### First-publication bootstrap constraint

The intended sequence:

1. configure trusted publisher;
2. publish the first package version through OIDC;

cannot be used when npm requires the package to exist before trust
configuration.

This is a platform bootstrap constraint, not an authentication or organization
ownership failure.

TASK-0073 must not conceal this constraint by performing an undocumented
placeholder publication or by silently introducing a long-lived publishing
credential.

### Direct publishing

Official npm documentation permits direct publication of a scoped public
package with:

- account-level 2FA; or
- a granular access token configured to bypass 2FA.

Direct publication is irreversible for the exact package version. Even if a
version is later deprecated or unpublished within any allowed npm window, the
original publication must be treated as externally persistent release state.

Direct publication is not authorized by TASK-0073.

### Staged publishing

Official npm documentation provides a staged publishing flow:

1. submit a package using `npm stage publish`;
2. inspect the staged package;
3. approve or reject it;
4. require maintainer 2FA at approval;
5. only then expose the version in the live registry.

This is currently the strongest official bootstrap candidate because it adds a
human review gate before the first version becomes public.

However, TASK-0073 must still determine:

- what authentication is required for CI to submit the first staged package;
- whether a trusted publisher can be configured with stage-only permission only
  after package existence;
- whether the first staged package itself creates sufficient package identity
  for trust configuration before approval;
- whether provenance is generated for the final approved publication;
- whether a private repository can satisfy the intended provenance contract;
- whether staged submission of a new scoped package is supported for the exact
  organization and workflow configuration.

No assumption on these points may be presented as verified without current
official evidence or an isolated non-production experiment separately approved
by the operator.

## Recommended decision direction

The preferred security direction is:

1. keep TASK-0073 publication-free;
2. document the bootstrap limitation precisely;
3. prefer staged publishing over direct token-based publication if official
   evidence confirms it supports first-package creation and the required
   provenance path;
4. require a dedicated GitHub environment for future npm publication;
5. require manual approval before the irreversible package publication step;
6. configure the trusted publisher immediately after the package exists;
7. restrict future package publishing to OIDC;
8. disallow traditional tokens after OIDC is independently verified;
9. keep beta on the `beta` dist-tag;
10. never assign `latest` during beta publication.

If staged publishing cannot satisfy the first-publication and provenance
requirements, the fallback decision must be explicit. It may require a
single-use, minimal-scope bootstrap credential in a protected GitHub
environment, followed by immediate trusted-publisher configuration and
credential revocation.

That fallback is not approved by this plan and must receive separate operator
approval before token creation or publication.

Local manual `npm publish` is not an acceptable fallback.

## Intended future trusted-publisher identity

The target future configuration is:

- provider: GitHub Actions;
- GitHub owner: `ruldenhq`;
- repository: `rulden`;
- workflow file: `npm-publish.yml`;
- allowed operation: initially evaluate `npm stage publish`; otherwise
  `npm publish` only after explicit decision;
- GitHub environment: a dedicated environment, provisionally named
  `npm-publish`;
- GitHub runner: GitHub-hosted;
- workflow permission:
  `contents: read`;
- OIDC permission:
  `id-token: write`;
- package:
  `@ruldenhq/cli`;
- package visibility:
  public;
- beta dist-tag:
  `beta`;
- stable dist-tag:
  `latest` only for stable `0.7.0`.

The exact environment name and trusted-publisher operation must be finalized
before external configuration. They must match the workflow and npm
configuration exactly.

## Work phases

### Phase 1: Planner

- preserve the bounded TASK-0073 contract;
- create this plan;
- validate the artifact and repository contracts;
- stop for human approval before Builder work.

### Phase 2: Builder documentation

Create:

`docs/NPM_TRUSTED_PUBLISHING_BOOTSTRAP.md`

The document must contain:

- current redacted npm ownership evidence;
- current package-state evidence;
- official platform prerequisites;
- bootstrap constraint;
- direct publishing analysis;
- staged publishing analysis;
- provenance constraints;
- future trusted-publisher identity;
- approval gates;
- rollback and recovery boundaries;
- recommended path;
- unresolved blockers;
- exact no-publication statement.

The Builder must not include:

- authentication tokens;
- `.npmrc` contents;
- OTP values;
- recovery codes;
- raw session output containing secrets.

### Phase 3: Tester

The Tester independently verifies:

- package metadata remains unchanged;
- package remains unpublished;
- visible organization package inventory remains unchanged;
- no dist-tags exist for `@ruldenhq/cli`;
- no trusted publisher was configured;
- repository remains private;
- publish workflow remains byte-identical;
- no GitHub environment or secret was created;
- documentation claims match current official npm documentation;
- task diff contains only allowed files;
- canonical verification passes;
- no sensitive authentication material is present in the diff.

### Phase 4: Reviewer

The Reviewer must challenge:

- whether `E404` was overstated as package reservation;
- whether ownership proves publication readiness;
- whether staged publishing was assumed rather than verified;
- whether provenance claims account for private repository limitations;
- whether a proposed bootstrap credential has broader scope or lifetime than
  necessary;
- whether cleanup and revocation happen after, rather than before, independent
  OIDC verification;
- whether any irreversible publication was performed;
- whether the task improperly expanded into public launch or package runtime
  repair.

The Reviewer must reject on unsupported platform claims, ambiguous bootstrap
credentials, missing approval boundaries, or any external mutation.

## Approval checkpoints for future tasks

Separate explicit operator approval is required before each of the following:

1. updating the npm CLI used for administrative trust commands;
2. creating any npm granular access token;
3. creating or modifying a GitHub environment;
4. storing any npm credential in GitHub;
5. staging or directly publishing the first package;
6. approving a staged package;
7. configuring the trusted publisher;
8. changing package publishing-access restrictions;
9. revoking the bootstrap credential;
10. changing repository visibility;
11. creating a Git tag or GitHub prerelease.

Approval of this plan does not authorize any of those actions.

## Rollback and recovery boundaries

Reversible before publication:

- documentation changes;
- task artifacts;
- proposed workflow changes in a future unmerged branch;
- GitHub environment configuration;
- unconsumed GitHub secrets;
- an unapproved staged package, when npm supports rejection;
- trusted-publisher configuration;
- an unused bootstrap token.

Security cleanup:

- a bootstrap credential must be revoked after trusted publishing is configured
  and independently verified;
- revocation must not occur before a verified OIDC publication path exists;
- any credential exposure requires immediate revocation and incident review;
- credentials must never be copied into repository evidence.

Irreversible or externally persistent:

- publication of an npm package version;
- public exposure of package metadata and tarball contents;
- provenance attached to a published version;
- package namespace history created by the first live publication.

A failed or ambiguous publication must stop the workflow. It must not trigger an
automatic retry with different credentials, a local publish, another version,
or a placeholder release.

## Verification plan

Builder verification:

- inspect final documentation;
- verify exact allowed-file inventory;
- confirm package metadata did not change;
- confirm publish workflow did not change;
- run `git diff --check`;
- run `pnpm -C tools/forge-validator verify`.

Tester verification:

- repeat read-only npm account and organization checks with redacted output;
- query `@ruldenhq/cli`;
- list accessible `@ruldenhq` packages;
- verify repository visibility and environments;
- compare local and remote publish workflow blob IDs;
- scan the diff for credential-like material;
- inspect official npm documentation references;
- run canonical verification.

## Risks

### Platform behavior may change

npm publishing, staged publishing, token, trust, provenance, and 2FA policies are
externally managed and time-sensitive.

Mitigation:

- use current official npm documentation;
- record verification dates;
- repeat external preflight immediately before any publication task.

### Package name can change state

An unpublished scoped package name is not permanently reserved by this task.

Mitigation:

- recheck the registry immediately before first publication;
- fail closed on any unexpected package metadata or ownership.

### Bootstrap credential exposure

A token-based fallback introduces a long-lived credential and may weaken the
intended OIDC-only model.

Mitigation:

- prefer staged publishing;
- use minimum scope and lifetime if a fallback is separately approved;
- isolate it in a protected GitHub environment;
- revoke it after verified OIDC transition;
- never expose it in logs or task artifacts.

### False provenance assumptions

Trusted publishing provenance requires compatible provider, package, and
repository conditions. Current repository visibility is private.

Mitigation:

- treat public visibility and provenance as separate later gates;
- verify provenance only after public repository publication and an actual
  package release.

## Open questions

The Builder must resolve or explicitly preserve as blockers:

1. Can `npm stage publish` create the initial `@ruldenhq/cli` package before a
   trusted publisher exists?
2. What authentication mechanism is required for that first staged submission?
3. Can trust be configured after staging but before approval?
4. Does final approval of a staged GitHub Actions submission retain or generate
   provenance?
5. Can the future trusted publisher be restricted to stage-only operation?
6. Which npm publishing-access restriction should be enabled after OIDC
   verification?
7. Does the npm organization plan expose any limitation relevant to staged
   publishing or trusted publishers?
8. Should the dedicated GitHub environment be named `npm-publish`, and what
   approval policy should it enforce?

## Allowed files

Builder work is limited to:

- `.forge/tasks/TASK-0073.yaml`;
- `docs/TASKS.md`;
- `docs/NPM_TRUSTED_PUBLISHING_BOOTSTRAP.md`;
- TASK-0073 lifecycle artifacts.

No source, package metadata, workflow, test, security policy, release, or
completed task file may change.

## Outcome

READY_FOR_APPROVAL

The task is sufficiently bounded for documentation-only Builder work.

Approval authorizes creation of
`docs/NPM_TRUSTED_PUBLISHING_BOOTSTRAP.md` and subsequent lifecycle artifacts.

Approval does not authorize npm publication, token creation, trusted-publisher
configuration, GitHub settings changes, repository visibility changes, tags,
Releases, commits, pushes, pull requests, or merges.
