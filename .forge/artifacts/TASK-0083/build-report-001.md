---
schema_version: 1
task_id: TASK-0083
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0083/plan-001.md
---

# TASK-0083 Build Report

## Summary

Implemented the approved TASK-0083 plan to reconcile the public pull-request
command surface and prevent premature completion recommendations.

The four public PR mutation commands now share one canonical argument contract
across packaged CLI routing, direct runtime parsing, generated help,
documentation, lifecycle recommendations, and distribution packaging.

The lifecycle recommendation model now fails closed when implementation
delivery has not been positively established. Being on `main` is no longer
treated as proof that an implementation pull request was delivered.

## Changed Files

### Lifecycle and artifacts

- `.forge/tasks/TASK-0083.yaml`
- `.forge/artifacts/TASK-0083/plan-001.md`
- `.forge/artifacts/TASK-0083/build-report-001.md`
- `docs/TASKS.md`

### Runtime

- `tools/forge-validator/src/pr-command-contract.mjs`
- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/src/implementation-pr.mjs`
- `tools/forge-validator/src/completion-pr.mjs`
- `tools/forge-validator/src/merge-pr.mjs`
- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/pr-status.mjs`

### Tests and distribution fixture

- `tools/forge-validator/test/cli.test.mjs`
- `tools/forge-validator/test/create-completion-pr.test.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`

### Documentation

- `README.md`
- `tools/forge-validator/README.md`
- `docs/OPERATOR_SCRIPTS.md`
- `docs/PROMPT_TEMPLATES.md`
- `docs/RELEASE_READINESS_1_0.md`

## Implementation Notes

### Canonical PR command contract

Added `pr-command-contract.mjs` as the canonical definition for:

- `rulden pr create-implementation`;
- `rulden pr merge-implementation`;
- `rulden pr create-completion`;
- `rulden pr merge-completion`.

The contract defines:

- packaged runtime script;
- internal runtime prefix arguments;
- accepted value flags;
- required public flags;
- normalized public argument order;
- canonical public command rendering.

The top-level router now identifies and dispatches all four commands through
this contract instead of maintaining conflicting command-specific parsing.

### Argument behavior

All four public commands consistently support:

- an optional `--` separator;
- `--flag value`;
- `--flag=value`;
- deterministic rejection of unknown options;
- deterministic rejection of duplicate options;
- deterministic rejection of missing values;
- validation before any remote mutation.

Implementation creation accepts an explicit `--branch`.

Completion creation accepts an optional `--branch`. When omitted, the runtime
derives `chore/complete-TASK-XXXX`.

Merge commands require the exact pull-request number, task ID, and head branch.

The packaged merge runtime retains `--kind implementation|completion` only as
an internal dispatch detail. It is not exposed as a required public flag.

### Generated help

Top-level and runtime help now render public PR commands from the canonical
contract.

Direct runtime help and routed packaged help match for:

- implementation creation;
- completion creation;
- implementation merge;
- completion merge.

The CLI executable bit was preserved after source modification, and
installed-style symlink execution remains passing.

### Lifecycle sequencing

For a `ready_for_pr` task:

- a dirty working tree blocks remote mutation guidance;
- a non-main task branch can recommend implementation PR creation;
- `main` is not considered implementation-delivery evidence;
- `rulden next` directs a main-branch operator to `rulden pr status`;
- unavailable implementation evidence fails closed;
- missing implementation evidence fails closed;
- ambiguous implementation evidence fails closed;
- an open implementation PR does not permit completion;
- failing or pending checks do not permit completion;
- stale local or remote `main` does not permit completion;
- completion is recommended only after an exact merged implementation PR is
  identified and its merge commit is contained in synchronized local and
  remote `main`.

Completion PR recommendations remain deterministic for missing, open,
pending, failing, passing, merged, unavailable, and ambiguous states.

### Implementation PR identity

Main-branch implementation discovery uses task-specific evidence rather than
the current branch alone.

Matching requires the implementation pull request to have:

- base branch `main`;
- a non-completion head branch;
- TASK-0083-compatible task and plan metadata;
- one unambiguous matching identity.

Merged delivery additionally requires:

- an exact merge commit;
- local `main` equal to `origin/main`;
- the merge commit to be an ancestor of local `main`.

### Distribution

The distribution fixture now includes:

`package/src/pr-command-contract.mjs`

The npm-compatible tarball installation test executes independently of the
source checkout and passes.

### Documentation

The root README, package README, operator documentation, prompt-template
documentation, and authoritative release-readiness record now agree with the
implemented PR argument forms and lifecycle sequencing.

The readiness document distinguishes the closed TASK-0083 PR subset from
broader non-PR help, exit-code, diagnostic, and machine-output work that
remains outside this task.

## Acceptance Criteria Mapping

- AC-01: one canonical contract covers all four public PR mutation commands.
- AC-02: packaged and direct runtime behavior is aligned.
- AC-03: implementation creation supports explicit `--branch`.
- AC-04: the optional separator is handled consistently.
- AC-05: separated and equals value forms are supported.
- AC-06: missing, duplicate, unknown, and valueless arguments fail before
  mutation.
- AC-07: generated help advertises only supported public forms.
- AC-08: public command rendering is shared instead of duplicated across
  runtime recommendation code.
- AC-09: a non-main `ready_for_pr` task recommends implementation delivery.
- AC-10: being on `main` alone never recommends completion.
- AC-11: unknown implementation-delivery state fails closed.
- AC-12: merged implementation evidence plus synchronized `main` permits
  completion guidance.
- AC-13: implementation and completion PR states are deterministic.
- AC-14: dirty working trees block mutation recommendations.
- AC-15: public command names, branch conventions, merge safety, verification,
  and mutation guarantees are preserved.
- AC-16: packaged and direct command paths are covered by tests.
- AC-17: pre-implementation, open, merged, completion, unavailable, and
  ambiguous states are covered.
- AC-18: the distribution fixture contains the new shared runtime module.
- AC-19: public documentation matches implemented syntax and behavior.
- AC-20: focused and canonical checks run without live GitHub mutation.
- AC-21: the approved plan and Builder handoff artifact are linked.

## Checks Run

Builder verification completed successfully:

- JavaScript syntax checks: PASS;
- `git diff --check`: PASS;
- implementation runtime parity suite: 71 tests passed;
- completion runtime parity suite: 102 tests passed;
- merge runtime parity suite: 80 tests passed;
- complete affected TASK-0083 suite: 182 tests passed, 0 failed;
- installed-style CLI symlink execution: PASS;
- npm-compatible tarball installation outside the source checkout: PASS;
- public PR command literal audit under `tools/forge-validator/src`: zero
  remaining hard-coded public mutation commands;
- documentation stale-claim audit: zero matches;
- canonical `pnpm -C tools/forge-validator verify`: 616 tests passed,
  0 failed;
- canonical Rulden repository validation: PASS.

All PR-state tests use injected command runners and deterministic fixtures.
No live GitHub pull request was created, modified, merged, or queried by the
test suite.

## Deviations From Plan

No material deviation from the approved plan was required.

The implementation preserved the existing internal merge runtime and used
`--kind` as a packaged-script detail rather than replacing the merge
architecture.

The broader full-CLI help and exit-code contract was intentionally not
expanded because it is outside TASK-0083.

## Known Limitations

The following remain outside TASK-0083:

- consistent `--help` behavior for every non-PR command;
- a complete CLI exit-code taxonomy;
- stable JSON or other machine-readable output;
- repository-wide non-retry diagnostic normalization;
- GitHub repository governance;
- npm publisher authentication and publication;
- public registry clean-room installation;
- macOS and Windows-native validation;
- independent external consumer evidence.

## Repository State

At Builder handoff:

- branch is `main`;
- local `main` equals `origin/main`;
- base commit is
  `8fbc4146afc4d3ca0943e6f2a9d7892c6c413cca`;
- implementation changes remain uncommitted in the working tree;
- no push, pull request, merge, tag, release, publication, deployment, or
  repository-setting mutation was performed.

## Builder Outcome

The approved implementation is complete, the affected and canonical checks
pass, the public PR contract is internally consistent, and lifecycle
completion recommendations require positive implementation-delivery evidence.

The change is ready for independent Tester validation.

## Outcome

READY_FOR_TEST
