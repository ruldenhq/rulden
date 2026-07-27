---
schema_version: 1
task_id: TASK-0083
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0083 Implementation Plan

## Objective

Reconcile the public Rulden pull-request command surface so that routing, parsing, help output, documentation, generated commands, and lifecycle recommendations describe and execute the same contract.

The implementation must resolve two confirmed defect classes:

1. the packaged CLI router and command runtimes disagree about accepted PR operator arguments;
2. lifecycle guidance treats `ready_for_pr` on `main` as sufficient proof that implementation delivery is complete.

The result must preserve all existing fail-closed mutation gates, branch conventions, verification requirements, retry behavior, and mutation-at-most-once guarantees.

## Confirmed baseline

The repository currently exposes four public PR operator commands:

- `rulden pr create-implementation`;
- `rulden pr create-completion`;
- `rulden pr merge-implementation`;
- `rulden pr merge-completion`.

The packaged CLI routes those commands to package-local runtime modules.

The command runtimes already provide:

- strict task and branch validation;
- clean-working-tree requirements;
- exact local, remote, and pull-request HEAD validation;
- verification before remote mutation;
- non-draft and mergeability requirements;
- fail-closed GitHub state classification;
- no force-push or history rewriting;
- mutation-at-most-once recovery behavior.

These safety properties are not being redesigned.

## Confirmed defects

### Packaged CLI and runtime parser disagreement

`implementation-pr.mjs` documents and accepts an explicit `--branch` option.

The top-level packaged CLI currently performs an additional argument interpretation step before invoking that runtime. As observed during TASK-0082 delivery, the public packaged command rejected the documented option with:

    Unknown argument: --branch.

The same runtime accepted the option directly.

This proves that help output and the runtime parser are not sufficient to guarantee end-to-end packaged CLI compatibility.

### Inconsistent separator handling

The documentation commonly renders PR operator commands with an optional `--` separator.

Different routes currently strip, preserve, or independently interpret that separator.

The supported public forms must be deliberate and tested rather than incidental.

### Duplicated command strings

Help output, `rulden next`, `rulden pr status`, documentation, and tests contain separately maintained command strings.

This allows one surface to change while another remains stale.

### Premature completion recommendation

For a `ready_for_pr` task, `next.mjs` currently uses only the current branch:

- non-main means implementation PR;
- main means completion PR.

That model cannot distinguish:

- implementation work not yet committed;
- implementation PR not yet created;
- implementation PR open with pending checks;
- implementation PR failing;
- implementation PR merged while local main is stale;
- implementation PR positively merged into the current synchronized main.

Being on `main` is not proof of implementation delivery.

### Separate recommendation models

`rulden next` uses local lifecycle state.

`rulden pr status` uses a separate GitHub-aware decision model.

The two commands may therefore recommend different mutation phases for the same underlying task.

## Design decisions

### Canonical PR command contract

Add a shared package-local module:

- `tools/forge-validator/src/pr-command-contract.mjs`.

The module should define the canonical public contract for all four PR operator commands, including:

- command identity;
- runtime target;
- required flags;
- optional flags;
- fixed runtime arguments such as merge kind;
- whether `--flag=value` is supported;
- optional separator behavior;
- usage rendering;
- canonical command rendering for recommendations and documentation-oriented tests.

The module must remain small, deterministic, and independent of GitHub or filesystem mutation.

### One parser owner for value validation

The top-level router should identify the PR subcommand and dispatch to the correct packaged runtime.

It must not maintain a conflicting second definition of runtime value flags.

Runtime argument validation should be performed through the shared canonical contract or through a parser built from that contract.

The design must avoid a situation where:

- help accepts a flag;
- direct runtime accepts the flag;
- packaged CLI rejects the flag before runtime execution.

### Canonical flag forms

The implementation should explicitly support, where defined by the shared contract:

- `--flag value`;
- `--flag=value`;
- invocation with the compatibility separator;
- invocation without the compatibility separator.

The parser must reject before mutation:

- unknown flags;
- missing required flags;
- flags with missing values;
- duplicate conflicting values;
- malformed task IDs, PR numbers, and branch names.

Repeated flags with identical values must either be deterministically accepted or deterministically rejected. The chosen behavior must be documented and tested consistently across all four commands.

### Help generated from executable contract

PR operator help and top-level CLI help should derive their flag and usage information from the same command definitions used for parsing and routing.

No help surface should advertise a flag that the packaged CLI cannot execute.

### Recommendation commands generated from shared helpers

Generated PR commands should use shared rendering helpers instead of independently embedded strings.

This applies to:

- `rulden next`;
- `rulden pr status`;
- top-level help;
- command-specific help;
- regression tests for public command examples.

The implementation does not need to eliminate every command string in historical documentation, but current executable guidance and maintained documentation must agree.

## Lifecycle recommendation model

### Non-main implementation branch

For a clean `ready_for_pr` task on a non-main, non-completion branch:

- recommend implementation PR creation when no implementation PR exists;
- recommend waiting when checks are pending;
- recommend inspection when checks fail or state is unavailable;
- recommend implementation merge only after passing checks and positive mergeability.

### Main without positive implementation evidence

For a clean `ready_for_pr` task on `main`, `rulden next` must not infer completion readiness from the branch alone.

Because `rulden next` is local-state oriented, the fail-closed recommendation should direct the operator to the GitHub-aware inspection command:

    rulden pr status

It must not recommend `create-completion` until implementation delivery is positively established.

### GitHub-aware implementation classification

`rulden pr status` should classify implementation delivery for the active task using deterministic read-only evidence.

The Builder must audit existing PR metadata and select an identity rule that does not rely only on a loose title substring.

Positive implementation identity should use the strongest available combination of:

- exact task identifier;
- expected base branch;
- implementation rather than completion branch topology;
- exact PR metadata generated by the implementation operator;
- merge commit identity;
- local and tracked-main synchronization.

The implementation must fail closed when:

- GitHub data is unavailable;
- no implementation PR can be identified;
- multiple candidate implementation PRs are ambiguous;
- an implementation PR remains open;
- checks are pending or failing;
- the implementation PR is closed without merge;
- the merged implementation commit is not yet synchronized to local main.

### Positive completion readiness

Completion may be recommended only when all required evidence is true:

- the implementation PR is positively identified;
- the implementation PR is merged;
- its merge commit is known;
- local `main` is synchronized to the applicable merged implementation state;
- the working tree is clean;
- no conflicting completion PR state requires a different action.

If implementation is merged but local main is stale, recommend synchronization rather than completion mutation.

### Completion PR states

After positive implementation delivery:

- missing completion PR means create completion PR;
- pending checks means wait;
- failing checks means inspect;
- passing and mergeable means merge completion PR;
- merged completion PR means run post-task check;
- unavailable or ambiguous state means inspect and do not mutate.

### Dirty working tree

A dirty working tree must continue to block remote PR mutation recommendations.

No new recommendation path may bypass this gate.

## Planned implementation sequence

### Step 1 - Introduce the shared command contract

Create:

- `tools/forge-validator/src/pr-command-contract.mjs`.

Define the four PR operator command specifications and pure helpers for:

- command lookup;
- compatibility separator removal;
- strict value-flag parsing;
- fixed runtime argument injection;
- usage rendering;
- canonical recommendation rendering.

Add focused unit coverage through existing CLI and operator test files or a dedicated allowed test location if the existing files provide the correct ownership boundary.

### Step 2 - Reconcile packaged CLI routing

Update:

- `tools/forge-validator/src/cli.mjs`.

Replace duplicated PR operator flag interpretation with dispatch driven by the shared contract.

Prove end-to-end that packaged `create-implementation` accepts `--branch`.

Preserve:

- package-local runtime resolution;
- caller working directory;
- exit-code forwarding;
- stdout and stderr behavior;
- no dependency on repository-local compatibility scripts.

### Step 3 - Align runtime parsers

Update only the affected parts of:

- `implementation-pr.mjs`;
- `completion-pr.mjs`;
- `merge-pr.mjs`.

Make each runtime consume the same canonical argument rules.

Do not alter operator discovery, verification, retry, mutation, or recovery behavior.

### Step 4 - Reconcile lifecycle recommendations

Update:

- `next.mjs`;
- `pr-status.mjs`.

Make `next` fail closed on `main` when it lacks positive remote implementation evidence.

Extend or reconcile `pr status` discovery and decision logic so it can distinguish:

- implementation absent;
- implementation open;
- implementation checks pending;
- implementation checks failing;
- implementation merged but local main stale;
- implementation merged and main synchronized;
- implementation state unavailable;
- implementation state ambiguous;
- completion absent, open, passing, failing, merged, unavailable, or ambiguous.

Prefer a shared pure recommendation model where practical so both commands use the same phase vocabulary and command renderer.

### Step 5 - Preserve package distribution

Update:

- `test/helpers/distribution-fixture.mjs`;
- `test/distribution-contract.test.mjs`.

Ensure the independently installed package contains any new shared runtime module.

Exercise packaged help and non-mutating parser paths from the installed fixture.

Do not change package metadata, version, bin mapping, lockfiles, release configuration, or publication configuration.

### Step 6 - Align maintained documentation

Update current documentation as required:

- root `README.md`;
- package README;
- `docs/OPERATOR_SCRIPTS.md`;
- `docs/PROMPT_TEMPLATES.md`;
- `docs/RELEASE_READINESS_1_0.md`.

Document one canonical invocation surface.

Historical release notes and completed-task evidence must remain unchanged.

Readiness evidence must distinguish:

- confirmed fixed behavior;
- intentionally unsupported forms;
- remaining CLI gaps outside TASK-0083.

### Step 7 - Record task evidence

Create and finalize:

- build report;
- test report;
- review report.

Each report must link to the preceding valid task artifacts and record actual evidence rather than planned claims.

## Planned files

Expected runtime files:

- `tools/forge-validator/src/pr-command-contract.mjs`;
- `tools/forge-validator/src/cli.mjs`;
- `tools/forge-validator/src/implementation-pr.mjs`;
- `tools/forge-validator/src/completion-pr.mjs`;
- `tools/forge-validator/src/merge-pr.mjs`;
- `tools/forge-validator/src/next.mjs`;
- `tools/forge-validator/src/pr-status.mjs`.

`operator-command.mjs` should be changed only when a reusable low-level validation primitive is required and cannot correctly belong to the new shared command-contract module.

Expected tests:

- `tools/forge-validator/test/cli.test.mjs`;
- `tools/forge-validator/test/implementation-pr.test.mjs`;
- `tools/forge-validator/test/create-completion-pr.test.mjs`;
- `tools/forge-validator/test/merge-pr.test.mjs`;
- `tools/forge-validator/test/next.test.mjs`;
- `tools/forge-validator/test/pr-status.test.mjs`;
- `tools/forge-validator/test/operator-help.test.mjs`;
- `tools/forge-validator/test/distribution-contract.test.mjs`;
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`.

Expected documentation:

- `README.md`;
- `tools/forge-validator/README.md`;
- `docs/OPERATOR_SCRIPTS.md`;
- `docs/PROMPT_TEMPLATES.md`;
- `docs/RELEASE_READINESS_1_0.md`.

Lifecycle files and artifacts are limited to the TASK-0083 paths allowed by the task contract.

## Testing strategy

### Argument-contract tests

For each of the four PR operator commands, cover:

- direct runtime help;
- packaged CLI help;
- invocation with separator;
- invocation without separator;
- `--flag value`;
- supported `--flag=value`;
- explicit repository root;
- explicit branch where applicable;
- missing required flag;
- missing value;
- unknown flag;
- duplicate conflicting flag;
- malformed value;
- nonzero failure before mutation.

### Routing tests

Prove:

- correct package-local runtime target;
- correct fixed merge kind;
- correct argument order or equivalent normalized argument structure;
- caller working directory preservation;
- stdout, stderr, and exit-code forwarding;
- no compatibility-script routing.

### Lifecycle tests

Cover at minimum:

- ready-for-PR implementation branch without PR;
- implementation PR pending;
- implementation PR failing;
- implementation PR passing;
- implementation PR merged;
- main without implementation evidence;
- implementation evidence unavailable;
- multiple implementation candidates;
- implementation merged while main is stale;
- implementation merged with synchronized main;
- completion PR missing;
- completion PR pending;
- completion PR failing;
- completion PR passing;
- completion PR merged;
- dirty working tree.

All GitHub behavior must use injected deterministic fakes.

No test may create a real branch, push, pull request, merge, release, or package publication.

### Distribution tests

Prove that the independently installed package:

- contains the shared command-contract runtime;
- renders PR operator help;
- accepts safe non-mutating parser invocations;
- does not resolve repository-local operator scripts.

### Verification order

Run focused tests first for the changed command and recommendation surfaces.

Then run canonical:

    pnpm verify

The final reports must record the actual test inventory and results produced after implementation.

## Acceptance-criteria mapping

- AC-01 through AC-08: shared command contract, router/runtime reconciliation, help generation, parser matrix, and command-rendering tests.
- AC-09 through AC-14: lifecycle evidence model and recommendation tests.
- AC-15: regression evidence proving mutation, branch, verification, retry, and merge behavior remain unchanged.
- AC-16: packaged and direct parser coverage for all four PR operator commands.
- AC-17: implementation and completion lifecycle-state matrix.
- AC-18: installed-package fixture and inventory tests.
- AC-19: maintained documentation and release-readiness evidence.
- AC-20: focused tests and canonical verification.
- AC-21: complete linked Planner, Builder, Tester, and Reviewer artifact chain.

## Risks and mitigations

### Router refactor changes mutation behavior

A routing refactor could accidentally alter runtime arguments.

Mitigation:

- keep mutation logic inside existing runtime modules;
- compare normalized runtime arguments in tests;
- use non-mutating fixtures for end-to-end routing coverage.

### Overly permissive parsing

Passing arbitrary arguments directly to runtimes could expose undocumented forms.

Mitigation:

- use a strict shared command specification;
- reject unknown, missing, malformed, and conflicting flags before mutation.

### Overly strict parsing breaks compatibility

Existing valid separator or equals forms could stop working.

Mitigation:

- inventory current documented forms;
- define compatibility deliberately;
- test both packaged and direct paths.

### False implementation identity

A loose GitHub search could associate the wrong PR with a task.

Mitigation:

- require exact task-linked metadata and branch topology;
- reject ambiguous candidate sets;
- fail closed instead of guessing.

### Completion is still recommended too early

A local-only decision path could bypass remote evidence.

Mitigation:

- make `next` delegate to `pr status` on main;
- centralize completion-readiness rules in a pure tested model.

### Main synchronization is misclassified

A merged PR alone does not prove the operator has the merged implementation locally.

Mitigation:

- compare the relevant merge identity with synchronized main state;
- recommend synchronization when positive alignment is absent.

### Documentation drifts again

Separate examples could diverge after the implementation.

Mitigation:

- use shared command renderers in executable surfaces;
- add documentation-oriented contract assertions for maintained command examples.

## Out-of-scope boundaries

This task will not:

- rename commands;
- change task or artifact schemas;
- change branch naming;
- alter merge method;
- alter retry composition or diagnostics;
- publish a package;
- create a release;
- add a stable JSON output format;
- modify completed-task evidence;
- run live mutation tests.

## Expected outcome

After TASK-0083:

- every documented PR operator flag works through the packaged CLI;
- direct runtimes and the packaged CLI accept the same canonical forms;
- help output and generated commands reflect executable behavior;
- `rulden next` no longer recommends completion merely because the operator is on `main`;
- GitHub-aware guidance recommends completion only after positive implementation-delivery evidence;
- ambiguous and unavailable states fail closed;
- package installation includes all required shared runtime files;
- focused and canonical verification pass without live GitHub mutation.
