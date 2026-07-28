# GitHub Public Governance Runbook

## Purpose

This runbook governs the controlled transition of `ruldenhq/rulden` from a
private repository to a publicly accessible and verifiably governed
repository.

It does not itself authorize any GitHub mutation.

Repository visibility, security settings, Actions policy, branch governance,
and deployment-environment changes require a separate explicit operator
approval after the local preparation gate passes.

## Canonical values

Repository:

`ruldenhq/rulden`

Default branch:

`main`

Repository description:

`Contract-driven CLI and workflow for evidence-based AI-assisted software delivery.`

Homepage:

Keep unset unless ownership and public availability of a Rulden-controlled
destination have been independently verified.

Required observed checks:

- `Verify Rulden contracts`;
- `Gitleaks full history`.

Release environment:

`npm-release`

## Verified pre-mutation baseline

Evidence captured on 2026-07-28:

- visibility: private;
- unauthenticated repository request: HTTP 404;
- authenticated permission: ADMIN;
- description: obsolete template description;
- homepage: unset;
- rulesets: HTTP 403 while private;
- branch protection: HTTP 403 while private;
- Actions policy: all actions allowed;
- SHA-pinning enforcement: disabled;
- environments: `github-pages` only;
- private vulnerability reporting: HTTP 404;
- source workflow action references: immutable commit SHAs;
- npm publication: not authorized and not executed.

## Non-negotiable boundaries

Before explicit approval, do not:

- change repository visibility;
- change repository description or homepage;
- enable or disable repository security settings;
- create or modify branch protection or rulesets;
- change Actions policy;
- change SHA-pinning policy;
- create the remote `npm-release` environment;
- request additional token scopes;
- dispatch the npm publication workflow;
- publish an npm package;
- create tags, Releases, or release assets;
- force-push, rewrite history, or delete branches.

Approval must name the intended mutation categories. Approval for one category
must not be inferred as approval for another category.

## Local preparation gate

Before requesting remote approval:

1. Correct the dependency-ordered roadmap.
2. Preserve completed task history.
3. Add the `npm-release` environment reference to the publication workflow.
4. Add deterministic governance tests.
5. Run focused tests.
6. Run canonical verification.
7. Run contract validation.
8. Run `git diff --check`.
9. Confirm no credential material is present.
10. Record the exact local change inventory.

Local workflow preparation must not dispatch `npm-publish.yml`.

## Approved mutation order

After explicit approval, use the following fail-closed sequence.

### 1. Preflight

Confirm:

- local branch and HEAD;
- clean working tree;
- repository owner and name;
- authenticated ADMIN permission;
- current visibility;
- current description and homepage;
- current observed check names;
- current Actions policy;
- current environments;
- no concurrent settings mutation.

Do not request `admin:org` scope unless separately approved.

### 2. Repository metadata

Set the canonical description.

Set a homepage only when the destination is independently verified as
Rulden-controlled and publicly reachable.

Read both values back before continuing.

A metadata failure stops the sequence before visibility changes.

### 3. Public visibility

Change visibility from private to public.

Read visibility back through authenticated repository metadata.

Then make an unauthenticated repository API request.

Required result:

- visibility: public;
- unauthenticated HTTP status: 200.

Do not automatically switch the repository back to private after exposure.
A visibility rollback is a separate high-impact decision requiring explicit
operator approval.

### 4. Private vulnerability reporting

After public visibility has propagated:

- enable private vulnerability reporting;
- read the setting back through the supported GitHub endpoint;
- retry only for a bounded propagation window;
- update `SECURITY.md` only after successful read-back.

A persistent unsupported, forbidden, or not-found response is recorded as a
blocker. It must not be described as successful.

### 5. Main governance

Prefer a repository ruleset when available. Otherwise use supported branch
protection.

The final policy must:

- target `main`;
- require pull-request delivery;
- require `Verify Rulden contracts`;
- require `Gitleaks full history`;
- reject force pushes;
- reject deletion of protected `main`;
- avoid requiring check names GitHub has never observed.

Read the final policy back through the API.

### 6. Actions governance

Restrict repository Actions to the minimum practical reviewed surface.

Permit only the reviewed actions required by current workflows.

Enable repository SHA-pinning enforcement when supported.

Independently verify that every external `uses:` reference remains pinned to a
40-character immutable commit SHA.

When repository-level policy cannot express the intended restriction, capture
the exact platform or permission limitation instead of claiming enforcement.

### 7. Release environment

Create the `npm-release` environment and read it back.

Do not dispatch `npm-publish.yml`.

Unavailable environment protection features must be recorded as limitations,
not simulated or claimed.

## Read-back evidence

After every approved mutation, record only redacted evidence:

- authenticated repository metadata;
- unauthenticated HTTP status;
- vulnerability-reporting state;
- ruleset or branch-protection state;
- Actions policy;
- SHA-pinning policy;
- environment state.

Never record:

- access tokens;
- authorization headers;
- cookies;
- npm credentials;
- secret values;
- raw authentication configuration.

## Failure handling

Classify failures as:

- validation failure;
- authentication failure;
- permission failure;
- plan or feature limitation;
- propagation delay;
- concurrent mutation;
- read-back mismatch;
- unexpected remote state.

A failed read-back stops subsequent mutations.

No automatic destructive rollback is allowed.

## Completion gate

TASK-0085 may proceed to Tester only when:

- all locally prepared files pass focused and canonical verification;
- every approved remote mutation has a successful read-back;
- unresolved platform limitations are documented precisely;
- `SECURITY.md` reflects only a verified reporting route;
- release-readiness findings reflect the actual remote state;
- no npm publication, tag, Release, branch deletion, or history rewrite
  occurred.

## Applied TASK-0085 result

The approved runbook was executed successfully on 2026-07-28.

Read-back confirmed public visibility, private vulnerability reporting,
selected Actions with 10 immutable references, SHA-pinning enforcement,
the `npm-release` environment, and active ruleset `19858669`.

No publication workflow was dispatched.
