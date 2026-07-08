---
schema_version: 1
task_id: TASK-0053
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan

## Summary

Unify compact verification output across operator workflows.

TASK-0052 introduced compact verification helpers and proved them in PR creation workflows. TASK-0053 extends that standard across the remaining operator workflows so terminal/chat output stays readable everywhere while full logs remain available in `/tmp`.

## Problem

Operator workflows still have two verification styles:

1. new compact verification output from `forge_run_compact_verify`;
2. older `forge_run_verify_summary` output.

This creates inconsistent UX and leaves some high-noise scripts less readable than the new PR creation flow.

## Goals

- Use one compact verification output standard across operator workflows.
- Preserve full logs in deterministic `/tmp/forge-...-verify.log` files.
- Keep stdout concise:
  - full log path;
  - verify exit code;
  - Node test summary;
  - Forge contract validation result;
  - useful failure tail.
- Avoid regressions around heredoc command substitution and markdown-only fake helper calls.
- Keep all existing operator scripts shell-valid.
- Keep full Forge verification passing.

## Non-goals

- Do not redesign the full operator CLI.
- Do not change task lifecycle semantics.
- Do not change PR merge strategy.
- Do not introduce external dependencies.
- Do not remove existing artifacts from previous tasks.

## Target Files

Likely implementation targets:

- `scripts/operator/lib.sh`
- `scripts/operator/check-pr.sh`
- `scripts/operator/check-state.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/post-task-check.sh`
- `tools/forge-validator/test/operator-compact-output.test.mjs`
- `docs/OPERATOR_SCRIPTS.md`

## Implementation Strategy

### Step 1: Inspect current verification usage

Find every operator workflow that calls:

- `forge_run_verify_summary`
- `forge_run_compact_verify`
- direct `pnpm -C tools/forge-validator verify`

### Step 2: Normalize helper design

Prefer one of these approaches:

1. replace remaining `forge_run_verify_summary` calls with `forge_run_compact_verify`; or
2. make `forge_run_verify_summary` a compatibility wrapper around `forge_run_compact_verify`.

The final code should avoid duplicated verification-summary logic.

### Step 3: Update remaining operator workflows

Apply compact verification to:

- PR status/check workflows where appropriate;
- implementation merge workflow;
- completion merge workflow;
- post-task check workflow.

Each workflow should use deterministic log paths.

### Step 4: Strengthen regression tests

Add tests that verify:

- all high-noise operator workflows use compact verification;
- no direct full verify calls exist in operator scripts unless explicitly justified;
- old summary helper is either removed or wraps compact helper;
- compact verification log paths are deterministic;
- PR body log paths do not use shell command substitution backticks;
- compact helper calls are executable shell code, not markdown-only text.

### Step 5: Update docs

Document that compact output is the standard for operator verification.

Include examples of expected output:

- `Full log: /tmp/forge-...-verify.log`
- `VERIFY_EXIT=0`
- `ℹ tests ...`
- `ℹ pass ...`
- `ℹ fail 0`
- `Forge contract validation passed.`

## Acceptance Criteria

### AC-01

All high-noise operator scripts use compact verification output directly or through a compatibility wrapper.

### AC-02

There is no duplicated verification-summary implementation between old and new helpers.

### AC-03

Full verification logs are preserved in deterministic `/tmp/forge-...-verify.log` paths.

### AC-04

Operator stdout remains concise and includes log path, exit code, test counts, and Forge contract validation result.

### AC-05

Failure output includes a useful bounded tail of the full log.

### AC-06

Regression tests prevent markdown-only fake helper integration.

### AC-07

Regression tests prevent shell command substitution backticks around generated `/tmp/forge-...-verify.log` PR body paths.

### AC-08

All operator scripts pass `bash -n`.

### AC-09

Focused operator tests pass.

### AC-10

Full Forge verification passes.

## Validation Commands

Static inspection:

    grep -R -n "forge_run_verify_summary\|forge_run_compact_verify\|pnpm -C tools/forge-validator verify" scripts/operator/*.sh

Shell syntax:

    bash -n scripts/operator/*.sh

Focused tests:

    node --test tools/forge-validator/test/operator-compact-output.test.mjs tools/forge-validator/test/operator-help.test.mjs tools/forge-validator/test/operator-runner.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

## Risks

### Risk 1: changing merge workflows could break task completion flow

Mitigation:

- keep changes narrow;
- test merge scripts statically;
- preserve existing command ordering.

### Risk 2: heredoc shell substitution regressions

Mitigation:

- keep existing backtick regression test;
- avoid unescaped markdown backticks around shell-expanded `/tmp` paths inside unquoted heredocs.

### Risk 3: accidental weakening of verification

Mitigation:

- compact helper must still run full `pnpm -C tools/forge-validator verify`;
- full logs must be preserved;
- full Forge verification must pass.

## Expected Outcome

After TASK-0053, operator workflows have one consistent compact verification UX, making terminal-driven development cleaner and safer.
