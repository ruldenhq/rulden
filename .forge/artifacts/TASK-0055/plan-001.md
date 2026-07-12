---
schema_version: 1
task_id: TASK-0055
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0055 will replace the fragile Forge Validator test entry point with a deterministic, package-root-aware runner; remove accidental dependencies on the current checkout name and live repository state; and establish the canonical upstream dogfooding backlog.

The task is limited to validator test-foundation reliability and issue registration. It does not port the hardened PR watcher or address lifecycle recovery, artifact editing, environment templates, releases, or ForgePilot product work.

## Confirmed Baseline

- Project Forge is at `84be4df` on clean, synchronized `main` before TASK-0055 scaffolding.
- `pnpm -C tools/forge-validator test` currently passes 374 of 374 tests.
- `node --test tools/forge-validator/test/*.test.mjs` from the repository root runs the same 374 tests but fails one post-task-check CLI test.
- The root-only failure is caused by resolving `./src/cli.mjs` from `process.cwd()` instead of the validator package location.
- `validate.test.mjs` currently copies the live `.forge`, `docs`, and `AGENTS.md` trees into its default fixture.
- `post-task-check.test.mjs` asserts that the checkout basename is exactly `ai-project-template`.
- `tools/forge-validator/package.json` manually enumerates all test files.
- The malformed concatenated path observed in ForgePilot is not present in the current Project Forge package script, but the manual list remains vulnerable to recurrence and silent omissions.
- `.forge/project.yaml` defines `pnpm -C tools/forge-validator verify` as the canonical repository verification command.
- No canonical Project Forge dogfooding or known-issues registry currently exists.

## Implementation Decisions

1. Add `tools/forge-validator/src/test-runner.mjs` as the single package test entry point.
2. Resolve the validator package root from `import.meta.url`; never derive it from the caller's current working directory.
3. Discover only top-level `test/*.test.mjs` files, normalize them to stable package-relative POSIX paths, sort them lexicographically, and print the complete inventory before execution.
4. Keep discovery and validation as exported pure functions so regression tests can inject empty, duplicate, malformed, and incomplete inventories.
5. Define an incomplete inventory as any mismatch between the discovered set and the normalized execution set.
6. Reject an empty inventory, duplicate normalized paths, paths outside the package test directory, non-`.test.mjs` entries, nonexistent files, and discovered-versus-executed coverage mismatches.
7. Execute Node's test runner through `process.execPath` with the exact validated file list and a package-root cwd; propagate its exit code.
8. Change the package `test` script to call only the new runner, eliminating the manually maintained list.
9. Update post-task-check CLI tests to resolve `src/cli.mjs` from the test module/package location.
10. Remove the checkout-basename assertion and replace it with behavior-oriented repository-root assertions.
11. Add `test/helpers/validator-fixture.mjs` to construct a minimal self-contained repository fixture.
12. Make the fixture helper create required project metadata, task template, workflow, role contracts, documents, task contracts, and valid plan/build/test/review artifact chains.
13. Refactor `validate.test.mjs` to use the self-contained fixture by default instead of copying live `.forge` and `docs` trees.
14. Keep tests that intentionally inspect tracked operator scripts or documentation explicitly repository-integrated and separate from validator contract fixtures.
15. Create `docs/DOGFOODING_BACKLOG.md` with stable finding IDs and fields for category, severity, confirmation, evidence, ForgePilot task/PR, workaround, upstream status, target task, resolution commit, and containing release.
16. Register all supplied ForgePilot findings and candidates. Consumer workarounds remain unresolved upstream until Project Forge implementation and release evidence exists.

## File-by-File Strategy

### `tools/forge-validator/src/test-runner.mjs`

- Export package-root resolution, discovery, normalization, inventory validation, execution, and `main`.
- Use a direct-execution guard so tests can import the module without starting the full suite.
- Print one deterministic inventory row per test file plus a total count.
- Return non-zero with actionable diagnostics for inventory or child-process failures.

### `tools/forge-validator/package.json`

- Replace the long `node --test ...` list with `node ./src/test-runner.mjs`.
- Preserve all non-test scripts.

### `tools/forge-validator/test/test-runner.test.mjs`

Cover:

- deterministic sorting;
- discovery of a newly added top-level test file;
- empty inventory rejection;
- duplicate normalized path rejection;
- malformed and escaping path rejection;
- nonexistent file rejection;
- discovered/executed coverage mismatch rejection;
- exact once-only execution list;
- package-root independence from caller cwd;
- package script regression against embedded `.test.mjs` path lists or concatenated paths.

### `tools/forge-validator/test/post-task-check.test.mjs`

- Replace cwd-relative CLI execution with an absolute module-derived path.
- Remove the hardcoded `ai-project-template` basename requirement.
- Preserve behavior assertions for help dispatch and post-task checks.

### `tools/forge-validator/test/helpers/validator-fixture.mjs`

- Create and clean temporary repositories.
- Write minimal valid `.forge/project.yaml`, workflow, role contracts, task template, documents, and `AGENTS.md`.
- Provide helpers for task contracts and valid artifact chains.
- Keep paths and contents explicit so fixture behavior cannot drift with Project Forge history.

### `tools/forge-validator/test/validate.test.mjs`

- Replace live repository copying with the helper fixture.
- Preserve existing positive and negative validation coverage.
- Ensure every referenced artifact path is actually created unless the test intentionally verifies a missing reference.
- Keep retry-chain and malformed-artifact cases explicit.

### `docs/DOGFOODING_BACKLOG.md`

- Define status vocabulary and update rules.
- Register confirmed upstream defects separately from workflow shortcomings, consumer/template defects, external toolchain behavior, and candidates.
- Set the validator determinism finding target to TASK-0055.
- Keep the delayed PR-check watcher unresolved upstream despite the ForgePilot workaround.
- Leave release and resolution commit fields empty until evidence exists.

## Verification Matrix

1. Run focused runner tests.
2. Run focused post-task-check tests from both repository root and validator package cwd.
3. Run focused validator contract tests.
4. Run `node --test tools/forge-validator/test/*.test.mjs` from repository root.
5. Run `pnpm -C tools/forge-validator test` from repository root.
6. Run `pnpm test` from `tools/forge-validator`.
7. Run `pnpm -C tools/forge-validator verify`.
8. Confirm the printed canonical inventory matches all top-level discovered `.test.mjs` files exactly once.
9. After the implementation commit, create a temporary checkout/worktree with a different directory basename and run the canonical test and verify commands there.
10. Compare repository state before and after tests; no tracked file may be modified.
11. Run `git diff --check` and audit all changed and staged files against TASK-0055 `allowed_files`.

## Risks and Controls

- Fixture replacement may accidentally weaken historical coverage. Preserve each existing test case and compare test counts and names before and after the refactor.
- Some fixed task IDs and artifact paths are legitimate negative-test data. Remove only dependencies on live repository files, not intentional fixture constants.
- Node may schedule test files concurrently. Determinism in this task means deterministic discovery, validation, and execution membership, not guaranteed interleaving of test output.
- Repository-integrated tests remain valid only when explicitly named and behavior-focused. They must not assert the checkout basename.
- If implementation requires a file outside `allowed_files`, stop and amend the task contract before editing that file.
- The renamed-checkout verification may require dependency installation from the existing pnpm store. It must not introduce network-dependent acceptance evidence without documenting that constraint.
- No finding is marked resolved solely because ForgePilot contains a workaround.

## Execution Sequence

1. Approve the plan through the Planner stage transition.
2. Create the implementation branch from the synchronized Project Forge main checkpoint.
3. Implement the runner and focused regression tests.
4. Refactor cwd-sensitive and basename-sensitive post-task-check tests.
5. Build the self-contained validator fixture and migrate validate tests.
6. Add and populate the dogfooding backlog.
7. Run focused checks, direct root invocation, canonical test, canonical verify, renamed-checkout verification, and clean-tree audits.
8. Produce build, test, and review artifacts with exact command evidence.
9. Complete the normal implementation and completion PR lifecycle.
10. Do not create a release.

## Outcome

READY_FOR_APPROVAL
