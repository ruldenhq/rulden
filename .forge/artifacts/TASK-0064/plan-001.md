---
schema_version: 1
task_id: TASK-0064
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0064 Planner Handoff

## Summary

TASK-0064 is a documentation-first, evidence-driven readiness audit for
turning Project Forge into a safe public open-source core with a normal public
npm distribution channel.

The task must determine whether the repository, history, dependencies,
licensing, package surfaces, automation, branding, and product boundaries are
ready for public launch.

The task does not authorize publication, rename, repository visibility
changes, release mutations, runtime implementation, or ForgePilot migration.

## Confirmed baseline

- Base main commit:
  `b5fa98bdc169a3079cffc4c1a725906e900b34bb`.
- TASK-0064 definition commit:
  `3a8a81282d31e273c7f592ecce6423d3ddf02c89`.
- Current branch:
  `task/TASK-0064-public-launch-readiness-audit`.
- Task status: `proposed`.
- Existing v0.6.0 and v0.6.1 releases are immutable historical evidence.
- All known release-blocking runtime and lifecycle defects through DF-C007
  were resolved before this audit.
- DF-C008 concerns public distribution architecture, not Forge CLI v0.6.1
  runtime correctness.
- ForgePilot TASK-0014 is blocked until an exact public npm package exists.

## Scope

The implementation phase is restricted to producing audit evidence and
strategy documentation.

The audit must cover:

1. synchronized repository and release baseline;
2. repository and Git-history security;
3. dependencies, third-party code, notices, and licensing;
4. package metadata and package-content readiness;
5. GitHub Actions and npm publication architecture;
6. public naming and brand collision risk;
7. open-source core and hosted-product boundaries;
8. DF-C008 evidence and remediation;
9. launch blockers, accepted risks, and follow-up roadmap;
10. canonical verification after documentation changes.

## Phase 1 - Evidence inventory

Record one exact audit baseline:

- branch and HEAD;
- local main, origin/main, and remote main;
- clean or dirty state;
- active task state;
- open pull requests;
- latest main CI;
- repository visibility;
- package name and version;
- CLI binary name;
- Node.js requirement;
- v0.6.0 and v0.6.1 local tags;
- remote tags;
- GitHub Release metadata;
- release asset names, sizes, digests, and targets.

Historical context must not be presented as current evidence without
reverification.

## Phase 2 - Security and history audit

Inspect the current tree and complete Git history for:

- access tokens;
- credentials;
- private keys;
- passwords;
- connection strings;
- client secrets;
- confidential URLs;
- personal data;
- customer or third-party confidential data;
- proprietary source;
- generated secret files;
- environment files;
- large or unexpected binary artifacts.

Secret scanners and manual pattern inspection must be configured so that
reports record file, commit, classification, and remediation status without
copying secret values into logs or tracked documents.

Every result must be classified as:

- confirmed blocker;
- false positive;
- historical but already invalidated;
- accepted non-secret data;
- requires manual review.

Git history must be preserved unless a confirmed public-exposure blocker makes
a separately approved, narrowly scoped rewrite unavoidable.

## Phase 3 - Dependency and license audit

Inspect:

- root and packaged dependencies;
- direct and transitive license metadata;
- copied source;
- third-party source;
- generated source;
- vendored files;
- notices and attribution requirements;
- package README and metadata;
- repository documentation with external material.

Assess Apache License 2.0 as the provisional license for the open-source core.

The audit must not assert final legal certainty. It must document:

- detected licenses;
- compatibility concerns;
- missing notices;
- evidence gaps;
- recommended license;
- conditions that must be resolved before adding LICENSE.

## Phase 4 - Package and distribution audit

Inspect the existing package contract:

- package name;
- version;
- `bin` mapping;
- runtime inventory;
- package exclusions;
- Node.js engine;
- npm and pnpm archive behavior;
- clean-consumer behavior;
- release checksum evidence;
- installation documentation;
- source-checkout assumptions;
- global/local binary ambiguity.

Document DF-C008 using exact consumer evidence:

- authenticated GitHub-specific asset retrieval works;
- ordinary private Release URL installation fails;
- package-manager installation returns HTTP 404;
- consumer-specific PAT distribution is rejected;
- normal cross-repository `GITHUB_TOKEN` access is insufficient;
- private GitHub Release URLs cannot be the public installation channel.

The target architecture must require:

- public npm registry installation;
- exact package versions;
- no PAT;
- no private repository access;
- no source checkout;
- no package linking;
- no `NODE_PATH`;
- no required global CLI;
- provenance and integrity evidence.

GitHub Release tarballs may remain secondary immutable verification artifacts.

## Phase 5 - GitHub Actions and npm publication audit

Inspect current workflows and document the future publication design:

- workflow permissions;
- token permissions;
- environment protection;
- trusted publishing through OIDC;
- npm provenance;
- package access level;
- prerelease tags;
- version collision handling;
- failed-publication recovery;
- idempotency;
- release and package verification;
- separation of implementation, publication, and completion boundaries.

No workflow file, secret, environment, npm setting, or registry resource may
be changed during TASK-0064.

## Phase 6 - Naming audit

Use current external evidence to evaluate:

- Project Forge;
- Forge;
- ForgePilot;
- `@local/forge-validator`;
- the `forge` CLI binary.

Check:

- GitHub repositories;
- npm packages and scopes;
- CLI collisions;
- developer tools;
- AI products;
- SaaS products;
- search visibility;
- relevant domains;
- social handles;
- basic trademark databases;
- pronunciation;
- spelling;
- SEO;
- suitability for an open-source core and hosted control plane.

The audit must distinguish:

- confirmed collision;
- strong conflict risk;
- weak conflict risk;
- available candidate;
- unavailable or unverified surface.

Trademark research is a preliminary product-risk audit, not legal advice.

The task must recommend a naming direction but must not perform a rename.

## Phase 7 - Product boundary

Create `docs/PUBLIC_PRODUCT_STRATEGY.md`.

The public open-source core should be evaluated around:

- CLI;
- validator;
- task and artifact contracts;
- workflows;
- role contracts;
- templates;
- local operators;
- CI integrations;
- examples;
- documentation;
- self-hosted use.

The potential hosted or commercial control plane should be evaluated around:

- repository synchronization;
- GitHub App integration;
- centralized projects;
- policy enforcement;
- approvals;
- teams;
- audit trail;
- hosted runs;
- notifications;
- cost and token analytics;
- RBAC;
- SSO;
- billing;
- enterprise support.

The document must identify which boundaries are settled, provisional, or
deferred.

## Phase 8 - Readiness assessment

Create `docs/PUBLIC_LAUNCH_READINESS.md`.

For every finding, record:

- identifier;
- category;
- evidence;
- severity;
- blocker status;
- affected launch gate;
- remediation;
- owning follow-up task;
- residual risk.

Separate:

- launch blockers;
- non-blocking risks;
- accepted risks;
- external dependencies;
- unresolved decisions;
- evidence gaps.

The document must define explicit gates for:

1. security and history;
2. licensing;
3. naming;
4. npm distribution;
5. consumer bootstrap;
6. cross-platform verification;
7. repository documentation;
8. external consumer proof;
9. public visibility;
10. beta release.

## Phase 9 - Backlog and decisions

Update `docs/DOGFOODING_BACKLOG.md` with DF-C008.

The finding must include:

- exact classification;
- reproduction evidence;
- ForgePilot impact;
- rejected PAT workaround;
- required npm remediation;
- current status;
- target follow-up work.

Update `docs/DECISIONS.md` only for conclusions supported by completed audit
evidence.

Do not record candidate names, license selection, or launch readiness as final
decisions before their evidence is complete.

## Allowed files

- `.forge/artifacts/TASK-0064/plan-001.md`
- `.forge/artifacts/TASK-0064/build-report-001.md`
- `.forge/artifacts/TASK-0064/test-report-001.md`
- `.forge/artifacts/TASK-0064/review-report-001.md`
- `.forge/tasks/TASK-0064.yaml`
- `docs/TASKS.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/DOGFOODING_BACKLOG.md`
- `docs/DECISIONS.md`

Planner writes only this plan artifact.

## Protected files and surfaces

Do not modify:

- `.github/workflows/`;
- package metadata or lockfiles;
- Forge runtime or tests;
- operator scripts;
- existing role and workflow contracts;
- README or AGENTS.md;
- completed task contracts or artifacts;
- v0.6.0 and v0.6.1 tags;
- GitHub Releases and release assets;
- repository visibility;
- npm resources;
- ForgePilot;
- hosted-product code.

## Acceptance criteria mapping

- AC-01: Phase 1.
- AC-02: Phase 2.
- AC-03: Phase 3.
- AC-04: Phase 6.
- AC-05: Phase 4 and Phase 9.
- AC-06: Phase 4.
- AC-07: Phase 7.
- AC-08: Phase 8.
- AC-09: protected-file and mutation controls.
- AC-10: immutable-release verification.
- AC-11: final canonical verification.
- AC-12: complete lifecycle artifacts and evidence links.

## Verification plan

At minimum, Builder and Tester must independently run:

    git status --short --branch
    git diff --check
    node tools/forge-validator/src/cli.mjs validate
    pnpm -C tools/forge-validator verify
    node tools/forge-validator/src/cli.mjs status
    node tools/forge-validator/src/cli.mjs next

They must also verify:

- changed-file inventory is restricted to TASK-0064;
- protected files are byte-identical to the definition commit;
- package metadata and runtime files are unchanged;
- v0.6.0 and v0.6.1 refs and assets are unchanged;
- no remote mutation occurred;
- no secret value appears in tracked audit evidence.

External naming, npm, GitHub Actions, licensing, and security assertions must
include dated source references or reproducible command evidence.

## Risks

- Secret scanners can expose secret values if output is handled carelessly.
- History scanning can produce large numbers of false positives.
- Naming and availability evidence can change after the audit.
- Basic trademark research cannot replace professional legal review.
- Package and GitHub platform behavior may change over time.
- The current task is broad and must remain documentation-only.
- Audit evidence can become inconsistent if conclusions are recorded before
  all evidence is collected.
- Public launch pressure could encourage bypassing unresolved gates.
- Immutable historical releases must not be modified to simplify migration.

## Open questions

The following remain intentionally unresolved until the audit is executed:

- final public product name;
- final repository name;
- final npm scope and package name;
- final CLI binary;
- final hosted-product name;
- final domain strategy;
- final open-source license;
- whether history remediation is required;
- exact public beta version;
- exact npm publication workflow;
- exact date for public repository visibility.

These questions do not block approval of the audit plan. They are outputs of
the audit, not missing Planner inputs.

## Completion boundary

Planner completion means that a bounded, evidence-driven audit plan exists.

It does not authorize:

- Builder execution;
- implementation;
- rename;
- publication;
- repository visibility changes;
- remote branch creation;
- pull request creation;
- release mutation.

Human approval is required before transitioning TASK-0064 from `proposed` to
`approved`.

## Outcome

READY_FOR_APPROVAL
