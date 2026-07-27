---
schema_version: 1
task_id: TASK-0084
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0084 Implementation Plan

## Summary

TASK-0084 will standardize explicit help handling, missing-argument
diagnostics, output streams, and the currently supported beta exit-code
contract across the public Rulden CLI.

The work is deliberately bounded. It will close verified public CLI defects
without introducing a new exit code, changing operational behavior, or
redesigning unrelated command implementations.

## Discovery Evidence

Planner discovery executed 94 help rows representing 47 public command forms
in two contexts:

- inside the Rulden repository;
- outside any Git repository.

The discovery found:

- 40 failed help rows;
- 20 failed command-and-flag forms;
- 10 affected command families;
- 4 successful verify-help rows that incorrectly wrote to stderr;
- no help behavior difference between repository contexts;
- no help command that succeeded only inside a repository;
- 16 usage probes;
- 15 usage probes exiting 1;
- 1 usage probe incorrectly exiting 0;
- canonical verification passing 616 tests with 0 failures.

The 40 failed help rows are the repository and outside-repository variants of
both `--help` and `-h` for:

- `next`;
- `pr status`;
- `status`;
- `validate`;
- `run inspect`;
- `run verify`;
- `task new`;
- `task stage`;
- `task complete`;
- `artifact new`.

The four successful help rows writing to stderr are `verify --help` and
`verify -h` in both contexts.

`artifact finalize` without arguments is the only discovered usage probe that
incorrectly exits 0.

## Exit-Code Decision

TASK-0084 will preserve the current public beta compatibility model:

- exit 0 means success, version output, or explicitly requested help;
- exit 1 means usage, validation, operational, verification, or safety
  failure.

TASK-0084 will not introduce exit code 2.

A granular stable exit-code taxonomy would affect automation and consumer
scripts and therefore requires a separate compatibility task with migration
and clean-room evidence.

## Output-Stream Decision

Explicitly requested help will:

- exit 0;
- write non-empty output to stdout;
- leave stderr empty;
- avoid repository discovery and operational work.

Usage and argument failures will:

- exit 1;
- write actionable diagnostics to stderr;
- avoid mutation;
- not masquerade as successful help.

## Architecture

Introduce a small shared `cli-usage.mjs` runtime utility unless implementation
analysis proves an existing utility can satisfy the same single-contract
requirement without duplication.

The utility should own only bounded CLI concerns:

- current beta success and failure constants;
- exact explicit-help recognition;
- successful help writing;
- deterministic usage-error writing where shared behavior is appropriate.

It must not own:

- command business logic;
- repository discovery;
- mutation execution;
- remote state;
- retries;
- diagnostic redaction;
- machine-readable output.

Top-level `cli.mjs` will use the shared behavior for public routing,
particularly the `verify` help boundary and complete PR subcommand
diagnostics.

Direct runtime modules will handle explicit help before repository-dependent
or argument-dependent work.

## Implementation Phases

### Phase 1 - Shared Usage Contract

Create or reuse one bounded helper that defines:

- exit 0;
- exit 1;
- exact `--help` and `-h` handling;
- stdout help emission;
- stderr usage emission.

Add focused unit tests for optional separators, valid help shapes, invalid
mixed argument shapes, and output destinations.

### Phase 2 - Top-Level Routing

Update `cli.mjs` so that:

- `verify --help` and `verify -h` do not execute verification;
- successful verify help is written to stdout;
- unknown PR subcommands enumerate status, watch, create-implementation,
  merge-implementation, create-completion, and merge-completion;
- existing root help and version behavior remain unchanged.

### Phase 3 - Read-Only Runtime Help

Add explicit preflight help handling to:

- `next.mjs`;
- `pr-status.mjs`;
- `status.mjs`;
- `validate.mjs`;
- `operator-runner.mjs`.

For `validate`, explicit help must be recognized before a help flag can be
treated as a repository path.

For `operator-runner`, both `run inspect` and `run verify` must expose help
without requiring a task or repository.

### Phase 4 - Lifecycle Scaffold Help

Add explicit help handling to:

- `scaffold-task.mjs`;
- `stage-task.mjs`;
- `complete-task.mjs`;
- `scaffold-artifact.mjs`.

Missing IDs must produce missing-required diagnostics before format
validation.

No successful mutation path or lifecycle transition may change.

### Phase 5 - Artifact Finalize Semantics

Keep explicit `artifact finalize --help` and `-h` successful.

Change an invocation with no required selectors from successful help to a
usage failure:

- exit 1;
- actionable stderr;
- no filesystem mutation.

Preserve all valid finalize behavior.

### Phase 6 - Distribution

If `cli-usage.mjs` is introduced, add it to the distribution fixture.

Verify:

- npm-compatible tarball installation;
- installed-style symlink execution;
- help outside the source checkout;
- absence of source-checkout dependencies.

### Phase 7 - Tests

Add a deterministic matrix covering all 47 command forms in both repository
contexts.

The matrix must assert:

- exit code;
- stdout presence;
- stderr absence for help;
- no repository dependency;
- no mutation.

Add focused usage tests covering:

- missing required PR arguments;
- missing lifecycle task IDs;
- missing artifact selectors;
- unknown root commands;
- unknown PR subcommands;
- prompt role failures;
- artifact finalize without selectors.

The expected beta usage-failure exit code is 1.

Tests must not call live GitHub mutation APIs, npm publication, tags,
releases, deployment, or repository settings.

### Phase 8 - Documentation

Update:

- root README;
- package README;
- release-readiness baseline.

Document only the implemented beta contract.

Do not claim:

- exit code 2;
- stable machine-readable output;
- a final 1.0 exit-code taxonomy.

## Focused Verification

The expected focused suite should include:

- CLI routing tests;
- shared CLI usage tests;
- next tests;
- PR status tests;
- status tests;
- validator tests;
- operator runner tests;
- task scaffold tests;
- stage tests;
- completion tests;
- artifact scaffold tests;
- artifact finalize tests;
- distribution tests;
- isolated global-prefix installation tests.

The exact focused test count must be discovered after implementation and must
not be hard-coded into the task contract.

## Full Verification

Run:

`pnpm -C tools/forge-validator verify`

The baseline before implementation is:

- tests: 616;
- pass: 616;
- fail: 0;
- contract validation: PASS.

The post-implementation count may increase but may not decrease without an
explicit reviewed explanation.

## Safety Constraints

Implementation must remain fail closed.

Before any command reaches repository discovery, verification, mutation, or
remote work, explicit help must already have been resolved.

No implementation or test may:

- create or merge a live pull request;
- publish an npm package;
- create a Git tag or GitHub release;
- alter repository visibility;
- alter branch protection;
- change secrets;
- rewrite completed evidence.

## Compatibility Constraints

Preserve:

- public command names;
- optional separator behavior where already supported;
- PR mutation forms established by TASK-0083;
- lifecycle branch conventions;
- verification gates;
- clean-working-tree mutation guards;
- direct and packaged runtime parity;
- current success and failure exit values.

## Reviewer Focus

Reviewer should independently verify:

- all 94 help rows;
- stdout and stderr placement;
- no repository dependency;
- verify help does not execute verification;
- artifact finalize missing selectors fail with exit 1;
- missing task IDs are classified before format validation;
- unknown PR diagnostics include the full public surface;
- no public exit code 2 was introduced;
- distribution contains every new runtime dependency;
- operational behavior is unchanged outside explicit help and usage failures.

## Risks

### Compatibility Risk

Changing failure code 1 to 2 could break automation.

Mitigation: preserve 0 and 1 in TASK-0084.

### Accidental Work Risk

A help request could still execute validation or repository inspection.

Mitigation: resolve explicit help before command-specific work and assert this
with injected runners and outside-repository probes.

### Scope Expansion Risk

A shared utility could grow into a general diagnostic framework.

Mitigation: restrict it to help detection, output placement, and current beta
exit constants.

### Distribution Risk

A new shared module could be omitted from the packed fixture.

Mitigation: update distribution inventory and execute clean-room installed
help tests.

### Regression Risk

Existing commands that already have correct help could change unintentionally.

Mitigation: run the complete 47-form matrix and preserve exact compatible
behavior unless this contract explicitly changes it.

## Definition of Done

TASK-0084 is ready for delivery when:

- all acceptance criteria pass;
- all 94 help rows succeed;
- help uses stdout and empty stderr;
- no help request depends on Git state;
- verify help performs no verification work;
- artifact finalize without selectors exits 1;
- all bounded usage failures exit 1;
- no exit code 2 is introduced;
- distribution tests pass;
- focused tests pass;
- full canonical verification passes;
- task artifacts are structurally valid and linked;
- Reviewer outcome is ACCEPT.

## Outcome

READY_FOR_APPROVAL
