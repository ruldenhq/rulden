---
schema_version: 1
task_id: TASK-0081
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0081 implementation plan

## Objective

Create one authoritative and reproducible readiness baseline for Rulden before any additional product changes, public repository transition, npm publication, release rehearsal, or stable 1.0.0 release.

The task is an evidence and documentation task. It must not modify runtime behavior, tests, package metadata, GitHub Actions, registry state, repository settings, tags, releases, pull requests, or historical task artifacts.

## Confirmed starting baseline

The implementation begins from the following independently reproduced state:

- the live repository is on `main`;
- local `main` equals `origin/main`;
- the working tree contained only the TASK-0081 contract and task-board changes after task creation;
- HEAD is `e1487d870bb54efa49fb2db8955b66383f100a08`;
- TASK-0080 implementation commit `e1e47f2cebcac340020ec700794e0be13b3aa23c` exists;
- TASK-0080 implementation merge commit `0916535753560e4cded1502535d93d8ed168aa13` exists;
- TASK-0080 completion merge commit `e1487d870bb54efa49fb2db8955b66383f100a08` exists;
- PR #164 and PR #165 are merged and their contract and Gitleaks checks passed;
- Node.js is `v24.16.0`;
- canonical verification passes with 589 tests and zero failures;
- Rulden contract validation passes;
- TASK-0080 post-task validation passes;
- `npm pack --dry-run` produces a 28-file `@ruldenhq/cli@0.7.0-beta.1` tarball;
- Git tag `v0.7.0-beta.1` exists;
- a GitHub Release named `Rulden v0.7.0-beta.1` exists;
- the GitHub repository is currently private;
- the GitHub repository description still describes the historical project template;
- the GitHub repository homepage field is empty;
- `npm view @ruldenhq/cli` returns E404;
- `npm owner ls @ruldenhq/cli` returns E404;
- `rulden status --help`, `rulden next --help`, and `rulden pr status --help` return exit code 1;
- `rulden next` uses local lifecycle state while `rulden pr status` has separate GitHub-aware decision logic.

These facts are the starting evidence, not proof that every 1.0 release gate has passed.

## Evidence classification model

Every release-readiness entry will use one of the following evidence states:

- **Confirmed** - directly reproduced from local commands, repository files, GitHub read-only APIs, or npm read-only APIs.
- **Partially confirmed** - some required evidence exists, but at least one material part is missing.
- **Unconfirmed** - the project claims or implies the capability, but no adequate reproducible evidence is available.
- **Blocked** - verification cannot currently be completed because an external prerequisite, account permission, platform, consumer repository, or unpublished artifact is unavailable.
- **Not applicable** - the gate does not apply to the current release model and the reason is documented.

Every material finding will also receive P0, P1, or P2 severity where corrective work is required.

## Workstream 1: repository and release identity

Collect and record:

1. exact branch, HEAD, status, remotes, local-main and origin-main identity;
2. relevant TASK-0080 commits and merge topology;
3. repository owner, name, visibility, default branch, description, homepage, issues URL, and canonical URLs;
4. local and remote tags;
5. GitHub Releases and their target commits;
6. package name, binary name, version, repository URL, homepage, bugs URL, license, author metadata, engines, files inventory, and publish configuration;
7. remaining internal Forge naming and the current compatibility policy.

The readiness record must distinguish product identity from repository visibility and package publication.

## Workstream 2: npm and publication state

Record separately:

1. whether `@ruldenhq/cli` exists in the public npm registry;
2. whether package-owner information is visible;
3. whether the `@ruldenhq` scope exists and is controlled by the intended publisher;
4. whether trusted publishing is configured in npm;
5. whether GitHub OIDC workflow identity matches the npm trusted-publisher configuration;
6. whether provenance is requested;
7. whether the current workflow is beta-only;
8. how duplicate publication is prevented;
9. whether post-publish registry installation is performed;
10. whether stable and prerelease dist-tags are handled safely;
11. whether a release rollback and incident procedure exists.

An npm E404 must not be interpreted as proof of ownership or non-ownership beyond what the registry response establishes.

## Workstream 3: verification and distribution evidence

Record exact results for:

- Node version;
- pnpm version;
- npm version;
- GitHub CLI version;
- canonical test inventory;
- canonical test count;
- contract validation;
- TASK-0080 post-task check;
- `git diff --check`;
- package metadata inspection;
- `npm pack --dry-run`;
- actual tarball contents;
- local tarball clean-room installation evidence;
- package-global-prefix evidence;
- monorepo-independence evidence.

Separate local tarball evidence from evidence involving the publicly published registry artifact.

## Workstream 4: CLI public contract

Build a command matrix covering at least:

- top-level help and version;
- `status`;
- `next`;
- `validate`;
- `smoke`;
- `verify`;
- task commands;
- artifact commands;
- prompt commands;
- PR status;
- PR watch;
- implementation PR creation;
- completion PR creation;
- implementation merge;
- completion merge;
- release status.

For every public route record:

- documented syntax;
- parser syntax;
- `--help` behavior;
- aliases and optional separators;
- success exit code;
- usage-error exit code;
- stdout contract;
- stderr contract;
- machine-readable markers;
- examples in root README;
- examples in package README;
- test coverage.

The matrix must explicitly include the confirmed help failures and the stale `v0.4.0` example.

## Workstream 5: next and PR-status decision model

Document the current architecture and evaluate bounded alternatives:

1. keep `next` strictly local and explicitly label it local-only;
2. add optional remote enrichment;
3. add a separate strict remote-aware mode;
4. share state-to-recommendation logic while keeping state collection separate;
5. define GitHub-unavailable behavior;
6. define whether local guidance remains available after remote failure;
7. define exit codes and diagnostic output;
8. define regression tests for an open implementation PR, pending checks, merged implementation PR, completion PR, offline execution, and stale local state.

No implementation choice will be made silently inside this audit.

## Workstream 6: TASK-0080 follow-up analysis

Review the concrete retry composition paths in:

- `operator-retry.mjs`;
- `completion-pr.mjs`;
- `merge-pr.mjs`;
- injected command execution and discovery boundaries;
- related regression tests.

Record:

- the owner of each retry loop;
- maximum effective command attempts;
- whether nested retry multiplication is possible;
- whether create and merge mutations remain at-most-once;
- whether read-only retries can create excessive API calls;
- whether attempts metadata represents actual command attempts;
- whether deterministic failures bypass polling;
- whether diagnostics expose raw stdout, stderr, command arguments, URLs, tokens, control characters, or unbounded output;
- the minimum safe corrective task and regression surface.

No refactor will be proposed solely because a file is large.

## Workstream 7: namespace and compatibility policy

Determine and record:

- the current canonical repository namespace;
- the current runtime namespace;
- the role of `.forge`;
- whether `.rulden` discovery exists;
- whether dual discovery exists;
- precedence and conflict behavior;
- whether migration is required before 1.0;
- the compatibility window for historical Forge users;
- which names are public and which remain internal implementation details.

No namespace rename is performed in TASK-0081.

## Workstream 8: clean-room and platform matrix

Build a matrix for:

- Linux;
- WSL;
- macOS;
- Windows native;
- supported Node 24 versions;
- npm global installation;
- npx;
- local tarball installation;
- public registry installation;
- operation outside the Rulden source checkout;
- repositories with and without existing `.forge` state.

Each cell must identify exact evidence, missing evidence, and the task required to close the gap.

## Workstream 9: external consumer validation

Separate:

- Rulden self-dogfooding;
- historical ForgePilot or previous consumer evidence;
- current consumer evidence using the Rulden package identity;
- clean existing-repository adoption;
- clean new-repository adoption;
- public-registry installation;
- complete Planner-to-completion-PR lifecycle;
- recovery after interruption.

Define at least two independent consumer scenarios required before stable 1.0.

## Workstream 10: documentation, security, and open-source surface

Audit:

- root README;
- package README;
- Quick Start;
- installation instructions;
- first-task walkthrough;
- GitHub CLI setup;
- authentication;
- CI setup;
- role and lifecycle explanation;
- artifact finalization;
- PR workflow;
- interrupted-command recovery;
- terminal-closure recovery;
- troubleshooting;
- Windows, WSL, Linux, and macOS claims;
- LICENSE;
- SECURITY.md;
- private vulnerability reporting;
- SUPPORT.md;
- CONTRIBUTING.md;
- CODE_OF_CONDUCT.md;
- Gitleaks configuration;
- workflow permissions;
- action pinning;
- dependency-update policy;
- repository history risks;
- author emails;
- private URLs;
- binary files;
- personal information;
- stale contact information.

The document must not claim a verified private security channel unless that channel is tested.

## Workstream 11: authoritative readiness document

Create `docs/RELEASE_READINESS_1_0.md` containing:

1. executive verdict;
2. evidence timestamp and environment;
3. repository baseline;
4. GitHub state;
5. npm state;
6. package and distribution state;
7. canonical verification state;
8. CLI contract matrix;
9. namespace policy;
10. platform matrix;
11. consumer matrix;
12. security and open-source findings;
13. maintainability findings;
14. P0/P1/P2 register;
15. release-readiness matrix;
16. dependency-ordered roadmap;
17. public-beta entry criteria;
18. stable 1.0 entry criteria;
19. explicitly blocked and unconfirmed evidence;
20. reproduction commands.

Update `docs/PUBLIC_LAUNCH_READINESS.md` only enough to make clear that its historical assessment is superseded by the new authoritative readiness record. Historical evidence must not be rewritten.

## Planned change set

The implementation is restricted to:

- `.forge/tasks/TASK-0081.yaml`;
- `docs/TASKS.md`;
- `docs/RELEASE_READINESS_1_0.md`;
- `docs/PUBLIC_LAUNCH_READINESS.md`;
- `.forge/artifacts/TASK-0081/plan-001.md`;
- `.forge/artifacts/TASK-0081/build-report-001.md`;
- `.forge/artifacts/TASK-0081/test-report-001.md`;
- `.forge/artifacts/TASK-0081/review-report-001.md`.

No other repository file may change.

## Verification strategy

The Builder must:

1. verify the exact changed-file inventory;
2. run `git diff --check`;
3. run canonical `pnpm verify` under Node 24;
4. confirm the actual test count;
5. repeat relevant read-only GitHub and npm queries;
6. verify that the readiness record distinguishes confirmed, partial, unconfirmed, and blocked evidence;
7. verify that historical TASK-0001 through TASK-0080 artifacts are unchanged;
8. verify that no runtime, workflow, package, registry, release, or repository-setting mutation occurred.

The Tester must independently repeat the acceptance-criterion checks and produce a task-specific PASS or FAIL report.

The Reviewer must independently assess evidence quality, unsupported claims, severity classification, roadmap dependencies, protected-file integrity, and the absence of scaffold residue before returning ACCEPT or REJECT.

## Risks and controls

### Risk: treating absence of evidence as proof

Control: all unknown states are explicitly classified as unconfirmed or blocked.

### Risk: accidentally presenting a private GitHub Release as a public product release

Control: repository visibility, GitHub Release existence, and npm installability are recorded as separate facts.

### Risk: audit scope expanding into implementation

Control: runtime source, tests, workflows, package metadata, remote settings, tags, releases, and registry mutations are protected and out of scope.

### Risk: stale evidence changing during the audit

Control: every remote observation records its command, date, and result. Release-sensitive evidence is rechecked during testing.

### Risk: unsupported platform claims

Control: platform support is granted only for reproduced environments.

### Risk: historical evidence being rewritten

Control: completed TASK-0001 through TASK-0080 contracts and artifacts remain protected.

### Risk: roadmap tasks becoming oversized

Control: each follow-up task must have one primary outcome, bounded files, explicit dependencies, and a measurable release gate.

## Completion condition

The Planner stage is complete when this plan is finalized as task-specific evidence, canonical verification passes, and the human approval transition moves TASK-0081 from `proposed` to `approved`.

TASK-0081 itself is not complete until the Builder, Tester, and Reviewer stages produce the authoritative readiness record and all linked lifecycle artifacts.
