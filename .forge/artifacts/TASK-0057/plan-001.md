---
schema_version: 1
task_id: TASK-0057
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

Implement a safe repository-local artifact finalization command for Project Forge.

The command will provide a bounded replacement for the fragile external editing steps currently used after `forge artifact new`.

The intended command surface is:

`forge artifact finalize -- --id TASK-XXXX --type TYPE --attempt N [--body-file PATH]`

Supported artifact types:

- `plan`
- `build-report`
- `test-report`
- `review-report`

The command has two modes:

1. Replacement mode when `--body-file` is supplied.
2. Validation-only mode when `--body-file` is omitted.

This task closes DF-C003 only. It does not resolve global CLI discoverability or publish Forge as an npm package.

## Problem statement

`forge artifact new` creates a correctly named artifact with valid YAML front matter and scaffold body text.

The operator must then replace that body using an external editor, shell command, or generated patch. That workflow has repeatedly created avoidable risk:

- shell paste corruption;
- accidental replacement of front matter;
- overwriting the wrong task or artifact attempt;
- leaving scaffold placeholder text in committed evidence;
- discovering structural failure only during a later lifecycle transition;
- requiring custom rollback logic in ad hoc terminal commands.

Forge should provide a bounded command that owns the sensitive file operation and delegates final correctness to the canonical repository validator.

## Command contract

### Required arguments

- `--id TASK-XXXX`
- `--type plan|build-report|test-report|review-report`
- `--attempt N`

The attempt must be a positive integer.

The command must not guess the latest attempt. Explicit selection prevents an operator from modifying attempt 1 when attempt 2 already exists.

### Optional argument

- `--body-file PATH`

When supplied, the file contains Markdown body content only.

The body file is not a complete Forge artifact and must not contain YAML front matter.

### Replacement mode

In replacement mode the command must:

1. Resolve the exact target artifact from task ID, type, and attempt.
2. Confirm that the artifact exists.
3. Read and validate the current artifact identity.
4. Read the body file as UTF-8.
5. Reject an empty or whitespace-only body.
6. Reject input that appears to be a complete front-matter artifact.
7. Reject canonical scaffold placeholder text.
8. Preserve the complete existing YAML front matter bytes.
9. Replace only the Markdown body.
10. Avoid a write when the resulting bytes equal the current bytes.
11. Run canonical repository validation.
12. Restore the exact original bytes if validation fails after replacement.
13. Report whether the artifact changed or was already identical.

### Validation-only mode

Without `--body-file`, the command must:

1. Resolve the exact artifact.
2. Confirm that it is structurally valid.
3. Reject an empty body.
4. Reject known scaffold placeholder content.
5. Run canonical repository validation.
6. Perform no write.
7. Report successful validation.

## Finalization semantics

TASK-0057 does not add persistent finalization state.

A successful command means that the selected artifact passed the finalization checks at that moment.

The command must not add fields such as:

- `finalized`
- `finalized_at`
- `finalized_by`

Subsequent direct file editing can change the artifact again. Existing Git review, canonical validation, lifecycle evidence, and append-only repository history remain the source of truth.

This avoids a schema migration and avoids creating a second lifecycle state machine.

## Front matter preservation

Replacement must preserve the existing front matter bytes rather than reconstructing YAML.

This prevents:

- key reordering;
- formatting churn;
- quote normalization;
- accidental metadata changes;
- changes to input artifact ordering.

The implementation may parse the front matter for validation, but body replacement must reuse the original prefix through the closing front matter delimiter.

## Canonical validation

The new command must not create a parallel definition of valid Forge artifacts.

After candidate content is written, the existing canonical repository validator remains authoritative for:

- task identity;
- artifact filename and type;
- attempt identity;
- producing role;
- allowed outcome;
- referenced artifact existence;
- referenced outcome chain;
- retry-chain rules;
- lifecycle artifact requirements;
- project, workflow, and role contracts.

Shared helpers may be exported or narrowly refactored when necessary, but existing validator behavior must remain compatible.

## Failure and rollback behavior

All preconditions that can be checked before mutation must be checked before mutation.

When replacement occurs and canonical validation then fails:

- restore the exact original artifact bytes;
- leave unrelated files unchanged;
- return a nonzero exit status;
- report the validation failure;
- report a rollback failure separately if restoration itself fails.

The command must never report success while leaving an invalid replacement in place.

## Placeholder policy

The finalizer must reject the canonical scaffold marker used by `scaffold-artifact.mjs`.

The marker should be shared rather than duplicated when practical, so future scaffold wording changes do not silently bypass finalization checks.

The command should not attempt subjective prose-quality review. It only rejects deterministic scaffold residue and objectively empty content.

## Idempotency

When the body file produces bytes identical to the current artifact:

- do not rewrite the file;
- still run finalization validation;
- report an unchanged or already-satisfied result;
- exit successfully when validation passes.

This makes safe retries possible after interrupted operator sessions.

## CLI integration

Update `cli.mjs` so that:

- `forge artifact finalize --help` is routed correctly;
- malformed arguments fail with actionable usage text;
- `forge artifact new` remains unchanged;
- unrelated command routing remains compatible.

No package metadata change is planned. The existing `bin.forge` entrypoint already exists.

## Testing strategy

Add `test/finalize-artifact.test.mjs` with temporary self-contained fixtures.

Focused coverage must include:

1. successful body replacement;
2. exact front matter preservation;
3. validation-only success;
4. identical-body no-op;
5. missing task ID;
6. invalid task ID;
7. unsupported artifact type;
8. zero or invalid attempt;
9. missing target artifact;
10. missing body file;
11. body path that is not a regular file;
12. empty body;
13. whitespace-only body;
14. body that begins like a complete front-matter artifact;
15. canonical scaffold placeholder;
16. invalid artifact metadata before mutation;
17. replacement that causes canonical validation failure;
18. exact rollback after validation failure;
19. simulated restoration failure reporting;
20. no unrelated-file mutation;
21. CLI parsing and routing;
22. existing scaffold compatibility;
23. existing validator compatibility.

The automatic test runner added by TASK-0055 should discover the new test file without editing `package.json`.

## Documentation

Update the root README and validator README with:

- command syntax;
- replacement example;
- validation-only example;
- explicit body-file contract;
- safety and rollback behavior;
- repository-local invocation through `node tools/forge-validator/src/cli.mjs`;
- packaged-bin invocation only when the bin is actually available;
- no claim of npm publication or global installation.

## Dogfooding evidence

Update DF-C003 after implementation and tests exist.

The entry should record:

- confirmed operator-experience finding;
- TASK-0057 as the target task;
- focused regression evidence;
- resolution commit identifiers;
- implemented but unreleased status;
- containing release pending.

DF-C004 remains unchanged and unresolved.

## Allowed implementation files

Runtime:

- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/src/finalize-artifact.mjs`
- `tools/forge-validator/src/scaffold-artifact.mjs`
- `tools/forge-validator/src/validate.mjs`

Tests:

- `tools/forge-validator/test/finalize-artifact.test.mjs`
- `tools/forge-validator/test/cli.test.mjs`
- `tools/forge-validator/test/scaffold-artifact.test.mjs`
- `tools/forge-validator/test/validate.test.mjs`

Documentation:

- `README.md`
- `tools/forge-validator/README.md`
- `docs/DOGFOODING_BACKLOG.md`

Lifecycle:

- `.forge/tasks/TASK-0057.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0057/plan-001.md`
- `.forge/artifacts/TASK-0057/build-report-001.md`
- `.forge/artifacts/TASK-0057/test-report-001.md`
- `.forge/artifacts/TASK-0057/review-report-001.md`

## Explicit exclusions

TASK-0057 will not:

- publish an npm package;
- add global installation instructions as a guaranteed workflow;
- resolve DF-C004;
- change artifact schemas;
- add persistent finalization metadata;
- change lifecycle statuses;
- change lifecycle transition requirements;
- add AI-generated artifact text;
- launch an editor;
- accept standard input;
- batch-edit artifacts;
- create a release or tag.

## Risks and mitigations

### Risk 1: metadata corruption

Mitigation: preserve original front matter bytes and replace only the body.

### Risk 2: invalid repository left after failure

Mitigation: run canonical validation and restore exact original bytes on failure.

### Risk 3: ambiguous attempt selection

Mitigation: require an explicit positive attempt number.

### Risk 4: parallel validation semantics

Mitigation: use canonical repository validation as the final authority.

### Risk 5: placeholder detection becomes stale

Mitigation: share the canonical scaffold marker when practical and cover it with regression tests.

### Risk 6: task expands into packaging work

Mitigation: keep DF-C004, npm publication, and global CLI installation explicitly out of scope.

## Verification

Builder verification must include:

- focused finalizer and CLI tests;
- scaffold regression tests when shared constants change;
- validator regression tests when helpers are exported;
- `git diff --check`;
- approved-file scope audit;
- canonical `pnpm -C tools/forge-validator verify`.

Tester must independently verify replacement, validation-only mode, rollback, no-op behavior, CLI routing, documentation accuracy, protected files, and canonical verification.

Reviewer must confirm that the feature closes DF-C003 without introducing a new artifact schema or claiming that Forge is globally installed or publicly published.

## Outcome

READY_FOR_APPROVAL
