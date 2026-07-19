---
schema_version: 1
task_id: TASK-0062
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0062/plan-001.md
---

# Build Report

## Summary

TASK-0062 implementation is complete and ready for independent Tester
verification.

The remaining advertised shell-backed operator routes now execute through
published Node.js runtime modules:

- `forge pr create-implementation`;
- `forge pr merge-implementation`;
- `forge pr merge-completion`;
- `forge prompt`.

The source-checkout shell entrypoints remain available as thin compatibility
adapters. They no longer duplicate Git, GitHub, verification, merge, or prompt
rendering logic.

No branch was pushed, no pull request was created or merged, and no release,
tag, asset, package publication, or deployment was performed during the Builder
stage.

## Implementation source

Final implementation HEAD after Reviewer scope recovery:

- `5cad4b6d9f1ae231d3afe813f7396e87d3eae6c5`

Resolution commits:

- `2d54f3cea38f6620b065d2d7b5b5f4e6b62c5784` — add packaged operator command and repository-root foundations;
- `7687ac44a743235562adb8b66c0e3940c36c300a` — add the package-safe prompt runtime;
- `3b62c33a9af22ca232a052f7e83fe868a6c2044f` — add the package-safe implementation-PR runtime;
- `11e2de6bdb189e444fca4eb7948bb5cbbaf194c0` — add package-safe implementation and completion merge runtime;
- `7a1aa6f2cf570b6b72200cb0ae75382edf3f2a47` — route corrected CLI commands through packaged runtimes;
- `bf2b47328bcbc7f793241a3bb9417a6bde8c6872` — preserve the caller repository root and reduce legacy shells to thin adapters.

## Delivered behavior

The implementation now:

- resolves the consumer repository explicitly or from the caller Git working
  directory instead of deriving it from the installed package location;
- executes all four corrected routes from modules published in the Forge
  package;
- preserves documented command-line flags and help behavior;
- validates task, branch, pull-request, check, and repository state before
  remote mutation;
- fails closed for dirty, divergent, ambiguous, invalid, or stale states;
- reuses valid existing pull requests instead of creating duplicates;
- retains the TASK-0061 `create-completion` implementation unchanged;
- keeps source-checkout compatibility scripts as thin runtime adapters;
- prevents installed commands from resolving
  `node_modules/scripts/operator`;
- renders prompt templates and task data from the consumer repository;
- isolates tests from the real source working tree;
- uses injected or fake command runners for GitHub mutation paths.

## Installed-consumer evidence

The installed tarball regression verifies:

- `forge pr create-implementation --help`;
- `forge pr merge-implementation --help`;
- `forge pr merge-completion --help`;
- `forge prompt --help`;
- real `forge prompt builder TASK-0001` rendering from the consumer fixture.

The regression confirms that output does not contain a
`node_modules/scripts/operator` route or depend on the Project Forge source
checkout.

## Scope recovery

Reviewer scope audit identified that seven installed-consumer prompt templates
had been added to the generic
`tools/forge-validator/test/helpers/validator-fixture.mjs`, which is outside
TASK-0062 `allowed_files`.

Commit `5cad4b6d9f1ae231d3afe813f7396e87d3eae6c5` restores that generic validator fixture exactly to the
TASK-0062 base and writes the prompt templates from the allowed
`tools/forge-validator/test/helpers/distribution-fixture.mjs` consumer helper.

The effective branch diff is now fully contained in `allowed_files`.

Post-recovery verification:

- focused tests: 143;
- focused pass: 143;
- focused fail: 0;
- installed-consumer tests: 1;
- installed-consumer pass: 1;
- canonical tests: 545;
- canonical pass: 545;
- canonical fail: 0;
- Forge contract validation passed.

## Verification evidence

Final Builder checks:

- CLI routing tests: 56/56;
- compatibility adapter tests: 18/18;
- legacy prompt compatibility tests: 14/14;
- packaged prompt tests: 8/8;
- installed tarball regression: 1/1;
- canonical tests: 545;
- canonical pass: 545;
- canonical fail: 0;
- Forge contract validation passed.

No automated test performed a real GitHub push, pull-request creation, merge,
branch deletion, force push, reset, rebase, release, or publication.

## Dogfooding evidence

DF-C006 is recorded as `implemented_unreleased`.

The backlog now records:

- all four corrected routes;
- installed-consumer regression evidence;
- exact resolution commits;
- final Builder verification;
- `Containing release: pending`.

The finding remains unreleased until a future patch release includes the
correction and the immutable downloaded release asset is independently
verified.

## Changed files

Implementation and regression files include:

- `scripts/operator/create-implementation-pr.sh`;
- `scripts/operator/merge-implementation-pr.sh`;
- `scripts/operator/merge-completion-pr.sh`;
- `scripts/operator/prompt.sh`;
- `scripts/operator/lib.sh`;
- `tools/forge-validator/src/cli.mjs`;
- `tools/forge-validator/src/operator-command.mjs`;
- `tools/forge-validator/src/implementation-pr.mjs`;
- `tools/forge-validator/src/merge-pr.mjs`;
- `tools/forge-validator/src/prompt.mjs`;
- `tools/forge-validator/test/cli.test.mjs`;
- `tools/forge-validator/test/operator-command.test.mjs`;
- `tools/forge-validator/test/implementation-pr.test.mjs`;
- `tools/forge-validator/test/merge-pr.test.mjs`;
- `tools/forge-validator/test/prompt.test.mjs`;
- `tools/forge-validator/test/distribution-contract.test.mjs`;
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`;
- `tools/forge-validator/test/operator-help.test.mjs`;
- `tools/forge-validator/test/operator-compact-output.test.mjs`;
- `docs/DOGFOODING_BACKLOG.md`.

All implementation changes are inside TASK-0062 `allowed_files`.

## Acceptance criteria mapping

- AC-01: delivered by the packaged implementation-PR runtime and CLI route.
- AC-02: delivered by the packaged implementation merge runtime and CLI route.
- AC-03: delivered by the packaged completion merge runtime and CLI route.
- AC-04: delivered by the packaged prompt runtime and repository-aware CLI route.
- AC-05: documented flags, help output, and compatibility behavior are retained.
- AC-06: caller or explicit consumer repository-root resolution is covered.
- AC-07: preflight and canonical verification precede remote mutation.
- AC-08: compatibility shell entrypoints are thin adapters.
- AC-09: every corrected route has independently installed tarball coverage.
- AC-10: tests use injected or fake mutation boundaries.
- AC-11: DF-C006 contains implemented-unreleased evidence and exact commits.
- AC-12: canonical verification passes 545/545.
- AC-13: Planner and Builder artifacts are linked; Tester and Reviewer evidence
  remain the next lifecycle stages.

## Tester focus

The Tester should independently verify:

1. installed tarball execution for all four corrected routes;
2. prompt rendering from the consumer root;
3. absence of `node_modules/scripts/operator` resolution;
4. argument and help compatibility;
5. preflight-before-mutation guarantees;
6. implementation and completion merge state handling;
7. compatibility adapter thinness;
8. no regression to TASK-0061 `create-completion`;
9. DF-C006 evidence accuracy;
10. canonical verification and clean-tree preservation.

## Known limitations

- The correction is not part of a published patch release.
- Package version `0.6.0` remains unchanged.
- Immutable v0.6.0 release materials remain unchanged.
- Release-level verification is deferred to a later patch-release task.

## Implementation PR discovery recovery

The first real packaged
`forge pr create execution exposed a GitHub CLI compatibility
defect after local review.

The runtime requested the unsupported `gh pr list --json` field
`mergeCommitOid`. GitHub CLI 2.94.0 rejected that discovery command before any
remote mutation.

Commit `62e6ebc74cb505f3f122403ebebc701d259b5b35` removes the unsupported field and adds a deterministic
regression test.

Post-correction evidence:

- the exact production JSON field list is accepted by GitHub CLI;
- focused tests: 144;
- focused pass: 144;
- focused fail: 0;
- installed-consumer tests: 1;
- installed-consumer pass: 1;
- canonical tests: 546;
- canonical pass: 546;
- canonical fail: 0;
- Forge contract validation passed.

No remote branch or pull request existed when the defect was diagnosed.

## Pull-request CI detached-HEAD recovery

PR #127 exposed a detached-checkout compatibility regression in packaged
prompt rendering.

Commit `99f885a94ba88f6d04ed326307b52b4f2ba92ace` restores the legacy branch-resolution order:

- attached Git branch;
- `GITHUB_HEAD_REF`;
- `GITHUB_REF_NAME`;
- fail closed when no branch context exists.

Verification passed:

- prompt tests: 11/11;
- focused tests: 147/147;
- installed-consumer tests: 1/1;
- attached canonical tests: 549/549;
- detached GitHub canonical tests: 549/549;
- detached non-GitHub prompt rejected as expected.

No merge or history rewrite occurred.

## Outcome

READY_FOR_TEST
