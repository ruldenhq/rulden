---
schema_version: 1
task_id: TASK-0082
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0082 Implementation Plan

## Objective

Harden the completion and merge pull-request operators in two bounded areas:

1. remove confirmed nested retry amplification by assigning exactly one multi-attempt retry owner to each logical operation;
2. ensure retry diagnostics are sanitized, bounded, control-character safe, and still actionable before they reach completion or merge CLI output.

The implementation must preserve all existing fail-closed safety gates and mutation-at-most-once guarantees.

## Confirmed baseline

The current implementation already provides:

- shared synchronous and asynchronous retry helpers in `operator-retry.mjs`;
- transient GitHub failure classification;
- bounded retry configuration with injected sleep dependencies;
- structured exhausted-retry errors;
- completion PR creation recovery after ambiguous mutation results;
- merge recovery after ambiguous merge results;
- an existing `maxAttempts: 1` nested discovery boundary in merge recovery;
- deterministic tests without real network calls or real delays.

The confirmed remaining defects are:

- completion PR rediscovery can own an outer multi-attempt retry while invoking discovery with the same multi-attempt retry options, producing multiplicative read calls;
- retry diagnostics currently expose raw message, command arguments, stdout, and stderr;
- retry diagnostics have no central token redaction, ANSI removal, control-character escaping, per-field limits, or total rendered-size limit.

## Design decisions

### One retry owner per logical operation

Every logical read-only GitHub operation may have at most one retry loop with `maxAttempts > 1`.

When an outer recovery operation owns retries, nested discovery must receive retry options equivalent to:

- `maxAttempts: 1`;
- `delayMs: 0`;
- a no-op sleep implementation.

The nested discovery call must still preserve existing parsing, validation, identity, and error classification behavior.

Mutation commands must never be retried.

### Shared diagnostic boundary

Add `operator-diagnostics.mjs` as the shared runtime boundary for diagnostic normalization and rendering safety.

The module should expose small, testable primitives for:

- converting unknown values to bounded strings;
- removing ANSI escape sequences;
- preserving newline and tab readability while escaping unsafe control characters;
- redacting supported secret patterns;
- truncating individual fields with deterministic markers;
- enforcing a deterministic total diagnostic size;
- sanitizing command arguments independently rather than flattening them before redaction.

`operator-retry.mjs` should use this boundary before constructing or rendering exhausted-retry diagnostics.

Completion and merge renderers should continue delegating structured retry errors to the shared retry renderer instead of implementing separate sanitization policies.

### Redaction scope

At minimum, cover:

- `Authorization: Bearer ...`;
- `Authorization: Basic ...`;
- GitHub token families such as `ghp_`, `github_pat_`, `gho_`, `ghu_`, `ghs_`, and `ghr_`;
- npm token forms such as `npm_...`;
- credential-bearing URLs such as `https://user:password@example.test/...`;
- sensitive assignments including token, password, secret, authorization, api key, and access key variants.

Replacement text must be stable and must never contain the original secret.

### Size limits

Use explicit exported constants for:

- maximum message length;
- maximum command-argument length;
- maximum stdout length;
- maximum stderr length;
- maximum rendered diagnostic length.

Boundary tests must cover:

- one character below the limit;
- exactly at the limit;
- one character above the limit;
- large multiline output;
- redaction before truncation;
- total-output truncation.

## Implementation sequence

### Step 1 - Add diagnostic safety module

Create:

- `tools/forge-validator/src/operator-diagnostics.mjs`;
- `tools/forge-validator/test/operator-diagnostics.test.mjs`.

Implement and test deterministic redaction, ANSI removal, control-character escaping, field truncation, argument sanitization, and total rendering bounds.

No logging framework or public CLI API should be introduced.

### Step 2 - Integrate diagnostics into retry errors

Update `operator-retry.mjs` so that:

- extracted command failure details remain usable for transient classification;
- exhausted retry error details are sanitized before public rendering;
- rendered output contains safe operation, attempt, command, status, mutation-state, and recovery fields;
- the original secret-bearing stdout or stderr cannot appear in rendered output;
- existing non-retryable error identity behavior remains unchanged.

Update `operator-retry.test.mjs` with exact regression coverage.

### Step 3 - Remove completion nested retry amplification

Update the completion PR recovery path so that the outer rediscovery operation is the only multi-attempt owner.

For each outer attempt, nested completion PR discovery must execute at most once.

Add regression tests proving:

- `N` configured rediscovery attempts produce no more than `N` GitHub discovery calls;
- successful delayed visibility does not repeat PR creation;
- ambiguous create failure does not repeat PR creation;
- deterministic failures do not poll or sleep;
- exhausted recovery reports sanitized diagnostics.

### Step 4 - Preserve merge retry ownership

Do not redesign merge recovery.

Retain the existing nested single-attempt discovery boundary and add or strengthen regression evidence proving:

- outer recovery attempts are not multiplied by nested discovery;
- merge executes exactly once;
- transient delayed merged-state visibility retries only read operations;
- deterministic merge failure does not poll;
- exhausted diagnostics are sanitized and bounded.

### Step 5 - Preserve distribution contract

Update the distribution fixture to include:

- `package/src/operator-diagnostics.mjs`.

Run installed-package and tarball inventory tests to ensure the new runtime dependency is included.

Do not change `package.json`, the lockfile, package identity, version, bin mapping, or publication configuration.

### Step 6 - Update readiness evidence

Update `docs/RELEASE_READINESS_1_0.md` only after implementation and tests provide exact evidence.

Record:

- the resolved nested completion retry amplification;
- the single-owner retry rule;
- diagnostic sanitization coverage for retry errors in completion and merge operators;
- exact test evidence;
- the remaining broader CLI parser, help, and non-retry diagnostic work.

Do not claim repository-wide diagnostic sanitization.

## Test strategy

Run focused tests first:

- `operator-diagnostics.test.mjs`;
- `operator-retry.test.mjs`;
- `create-completion-pr.test.mjs`;
- `merge-pr.test.mjs`;
- `distribution-contract.test.mjs`.

Required assertions include:

- exact read-call counts;
- exact mutation-call counts;
- exact sleep-call counts;
- non-retryable failures execute once;
- no real network access;
- no real delays;
- secrets do not appear in rendered output;
- ANSI and unsafe control characters do not survive;
- deterministic truncation markers;
- package tarball contains the new runtime module.

After focused tests, run canonical `pnpm verify`.

## Acceptance-criteria mapping

- AC-01 and AC-02: completion recovery retry-owner implementation and exact call-count tests.
- AC-03: merge recovery single-attempt nested discovery regression tests.
- AC-04: transient and deterministic failure classification tests.
- AC-05: exact completion-create and merge mutation counts.
- AC-06 through AC-10: shared diagnostic module, retry integration, and renderer tests.
- AC-11: existing completion and merge fail-closed suites.
- AC-12: injected runners and sleep functions with no network or delay.
- AC-13: distribution fixture and installed-package tests.
- AC-14: readiness document update with bounded claims.
- AC-15: focused tests and canonical verification.
- AC-16: complete task-specific lifecycle artifact chain.
- AC-17: changed-file and contract review.

## Risks and mitigations

### Over-redaction

A broad pattern could hide ordinary diagnostic text.

Mitigation:

- use explicit token and sensitive-assignment patterns;
- test safe neighboring text;
- preserve field names and structural context.

### Under-redaction

A secret variant could bypass a narrow pattern.

Mitigation:

- cover known GitHub, npm, authorization-header, URL-credential, and sensitive-assignment forms;
- apply redaction to message, command arguments, stdout, stderr, mutation state, and recovery recommendation.

### Truncation removes recovery context

Output limits could remove the actionable recommendation.

Mitigation:

- bound individual untrusted fields first;
- preserve structured trusted headings and recovery fields;
- apply total-size enforcement last with a deterministic marker.

### Retry behavior regression

Changing retry ownership could remove valid recovery behavior.

Mitigation:

- preserve the outer retry count;
- reduce only nested discovery to one attempt;
- assert exact calls, delays, mutations, and final outcomes.

### Distribution omission

A new runtime module could work from the source repository but be absent from the package.

Mitigation:

- update expected tarball inventory;
- run distribution contract tests;
- verify installed-package execution.

## Planned changed files

Runtime:

- `tools/forge-validator/src/operator-diagnostics.mjs`;
- `tools/forge-validator/src/operator-retry.mjs`;
- `tools/forge-validator/src/completion-pr.mjs`;
- `tools/forge-validator/src/merge-pr.mjs`.

Tests:

- `tools/forge-validator/test/operator-diagnostics.test.mjs`;
- `tools/forge-validator/test/operator-retry.test.mjs`;
- `tools/forge-validator/test/create-completion-pr.test.mjs`;
- `tools/forge-validator/test/merge-pr.test.mjs`;
- `tools/forge-validator/test/distribution-contract.test.mjs`;
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`.

Documentation and lifecycle:

- `docs/RELEASE_READINESS_1_0.md`;
- `.forge/tasks/TASK-0082.yaml`;
- `docs/TASKS.md`;
- TASK-0082 lifecycle artifacts.

## Planner outcome

The task contract is sufficiently bounded and the implementation path is concrete.

No contract amendment is required before Builder execution.
