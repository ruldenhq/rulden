---
schema_version: 1
task_id: TASK-0086
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0086 Planner Plan

## Summary

TASK-0086 prepares the existing Rulden repository for an executive-level
portfolio review.

The task does not attempt to disguise Rulden as a validated commercial product,
retrofit the next product into the current runtime, or add superficial features
before the review.

The intended result is a truthful and technically strong research-beta
presentation that makes three points clear:

1. Rulden contains a substantial working engineering system.
2. Its strict process-first workflow demonstrated useful safety and evidence
   mechanisms but produced excessive default user friction.
3. The next product direction is a separate experiment that may reuse selected
   engineering lessons, not the Rulden lifecycle or public API.

Planner approval authorizes local documentation, metadata, presentation, and
deterministic contract-test work listed in TASK-0086 only.

It does not authorize npm publication, tags, Releases, repository-setting
changes, history rewriting, public claims of adoption, or implementation of the
next product.

## Verified baseline

The plan is based on the following observed local state:

- canonical repository: `ruldenhq/rulden`;
- implementation branch:
  `task/TASK-0086-executive-review-hardening`;
- baseline main commit:
  `f141e8eb21da27a62e269dd288fa743e5f707e4f`;
- local main and origin/main were synchronized before task creation;
- pre-task working tree was clean;
- active task before TASK-0086: none;
- package candidate: `@ruldenhq/cli@0.7.0-beta.1`;
- npm package publication is not claimed;
- canonical verification baseline: 634 tests passed, 0 failed;
- contract validation passed;
- TASK-0001 through TASK-0085 remain completed and immutable.

## Governing constraints

- Preserve all completed task contracts and artifacts.
- Preserve Git history, tags, Releases and repository governance.
- Do not change CLI runtime behavior.
- Do not change task lifecycle behavior.
- Do not change package name, version, executable, author, license, Node range,
  repository URL, dependency set or publish configuration.
- The package homepage may be removed or replaced only with a verified public
  Rulden resource.
- Do not claim external users, commercial validation, production adoption or
  market leadership.
- Do not imply that the planned next product already exists.
- Do not present npm installation as currently available.
- Do not create the next-product repository in this task.
- Keep all implementation changes within the task `allowed_files`.
- Every public statement must describe the observed repository state.

## Phase 1 - Audit the public presentation

Inspect every allowed public-facing file for contradictions involving:

- public versus private repository status;
- published versus unpublished npm status;
- current versus planned capabilities;
- verified versus unverified homepage destinations;
- research-beta versus production-ready status;
- current Rulden versus the next-product experiment;
- historical Forge or release statements presented as current state.

Record the exact files and statements requiring correction before editing them.

Priority files:

- `README.md`;
- `tools/forge-validator/README.md`;
- `SECURITY.md`;
- `docs/RELEASE_READINESS_1_0.md`;
- `docs/NPM_TRUSTED_PUBLISHING_BOOTSTRAP.md`;
- `docs/PUBLIC_RELEASE_CHECKLIST.md`;
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`;
- `docs/DISTRIBUTION.md`;
- `docs/DEMO.md`;
- `docs/GITHUB_PAGES_DEMO.md`;
- `docs/pages-demo/index.html`;
- `tools/forge-validator/package.json`.

## Phase 2 - Rebuild the root README narrative

Rewrite the README around the following order:

1. Product identity.
2. Exact research-beta status.
3. Problem Rulden investigates.
4. What the implementation demonstrates.
5. Verified source-checkout Quick Start.
6. Compact architecture and safety model.
7. Current limitations.
8. Lessons from dogfooding.
9. Product evolution.
10. Detailed lifecycle and compatibility reference.
11. Documentation links.
12. Historical release context.

The first sections must state:

- repository is public;
- package is not published to npm;
- source checkout is the current supported execution path;
- no external adoption is claimed;
- Rulden is not a hosted SaaS;
- Rulden is not a coding agent;
- the strict workflow prioritizes traceability over low friction;
- next-product functionality is planned separately and is not implemented here.

Unavailable npm commands may remain only in clearly labelled future-publication
documentation, not as the current Quick Start.

## Phase 3 - Create the engineering case study

Create `docs/ENGINEERING_CASE_STUDY.md`.

It must explain:

- original problem and hypothesis;
- why repository state was selected over chat history;
- contract and artifact architecture;
- lifecycle validation;
- Git and GitHub identity checks;
- implementation and completion PR safety;
- retry ownership and ambiguous-state recovery;
- atomic transitions and rollback;
- bounded and sanitized diagnostics;
- supply-chain and repository-governance work;
- fixture and clean-room testing;
- self-dogfooding across the task history;
- confirmed technical strengths;
- unconfirmed commercial assumptions;
- excessive user-facing process overhead;
- why publication of the current API is intentionally paused;
- lessons applicable to the next product.

The document must neither dismiss Rulden as useless nor claim that technical
completeness proves product-market fit.

## Phase 4 - Document product evolution

Create `docs/PRODUCT_EVOLUTION.md`.

It must separate:

### Current Rulden

- repository-native task contracts;
- persistent lifecycle evidence;
- deterministic validation;
- fail-closed delivery operations;
- strict multi-stage workflow;
- research-beta status.

### Next-product experiment

- separate repository;
- independent product validation;
- low-friction verification model;
- initial research around proof-carrying pull requests;
- base-versus-head test evidence as a candidate technical wedge;
- no dependency on Rulden roles, artifacts, completion PR or `.forge`.

Clearly mark all next-product descriptions as planned research.

List reusable Rulden areas only as audit candidates:

- safe subprocess execution;
- bounded diagnostics;
- control-character sanitization;
- secret redaction;
- Git identity checks;
- atomic file operations;
- fixture-repository testing;
- release and workflow security patterns.

No automatic code reuse is approved by this task.

## Phase 5 - Prepare the executive demo

Create `docs/EXECUTIVE_DEMO.md`.

The guide must contain:

- a three-to-five-minute narrative;
- exact local preconditions;
- exact source-checkout commands;
- a compact architecture explanation;
- a reproducible fail-closed scenario;
- the expected successful and failing outputs;
- what technical capabilities the scenario demonstrates;
- likely executive questions;
- truthful concise answers;
- claims that must not be made.

The demonstration should show that Rulden rejects an inconsistent repository
state, not merely that it generates YAML and Markdown.

The demo must avoid modifying the live canonical repository destructively.
Use an isolated fixture or temporary copy where mutation is required.

## Phase 6 - Reframe the Pages walkthrough

Update `docs/pages-demo/index.html` and related demo documentation only as needed
to identify the visual flow as:

- a strict research workflow;
- maximum-traceability mode;
- a reference implementation;
- not the planned default UX for ordinary teams.

Preserve the existing visual quality and interaction unless a correction is
needed for factual consistency.

## Phase 7 - Reconcile package and authoritative documentation

Review and update the package README and allowed authoritative documents.

Required outcomes:

- package homepage refers only to a verified public destination;
- no documentation says the public repository is still private or pending
  transfer;
- no documentation says private vulnerability reporting or the release
  environment is unavailable when TASK-0085 verified otherwise;
- npm remains explicitly unpublished;
- trusted-publishing and release instructions remain future controlled
  operations;
- historical records remain distinguishable from current instructions.

## Phase 8 - Add deterministic regression protection

Create:

`tools/forge-validator/test/executive-review-contract.test.mjs`

The test must verify at minimum:

- root README contains the research-beta status;
- root README identifies the public repository;
- root README does not claim npm publication;
- source checkout appears before unavailable registry installation guidance;
- engineering case study exists and contains required sections;
- product evolution exists and distinguishes current from planned work;
- executive demo exists;
- Pages walkthrough includes strict research-workflow framing;
- package homepage is verified or absent;
- stale private-repository wording is rejected;
- next-product functionality is not presented as implemented;
- completed task history remains unchanged;
- the test performs no live network or remote mutation.

The test should validate stable semantic markers rather than fragile complete
document snapshots.

## Phase 9 - Focused verification

Run:

- the new executive-review contract test;
- documentation searches for stale status claims;
- package metadata checks;
- source-checkout CLI version and help;
- source-checkout status and smoke where applicable;
- `git diff --check`;
- repository contract validation.

Review the entire diff for:

- unsupported claims;
- accidental runtime changes;
- changes outside `allowed_files`;
- malformed Markdown or HTML;
- stale links;
- credentials or private information.

## Phase 10 - Full quality gate

Before Builder completion, require:

- focused tests pass;
- canonical verification passes with no regression below the 634-test baseline;
- contract validation passes;
- package dry-run succeeds;
- tarball contents are reviewed;
- local full-history secret scan passes;
- source-checkout demo commands pass;
- working-tree inventory matches the task contract;
- no remote publication or governance mutation occurred.

## Delivery plan

Use the existing Rulden lifecycle for this final Rulden task:

1. approve this Planner artifact;
2. implement documentation and deterministic-test changes;
3. create and finalize the build report;
4. run focused and canonical verification;
5. create and finalize the test report;
6. perform independent review;
7. create and finalize the review report;
8. transition TASK-0086 to `ready_for_pr`;
9. deliver one implementation PR;
10. complete the historical Rulden lifecycle through its completion record;
11. verify synchronized clean `main`.

This final self-dogfooding cycle is part of the Rulden case study. The next
product will use a lighter GitHub Flow rather than inheriting this lifecycle.

## Acceptance mapping

- AC-01 through AC-04:
  root README, exact public status and source-checkout Quick Start.
- AC-05 and AC-06:
  engineering case study and product-model conclusions.
- AC-07 through AC-09:
  product evolution and selective reuse policy.
- AC-10:
  executive demonstration guide.
- AC-11:
  Pages research-workflow framing.
- AC-12 and AC-13:
  package metadata and authoritative-document reconciliation.
- AC-14:
  deterministic executive-review contract test.
- AC-15:
  protected runtime, history and remote-state boundaries.
- AC-16:
  focused, canonical, package, security and lifecycle verification.

## Planner decision

TASK-0086 is implementable as a bounded documentation, presentation, metadata
and deterministic-test task.

It should not add runtime features or attempt to convert Rulden into the next
product.

Outcome: ready for Builder implementation.

Remote publication or repository-governance authorization: not granted.
