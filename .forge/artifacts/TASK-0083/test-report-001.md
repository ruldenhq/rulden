---
schema_version: 1
task_id: TASK-0083
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0083/plan-001.md
  - .forge/artifacts/TASK-0083/build-report-001.md
---

# TASK-0083 Test Report

## Summary

Independent Tester verification passed for TASK-0083.

The implementation aligns packaged CLI routing, direct runtime parsing,
generated help, public documentation, lifecycle command rendering, and
distribution packaging for the four public pull-request mutation commands.

The lifecycle behavior also fails closed until implementation delivery has
been positively established. The current branch being `main` is not treated
as proof that the implementation pull request was merged.

## Tested Scope

The Tester independently examined:

- the TASK-0083 task contract and approved plan;
- the Builder report and artifact dependency chain;
- the exact changed-file inventory;
- allowed and protected file boundaries;
- the canonical PR command contract;
- packaged and direct runtime help parity;
- implementation PR argument parsing;
- completion PR argument parsing;
- merge PR argument parsing;
- optional separator handling;
- separated and equals-form option handling;
- duplicate, unknown, and missing-value failures;
- distribution package inventory;
- installed-style symlink execution;
- independent npm-compatible tarball installation;
- `rulden next` lifecycle recommendations;
- `rulden pr status` implementation-delivery evidence;
- dirty-working-tree mutation blocking;
- unavailable, missing, ambiguous, open, failing, pending, merged, and stale
  pull-request states;
- public documentation parity;
- full canonical repository validation.

## Independent Test Evidence

### Repository and scope

- Branch: `main`.
- Base commit:
  `8fbc4146afc4d3ca0943e6f2a9d7892c6c413cca`.
- Local `main` equals `origin/main`.
- Task status at Tester entry: `in_progress`.
- Task board action at Tester entry: `Run Tester for TASK-0083`.
- Exact changed-file count before this test report: 21.
- Changed-file allowed-scope audit: PASS.
- Protected-file audit: PASS.
- `git diff --check`: PASS.
- CLI executable mode: PASS.

### Artifact chain

- Approved plan metadata: PASS.
- Builder report metadata: PASS.
- Builder report outcome `READY_FOR_TEST`: PASS.
- Builder report references the approved plan: PASS.
- Required Builder report sections: PASS.

### Canonical PR command contract

The shared contract exists for:

- `create-implementation`;
- `merge-implementation`;
- `create-completion`;
- `merge-completion`.

Canonical command rendering passed for all four public commands.

No hard-coded public PR mutation command strings remain under
`tools/forge-validator/src`.

### Help parity

Direct runtime help and routed CLI help are byte-identical for:

- implementation creation;
- completion creation;
- implementation merge;
- completion merge.

All four help routes exit successfully.

### Argument behavior

Independent tests confirm:

- optional leading `--`;
- `--flag value`;
- `--flag=value`;
- explicit implementation branch support;
- canonical completion branch derivation;
- exact merge PR, task, and branch requirements;
- duplicate-option rejection;
- unknown-option rejection;
- missing-value rejection;
- validation before mutation.

The merge runtime retains `--kind` only as an internal packaged-script
argument.

### Lifecycle behavior

Independent tests confirm:

- dirty working trees block remote mutation recommendations;
- non-main `ready_for_pr` tasks can recommend implementation PR creation;
- `main` alone never permits completion guidance;
- `rulden next` delegates implementation-delivery proof to
  `rulden pr status`;
- unavailable implementation evidence fails closed;
- missing implementation evidence fails closed;
- ambiguous implementation evidence fails closed;
- open implementation PRs do not permit completion;
- failing or pending checks do not permit completion;
- stale local or remote `main` does not permit completion;
- completion is recommended only after an exact merged implementation PR is
  identified;
- the implementation merge commit must be contained in synchronized local and
  remote `main`;
- completion PR recommendations are deterministic across their supported
  states.

### Distribution

The distribution fixture contains:

`package/src/pr-command-contract.mjs`

The npm-compatible tarball was installed and executed outside the source
checkout successfully.

Installed-style CLI symlink execution also passed.

## Acceptance Criteria Results

- AC-01: PASS - one canonical contract covers all four public PR commands.
- AC-02: PASS - packaged and direct runtime behavior is aligned.
- AC-03: PASS - implementation creation accepts explicit `--branch`.
- AC-04: PASS - optional separator handling is consistent.
- AC-05: PASS - separated and equals-form values are supported.
- AC-06: PASS - malformed arguments fail before mutation.
- AC-07: PASS - generated help contains supported public forms.
- AC-08: PASS - runtime recommendations use shared command rendering.
- AC-09: PASS - non-main `ready_for_pr` recommends implementation delivery.
- AC-10: PASS - `main` alone does not recommend completion.
- AC-11: PASS - unknown implementation state fails closed.
- AC-12: PASS - merged implementation plus synchronized `main` permits
  completion guidance.
- AC-13: PASS - implementation and completion PR states are deterministic.
- AC-14: PASS - dirty working trees block mutation recommendations.
- AC-15: PASS - public names, branch conventions, merge safety, verification,
  and mutation guarantees remain preserved.
- AC-16: PASS - packaged and direct command routes are tested.
- AC-17: PASS - pre-implementation, open, merged, completion, unavailable, and
  ambiguous states are tested.
- AC-18: PASS - the distribution fixture ships the shared module.
- AC-19: PASS - public documentation matches implemented behavior.
- AC-20: PASS - focused and canonical checks run without live mutation.
- AC-21: PASS - plan, Builder report, and Tester report form a valid artifact
  chain.

## Checks Run

Independent Tester checks completed successfully:

- changed-file scope audit: PASS;
- protected-file audit: PASS;
- artifact-chain audit: PASS;
- canonical PR contract probe: PASS;
- direct and routed help parity: PASS;
- public command duplication audit: PASS;
- distribution module inventory audit: PASS;
- complete affected suite: 182 tests passed, 0 failed;
- canonical validator package suite: 616 tests passed, 0 failed;
- canonical Rulden repository validation: PASS;
- `git diff --check`: PASS;
- `rulden next` Tester recommendation: PASS.

## Mutation and Network Boundary

The Tester checks used deterministic local fixtures and injected command
runners for pull-request state testing.

No live GitHub pull request was created, modified, queried, watched, or merged
by the test suite.

No commit, push, tag, release, publication, deployment, visibility change, or
repository-setting mutation was performed.

## Known Limitations

The following remain outside TASK-0083:

- consistent help handling for non-PR commands;
- complete CLI exit-code taxonomy;
- stable JSON or other machine-readable output;
- repository-wide non-retry diagnostic normalization;
- public repository governance;
- npm publisher authentication and publication;
- public-registry clean-room installation;
- native macOS and Windows validation;
- independent external consumer evidence.

These limitations do not invalidate the bounded TASK-0083 acceptance criteria.

## Tester Result

The tested implementation matches the approved TASK-0083 scope and acceptance
criteria.

No regression, unsafe mutation path, artifact-chain defect, documentation
contradiction, distribution omission, or lifecycle-ordering defect was found
within the tested surface.

The change is ready for independent Reviewer assessment.

## Outcome

PASS
