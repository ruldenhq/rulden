---
schema_version: 1
task_id: TASK-0084
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0084/plan-001.md
  - .forge/artifacts/TASK-0084/build-report-001.md
---

# TASK-0084 Test Report

## Outcome

PASS

## Scope

Independently validated the TASK-0084 implementation against the approved
plan and Builder report.

The Tester verification covered public help behavior, stdout and stderr
placement, repository independence, no-operation help handling, missing
required arguments, unknown PR diagnostics, direct runtime behavior,
installed-package behavior, isolated global installation, canonical
verification, contract validation, and working-tree immutability.

## Manual help probes

Executed both `--help` and `-h` outside a Rulden repository for:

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

Results:

- 24 probes executed;
- 24 exited with code 0;
- every probe produced non-empty stdout;
- every probe produced empty stderr;
- every probe worked outside a Git repository.

## Verification-help safety

Executed `rulden verify --help`.

Confirmed:

- exit code 0;
- `Rulden Verify` help rendered on stdout;
- stderr remained empty;
- no test inventory output appeared;
- no lockfile or supply-chain check output appeared;
- no contract-validation execution output appeared.

This confirms explicit verification help does not execute verification work.

## Usage-failure probes

Executed missing-ID probes for:

- `rulden task new`;
- `rulden task stage`;
- `rulden task complete`;
- `rulden artifact new`;
- `rulden artifact finalize`.

Each probe:

- exited with code 1;
- produced empty stdout;
- reported `Missing required --id argument.`;
- did not report a malformed TASK-0000 identifier.

Executed an unknown PR subcommand probe.

Confirmed the diagnostic includes the complete public PR surface:

- `status`;
- `watch`;
- `create-implementation`;
- `merge-implementation`;
- `create-completion`;
- `merge-completion`.

## Automated focused evidence

Executed:

`node --test test/cli-usage.test.mjs test/cli.test.mjs test/distribution-contract.test.mjs test/global-prefix-install.test.mjs`

Result:

- 68 tests;
- 68 passing;
- 0 failing.

The focused suite includes:

- all 94 discovery-derived help rows;
- all 16 discovery-derived usage probes;
- shared CLI usage helpers;
- direct runtime help outside a repository;
- verification-help no-execution behavior;
- missing-ID classification;
- complete unknown-PR diagnostics;
- installed-style symlink execution;
- npm-compatible tarball installation outside the source checkout;
- isolated npm global-prefix installation;
- immutable external-action pin checks.

## Canonical evidence

Executed the canonical package verification command.

Result:

- 623 tests;
- 623 passing;
- 0 failing;
- Rulden contract validation passed.

## Immutability and safety

Confirmed that Tester execution did not change the working-tree inventory.

No live GitHub pull request was created, modified, queried, or merged.

No npm package was published.

No tag, release, deployment, repository visibility, security setting, or
governance setting was changed.

## Acceptance assessment

The tested implementation satisfies the approved TASK-0084 contract:

- public explicit help succeeds consistently;
- help is stdout-only;
- help does not depend on repository discovery;
- help does not execute the requested operation;
- the beta success code remains 0;
- the beta failure code remains 1;
- no exit code 2 was introduced;
- missing required IDs are classified before format validation;
- empty artifact finalization fails instead of succeeding with help;
- unknown PR diagnostics enumerate the full public surface;
- direct and installed-package behavior remain aligned;
- the new runtime dependency is included in distribution packaging;
- documentation and lifecycle artifacts reflect the implemented behavior.

## Findings

No blocking defect was found.

No acceptance criterion failed.

No retry attempt is required.

## Tester conclusion

TASK-0084 is ready for independent Reviewer assessment.
