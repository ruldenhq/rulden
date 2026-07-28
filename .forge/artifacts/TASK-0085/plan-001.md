---
schema_version: 1
task_id: TASK-0085
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0085 Planner Plan

## Summary

TASK-0085 restores the missing public-repository-governance stage in the
dependency-ordered Rulden 1.0 roadmap.

The task separates three concerns that must not be combined:

1. repository governance and public visibility;
2. npm publisher control and trusted publishing;
3. execution of the first real npm beta publication.

Planner approval authorizes local implementation work only. It does not
authorize repository visibility changes, GitHub security-setting mutations,
npm account mutations, package publication, tags, or Releases.

## Verified baseline

The plan is based on the following observed state:

- canonical repository: `ruldenhq/rulden`;
- local and remote `main`:
  `4e24294e32325433eb177acd36f022e665ee3865`;
- repository visibility: `PRIVATE`;
- unauthenticated repository API probe: HTTP 404;
- authenticated viewer permission: `ADMIN`;
- repository description still describes the old AI project template;
- repository homepage is empty;
- repository ruleset API returns HTTP 403 while the repository is private;
- branch-protection API returns HTTP 403 while the repository is private;
- repository Actions policy allows all actions;
- repository-level SHA-pinning enforcement is disabled;
- only the `github-pages` deployment environment exists;
- private vulnerability reporting endpoint returns HTTP 404;
- organization Actions policy was not readable with the current token scope;
- current source workflows use immutable action commit SHAs;
- current passing check names include:
  `Verify Rulden contracts` and `Gitleaks full history`;
- package publication has not been authorized by this task.

## Governing constraints

- No remote mutation may occur before a separate explicit operator approval.
- The approval must specifically cover repository visibility and GitHub
  security-setting changes.
- No npm publication or npm account mutation is part of TASK-0085.
- No automatic rollback from public back to private is permitted.
- No force push, history rewrite, tag creation, Release creation, branch
  deletion, organization billing change, or token-scope expansion is allowed.
- Evidence must not contain access tokens, authorization headers, cookies,
  npm credentials, or secret values.
- Completed task contracts and artifacts remain immutable.
- Closed findings retain their historical completed-task references.

## Phase 1 - Correct the roadmap

Update the authoritative release-readiness roadmap so that unreleased work
uses non-colliding task identifiers:

- TASK-0085 - public repository governance;
- TASK-0086 - npm publisher control and trusted publishing;
- TASK-0087 - first real public beta publication;
- TASK-0088 - onboarding and support;
- TASK-0089 - clean-room platform matrix;
- TASK-0090 - two independent consumers;
- TASK-0091 - public beta stabilization;
- TASK-0092 - stable 1.0 rehearsal;
- TASK-0093 - release Rulden 1.0.0.

Update open finding ownership accordingly:

- P1-01, P1-07, P1-08, P1-13, P2-01, P2-02, P2-05 and P2-06:
  TASK-0085;
- P1-03 and P1-04:
  TASK-0086;
- P1-02:
  TASK-0086 and TASK-0087;
- P1-05, P2-03 and P2-04:
  TASK-0087;
- P2-11:
  before TASK-0087;
- P1-17 and P1-18:
  TASK-0088;
- P1-14:
  TASK-0087 and TASK-0089;
- P1-15:
  TASK-0089;
- P1-16:
  TASK-0090;
- P1-06:
  TASK-0092.

Do not rewrite completed TASK-0082, TASK-0083 or TASK-0084 history.
Their closed finding references remain historical evidence.

## Phase 2 - Prepare local governance changes

Create `docs/GITHUB_PUBLIC_GOVERNANCE_RUNBOOK.md` containing:

- exact preconditions;
- authenticated and unauthenticated baseline probes;
- required operator confirmation boundary;
- mutation order;
- expected HTTP and API results;
- retry handling for delayed GitHub capability propagation;
- read-back evidence after every mutation;
- failure classification;
- non-automatic rollback policy;
- post-transition verification;
- credential-redaction rules.

Define the canonical repository description as:

`Contract-driven CLI and workflow for evidence-based AI-assisted software delivery.`

The homepage may be configured only after ownership and public availability of
the destination are verified. Existing package metadata alone is not proof of
domain control.

## Phase 3 - Prepare repository-owned enforcement

Update `.github/workflows/npm-publish.yml` to reference a dedicated
`npm-release` environment.

The workflow change must:

- preserve `workflow_dispatch`;
- preserve `contents: read`;
- preserve `id-token: write`;
- preserve provenance publication;
- preserve the reviewed beta package version and tag behavior;
- not execute the workflow;
- not introduce repository or npm secrets.

Add
`tools/forge-validator/test/public-governance-contract.test.mjs`.

The deterministic test must verify:

- corrected roadmap numbering;
- corrected open-finding ownership;
- preserved completed-task history;
- existence and minimum contract of the governance runbook;
- the `npm-release` environment reference;
- immutable SHA pinning for every external workflow action;
- absence of unsupported publication claims;
- no live GitHub mutation.

## Phase 4 - Local quality gate before remote approval

Before asking for remote-mutation approval:

- all allowed local files are complete;
- focused governance tests pass;
- canonical verification passes;
- contract validation passes;
- `git diff --check` passes;
- working-tree inventory matches the task contract;
- the build report records the exact pre-mutation state;
- no credential material appears in tracked files or reports.

At that point stop and request explicit operator authorization.

The request must clearly identify the intended mutations:

1. repository description;
2. verified homepage, only when ownership is proven;
3. visibility from private to public;
4. private vulnerability reporting;
5. main ruleset or branch protection;
6. repository Actions restrictions;
7. repository SHA-pinning enforcement;
8. creation of the `npm-release` environment.

Approval for one category must not be inferred as approval for another
unlisted category.

## Phase 5 - Approved remote mutation sequence

Only after explicit approval, execute the following fail-closed sequence.

### 5.1 Preflight

- confirm local branch, HEAD and clean working tree;
- confirm repository owner and name;
- confirm authenticated viewer permission is ADMIN;
- re-read visibility and repository metadata;
- re-read workflow check names;
- confirm no concurrent visibility or settings mutation is in progress;
- verify the homepage destination or omit the homepage mutation.

### 5.2 Metadata

- update the repository description;
- update the homepage only when independently verified;
- read both fields back.

A metadata failure stops the sequence before visibility changes.

### 5.3 Public visibility

- change `ruldenhq/rulden` from private to public;
- read authenticated visibility back;
- perform an unauthenticated repository API request;
- require HTTP 200 and public visibility.

Do not automatically switch the repository back to private after exposure.

### 5.4 Security intake

- enable private vulnerability reporting;
- read the setting back through the supported endpoint;
- update SECURITY.md only after successful read-back.

A temporary GitHub propagation delay may be retried with bounded attempts.
A persistent unsupported or permission response is recorded as a blocker.

### 5.5 Main governance

Configure a ruleset when available, otherwise supported branch protection.

The resulting main policy must:

- require pull-request delivery;
- require the exact current contract and history-scan checks;
- reject force pushes;
- reject deletion of protected main;
- preserve administrator visibility into failures;
- avoid requiring check names that GitHub has never observed.

Read the final policy back through the API.

### 5.6 Actions policy

Restrict repository Actions to the minimum practical reviewed surface.

Prefer a policy that permits:

- GitHub-owned actions;
- explicitly reviewed third-party actions already present in the repository;
- immutable SHA references.

Enable repository SHA-pinning enforcement when supported.

If repository-level controls cannot express the intended restriction, record
the exact API limitation instead of claiming enforcement.

Do not request `admin:org` scope during this task unless separately approved.

### 5.7 Release environment

Create the `npm-release` environment and read it back.

Do not dispatch `npm-publish.yml`.

Environment protection rules that require unavailable organization or plan
features must be recorded as limitations rather than simulated.

## Phase 6 - Evidence and documentation

After approved remote work:

- capture redacted authenticated metadata;
- capture unauthenticated HTTP status;
- capture vulnerability-reporting read-back;
- capture ruleset or branch-protection read-back;
- capture repository Actions policy;
- capture SHA-pinning policy;
- capture environment read-back;
- reconcile README, SECURITY.md and governance strategy documents;
- update the release-readiness finding register with exact status;
- distinguish closed findings from documented platform limitations.

No raw token, authorization header, cookie, secret or credential may enter an
artifact.

## Verification strategy

Focused verification:

- public-governance contract test;
- workflow security and immutable-action tests;
- release-readiness numbering assertions;
- task contract validation;
- `git diff --check`.

Canonical verification:

- complete Rulden test inventory;
- complete contract validation;
- immutable working-tree comparison.

Remote verification, after approval only:

- authenticated repository metadata;
- unauthenticated repository HTTP 200;
- private vulnerability reporting read-back;
- ruleset or branch-protection read-back;
- Actions policy read-back;
- SHA-pinning read-back;
- `npm-release` environment read-back.

## Acceptance mapping

- AC-01 through AC-04:
  baseline, roadmap reconciliation and runbook;
- AC-05:
  explicit remote-mutation checkpoint;
- AC-06 through AC-10:
  metadata, public visibility and security intake;
- AC-11 through AC-14:
  main and Actions governance;
- AC-15:
  release environment and workflow reference;
- AC-16 and AC-17:
  mutation exclusions and redacted evidence;
- AC-18 and AC-19:
  truthful documentation and deterministic tests;
- AC-20:
  focused, canonical, remote and lifecycle gates.

## Planner decision

The task is implementable in two controlled segments:

1. local preparation and verification;
2. separately approved remote governance mutation and read-back.

Outcome: ready for Builder local preparation.

Remote mutation authorization: not granted by this plan.
