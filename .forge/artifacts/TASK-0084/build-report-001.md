---
schema_version: 1
task_id: TASK-0084
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0084/plan-001.md
---

# TASK-0084 Build Report

## Summary

Implemented the approved TASK-0084 plan to standardize public CLI help,
argument-failure behavior, output streams, and the existing beta exit-code
contract.

Every public command form in the Planner discovery matrix now supports
explicit help consistently. Help succeeds inside and outside a Rulden
repository, writes only to stdout, and does not execute the requested
operation.

The task preserves the established beta compatibility contract:

- exit code 0 for success, version output, and explicit help;
- exit code 1 for usage, validation, operational, verification, and safety
  failures.

No public exit code 2 was introduced.

## Shared CLI usage contract

Added `tools/forge-validator/src/cli-usage.mjs`.

The shared module defines:

- `CLI_EXIT_SUCCESS`;
- `CLI_EXIT_FAILURE`;
- optional `--` separator removal;
- exact `--help` and `-h` recognition;
- trailing-newline normalization;
- help output to stdout;
- missing-required-argument diagnostics.

Affected runtimes consume this shared behavior instead of maintaining
inconsistent local handling.

## Help behavior

The following command families were normalized:

- `rulden next`;
- `rulden pr status`;
- `rulden status`;
- `rulden validate`;
- `rulden verify`;
- `rulden run inspect`;
- `rulden run verify`;
- `rulden task new`;
- `rulden task stage`;
- `rulden task complete`;
- `rulden artifact new`;
- `rulden artifact finalize`.

For explicit help:

- exit code is 0;
- help is written to stdout;
- stderr is empty;
- repository discovery is not required;
- validation, verification, smoke, network, and mutation work do not run.

The top-level `verify` route now intercepts explicit help before delegating to
the package verification script.

Repository-aware routing for `next`, `status`, and `pr status` is bypassed for
explicit help so help remains usable from any directory.

## Argument-failure corrections

Missing task IDs for:

- `task new`;
- `task stage`;
- `task complete`;
- `artifact new`;
- `artifact finalize`;

now report:

`Missing required --id argument.`

The error is emitted before task-ID format validation, eliminating the former
malformed-ID misclassification.

Calling `rulden artifact finalize` without arguments now exits with code 1
instead of displaying help and succeeding.

Missing artifact type and attempt values are also classified as missing
required arguments.

## PR diagnostic correction

Unknown `rulden pr` subcommands now report the complete public surface:

- `status`;
- `watch`;
- `create-implementation`;
- `merge-implementation`;
- `create-completion`;
- `merge-completion`.

The list derives from the shared PR command contract introduced by TASK-0083,
so the mutation-command subset is not duplicated manually.

No PR mutation parser, remote operation, retry policy, or merge-safety
behavior was changed.

## Distribution contract

The exact package inventory now includes:

`package/src/cli-usage.mjs`

The npm-compatible tarball test installs the package outside the source
checkout and verifies standardized help for the affected command families.

Installed-package checks also prove:

- help uses exit code 0;
- help uses stdout with empty stderr;
- verification help does not execute verification;
- missing lifecycle arguments use exit code 1;
- missing IDs are not reported as malformed IDs;
- packaged runtime behavior does not depend on unshipped source files.

The isolated global-prefix installation test remains passing.

## Test coverage

Added `tools/forge-validator/test/cli-usage.test.mjs`.

The test suite consumes the Planner discovery evidence and covers:

- 47 public command forms;
- both `--help` and `-h`;
- repository and outside-repository contexts;
- 94 total help rows;
- 16 usage-failure probes;
- shared helper behavior;
- direct runtime help;
- no-operation `verify` help;
- missing-ID classification;
- complete unknown-PR diagnostics;
- working-tree immutability.

Existing CLI, lifecycle, validation, distribution, and installation tests
remain passing.

## Documentation

Updated:

- `README.md`;
- `tools/forge-validator/README.md`;
- `docs/RELEASE_READINESS_1_0.md`.

The documentation now records:

- stdout and stderr behavior;
- repository-independent help;
- no-operation help semantics;
- the beta 0/1 exit contract;
- the deliberate absence of exit code 2;
- corrected missing-argument behavior;
- the complete PR subcommand diagnostic surface;
- residual machine-readable and diagnostic limitations.

## Changed files

### Lifecycle and artifacts

- `.forge/tasks/TASK-0084.yaml`
- `.forge/artifacts/TASK-0084/plan-001.md`
- `.forge/artifacts/TASK-0084/build-report-001.md`
- `docs/TASKS.md`

### Runtime

- `tools/forge-validator/src/cli-usage.mjs`
- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/src/status.mjs`
- `tools/forge-validator/src/validate.mjs`
- `tools/forge-validator/src/operator-runner.mjs`
- `tools/forge-validator/src/scaffold-task.mjs`
- `tools/forge-validator/src/stage-task.mjs`
- `tools/forge-validator/src/complete-task.mjs`
- `tools/forge-validator/src/scaffold-artifact.mjs`
- `tools/forge-validator/src/finalize-artifact.mjs`

### Tests and distribution

- `tools/forge-validator/test/cli-usage.test.mjs`
- `tools/forge-validator/test/distribution-contract.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`

### Documentation

- `README.md`
- `tools/forge-validator/README.md`
- `docs/RELEASE_READINESS_1_0.md`

## Verification evidence

Builder verification completed successfully:

- JavaScript syntax checks: PASS;
- `git diff --check`: PASS;
- lifecycle-focused suite: 357 tests passed, 0 failed;
- CLI and distribution-focused suite: 68 tests passed, 0 failed;
- 94 discovery-derived help rows: PASS;
- 16 discovery-derived usage probes: PASS;
- direct-runtime outside-repository help: PASS;
- installed npm-compatible package checks: PASS;
- isolated global-prefix installation: PASS;
- canonical `pnpm -C tools/forge-validator verify`: 623 tests passed,
  0 failed;
- Rulden contract validation: PASS;
- canonical verification working-tree immutability: PASS.

No test invoked live GitHub mutation, npm publication, release creation,
repository-setting mutation, or deployment.

## Plan conformance

The implementation remains within the approved TASK-0084 scope.

It does not change:

- package name or version;
- package metadata or lockfiles;
- public PR mutation semantics;
- task or workflow schemas;
- GitHub Actions;
- release configuration;
- retry behavior;
- machine-readable output;
- repository-wide diagnostics.

The implementation deliberately preserves the coarse beta 0/1 exit contract
rather than introducing an incompatible exit-code taxonomy.

## Known limitations

The following remain outside TASK-0084:

- stable JSON or another machine-readable CLI schema;
- failure exit codes more granular than 0 and 1;
- repository-wide normalization of unrelated non-retry diagnostics;
- npm publication;
- GitHub repository governance;
- native macOS and Windows certification;
- external consumer dogfooding.

## Repository state

At Builder handoff:

- branch is `task/TASK-0084-cli-help-contract`;
- local HEAD remains based on
  `ded084a9c85d9b9b349dd70c4255745c53f14ead`;
- `origin/main` remains at the same base commit;
- implementation changes remain uncommitted;
- no push, pull request, merge, tag, release, publication, deployment, or
  repository-setting mutation was performed.

## Builder outcome

The approved implementation is complete. Public help, stream behavior,
missing-argument diagnostics, direct and installed-package parity, and the
beta exit-code baseline are covered by focused and canonical evidence.

The change is ready for independent Tester validation.

## Outcome

READY_FOR_TEST
