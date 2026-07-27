---
schema_version: 1
task_id: TASK-0082
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0082/plan-001.md
---

# TASK-0082 Build Report

## Implementation summary

Implemented the approved retry-composition and diagnostic-output hardening plan.

The implementation establishes one multi-attempt retry owner for each logical completion or merge recovery operation and introduces a shared safety boundary for structured retry diagnostics.

No public CLI command, task schema, workflow contract, package identity, version, release configuration, or mutation command was changed.

## Retry ownership changes

Added `singleAttemptRetryOptions` to the shared retry module.

The helper derives nested read policy with:

- `maxAttempts: 1`;
- `delayMs: 0`;
- a no-op `sleep`;
- preservation of unrelated caller options.

Completion post-create rediscovery now invokes nested completion discovery using this single-attempt policy.

Merge post-merge rediscovery now uses the same shared helper instead of maintaining an inline single-attempt policy.

The outer recovery operations remain the only multi-attempt retry owners.

Pull-request creation and pull-request merge mutations remain outside all retry callbacks and execute at most once.

## Diagnostic safety implementation

Added `operator-diagnostics.mjs` as a pure, deterministic runtime module.

The module provides:

- diagnostic string normalization;
- CRLF and CR conversion to LF;
- ANSI CSI removal;
- ANSI OSC and terminal-title removal;
- common escape-sequence removal;
- visible escaping of unsafe C0 and DEL control characters;
- bearer authorization redaction;
- basic authorization redaction;
- GitHub token-family redaction;
- npm token redaction;
- credential-bearing URL redaction;
- sensitive flag redaction;
- sensitive assignment redaction;
- command-argument-aware redaction;
- deterministic per-field truncation;
- deterministic total rendered-output truncation.

The stable redaction marker is:

`[REDACTED]`

Current limits are:

- command: 512 characters;
- command argument: 512 characters;
- ordinary structured text field: 2,048 characters;
- stdout: 4,096 characters;
- stderr: 4,096 characters;
- rendered retry diagnostic: 12,288 characters.

Redaction and control-character sanitation occur before truncation.

## Retry classification preservation

Transient classification continues to use complete failure evidence before public diagnostic truncation.

Classification input now receives ANSI removal and line-ending normalization first.

This prevents terminal styling from hiding otherwise valid transient evidence such as `HTTP 503`, while preserving fail-fast handling for authentication failures such as `HTTP 401`.

Non-GitHub command failures remain non-retryable.

## Changed files

### Runtime

- `tools/forge-validator/src/operator-diagnostics.mjs`
- `tools/forge-validator/src/operator-retry.mjs`
- `tools/forge-validator/src/completion-pr.mjs`
- `tools/forge-validator/src/merge-pr.mjs`

### Tests

- `tools/forge-validator/test/operator-diagnostics.test.mjs`
- `tools/forge-validator/test/operator-retry.test.mjs`
- `tools/forge-validator/test/create-completion-pr.test.mjs`
- `tools/forge-validator/test/merge-pr.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`

### Documentation and lifecycle

- `docs/RELEASE_READINESS_1_0.md`
- `docs/TASKS.md`
- `.forge/tasks/TASK-0082.yaml`
- `.forge/artifacts/TASK-0082/plan-001.md`
- `.forge/artifacts/TASK-0082/build-report-001.md`

`distribution-contract.test.mjs` required no source modification because its existing installed-package assertion consumes the exact inventory exported by the updated distribution fixture.

## Retry call-count evidence

Completion delayed-visibility regression evidence proves:

- one initial discovery;
- two post-create recovery discoveries;
- three total discovery calls;
- one pull-request creation mutation;
- one outer retry delay;
- nested recovery discovery receives `maxAttempts: 1`;
- nested recovery discovery receives `delayMs: 0`;
- nested sleep is a no-op.

Completion deterministic-create failure proves:

- one create mutation;
- one post-failure read;
- no outer retry delay;
- deterministic authentication failure remains fail-fast.

Merge delayed-visibility and ambiguous-result evidence proves:

- one initial PR read;
- two post-merge recovery reads;
- three total PR reads;
- one merge mutation;
- one outer retry delay;
- every nested recovery read receives `maxAttempts: 1`;
- nested retry delay is disabled.

Merge deterministic failure proves:

- one merge mutation;
- no post-failure polling loop;
- no retry delay;
- no synchronization of main.

## Diagnostic test evidence

Diagnostic tests cover:

- clean readable text;
- CRLF and CR normalization;
- ANSI CSI removal;
- ANSI OSC removal;
- terminal-title removal;
- unsafe control-character escaping;
- bearer and basic authorization redaction;
- GitHub token redaction;
- npm token redaction;
- credential-bearing URL redaction;
- sensitive assignments;
- split secret command arguments;
- deterministic field truncation;
- deterministic total output bounds;
- structured detail sanitation;
- absence of original secret values;
- ANSI-wrapped transient classification;
- ANSI-wrapped authentication fail-fast classification.

Structured exhausted-retry details and rendered output are both checked for secret absence.

## Distribution evidence

The exact package inventory now includes:

`package/src/operator-diagnostics.mjs`

The distribution contract installed an npm-compatible tarball outside the source checkout and executed the installed package successfully.

This proves that completion, merge, and retry modules do not depend on an unshipped source-checkout file.

## Acceptance criteria mapping

- AC-01: completion recovery has one multi-attempt retry owner.
- AC-02: completion nested discovery is capped at one attempt.
- AC-03: merge nested discovery retains the single-attempt boundary through the shared helper.
- AC-04: transient failures retry and deterministic failures remain fail-fast.
- AC-05: completion creation and merge mutations execute at most once.
- AC-06: one shared diagnostic module is used by retry errors.
- AC-07: authorization, token, credential URL, flag, and assignment secrets are redacted.
- AC-08: ANSI and unsafe control-character handling is deterministic.
- AC-09: per-field and total output limits are explicit and tested.
- AC-10: operation, attempts, status, mutation state, and recovery guidance remain actionable.
- AC-11: existing completion and merge fail-closed behavior remains passing.
- AC-12: focused tests use injected runners and sleep implementations without real GitHub access or real delays.
- AC-13: the package inventory includes the new runtime dependency and installed-package verification passes.
- AC-14: the authoritative readiness document records bounded implementation evidence.
- AC-15: focused tests and canonical verification pass.
- AC-16: plan and build-report lifecycle artifacts are present and finalized.
- AC-17: no protected CLI, package, lockfile, workflow, schema, release, or completed-task surface was modified.

## Checks run

Builder checks completed successfully:

- JavaScript syntax checks: PASS;
- `git diff --check`: PASS;
- diagnostic and retry unit tests: PASS;
- completion and merge recovery tests: PASS;
- distribution contract installation test: PASS;
- combined focused suite: 85 tests, 85 passing, 0 failing;
- canonical `pnpm verify`: 604 tests, 604 passing, 0 failing;
- Rulden contract validation: PASS.

## Known limitations

The diagnostic safety boundary is intentionally limited to structured retry diagnostics used by completion and merge operator workflows.

The following remain outside TASK-0082:

- repository-wide logging sanitation;
- unrelated non-retry CLI errors;
- help and parser parity;
- CLI exit-code normalization;
- machine-readable output contracts;
- `next` and `pr status` recommendation unification;
- npm publication;
- GitHub repository governance;
- operating-system compatibility certification.

Those items remain assigned to later readiness tasks.

## Post-review correction

Reviewer adversarial probing found that total rendered-output truncation could remove the classification, mutation-state, and recovery fields when command arguments, stdout, and stderr simultaneously consumed the diagnostic budget.

The renderer was corrected so that:

- mandatory actionable fields are emitted before stdout and stderr;
- command plus arguments have one bounded rendered budget;
- message, operation, cause code, classification, mutation state, and recovery recommendation have explicit rendered limits;
- stdout and stderr may consume only the remaining total-output budget;
- adversarial total-output truncation preserves every AC-10 actionable field.

Post-correction evidence:

- retry-specific suite: 15 tests, 15 passing, 0 failing;
- complete focused suite: 85 tests, 85 passing, 0 failing;
- canonical verification: 604 tests, 604 passing, 0 failing;
- Rulden contract validation: PASS;
- adversarial actionable-output probe: PASS.

## Builder outcome

The implementation matches the approved plan, focused and canonical checks pass, mutations remain at most once, and no contract expansion is required.

The change is ready for independent Tester execution.
