---
schema_version: 1
task_id: TASK-0057
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0057/plan-001.md
---

# Build Report

## Summary

Implemented safe artifact body editing and finalization for TASK-0057.

The new repository-local command is:

`forge artifact finalize -- --id TASK-XXXX --type TYPE --attempt N [--body-file PATH]`

## Implementation

Added `tools/forge-validator/src/finalize-artifact.mjs`.

The command:

- requires an explicit task ID, supported artifact type, and positive attempt;
- resolves exactly one existing artifact;
- supports plan, build-report, test-report, and review-report artifacts;
- validates without mutation when `--body-file` is omitted;
- replaces only the Markdown body when a body file is supplied;
- preserves original YAML front matter bytes;
- accepts absolute and repository-relative body paths;
- rejects missing paths, directories, empty content, complete-artifact input, and scaffold residue;
- treats identical replacement content as an idempotent no-op;
- runs canonical Forge repository validation;
- restores the original artifact after failed validation or write failure;
- reports rollback failure separately.

## CLI integration

Updated `tools/forge-validator/src/cli.mjs` with deterministic `artifact finalize` routing and help output.

Package metadata remains unchanged. TASK-0057 does not publish Forge or guarantee global command availability.

## Shared scaffold marker

Exported the canonical scaffold placeholder from `scaffold-artifact.mjs`.

Scaffolding and finalization now use one deterministic marker.

No artifact schema or lifecycle status was added.

## Verification

Added `finalize-artifact.test.mjs` and updated CLI and scaffold regressions.

Coverage includes:

- selector and argument validation;
- replacement and validation-only modes;
- LF and CRLF front matter preservation;
- relative and absolute body paths;
- missing files and non-file paths;
- empty, front-matter, and placeholder input;
- identical-content no-op retries;
- canonical validation failures;
- partial write recovery;
- exact rollback;
- rollback failure reporting;
- unrelated-file preservation;
- CLI routing and help;
- shared scaffold marker compatibility.

Canonical verification reports 438 passing tests and zero failures.

## Documentation and dogfooding

Updated:

- `README.md`;
- `tools/forge-validator/README.md`;
- `docs/DOGFOODING_BACKLOG.md`.

DF-C003 is implemented but unreleased. Its containing release remains pending.

DF-C004 remains unresolved and out of scope.

## Commits

- Core implementation: `dccaf8eb819e40f4838e2d278c8dec682a84639e`
- Edge-case hardening: `d1be7727ffdd107e5f2018b3583a86852bbc2502`

## Scope boundaries

TASK-0057 does not:

- add persistent finalization metadata;
- change artifact schemas;
- change lifecycle transitions;
- launch an editor;
- accept standard input;
- batch-edit artifacts;
- generate AI prose;
- publish an npm package;
- resolve DF-C004;
- create a release or deployment.

## Outcome

READY_FOR_TEST
