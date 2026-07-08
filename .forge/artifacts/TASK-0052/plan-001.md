---
schema_version: 1
task_id: TASK-0052
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0052 Plan

## Title

Add compact verification output for operator workflows

## Problem

Forge operator workflows currently print full verification output directly to the terminal.

The full verification output is large because it includes hundreds of test result lines. In terminal-driven development and chat-driven operation, this makes the important final status easy to lose or truncate.

During TASK-0051, full verification output repeatedly exceeded the useful visible output area. The workaround was to manually redirect logs to `/tmp` and print only exit codes, summaries, and log tails.

That workaround should become a reusable Forge operator capability.

## Goal

Add reusable compact verification/reporting output for Forge operator workflows.

Operator flows should be able to preserve full logs in a file while printing concise terminal output containing only the decision-critical information.

## Non-Goals

This task does not redesign the full Forge workflow.

This task does not remove verbose verification.

This task does not change the underlying test suite or contract validation rules.

This task does not introduce external logging services.

## Scope

Investigate the current operator scripts and Forge CLI helpers used by:

- implementation PR creation
- implementation PR merge
- completion PR creation
- completion PR merge
- post-task check

Add or improve a reusable helper for compact command execution and verification summaries.

Prefer a small shell helper in `scripts/operator/lib.sh` if that matches the current architecture.

## Proposed Behavior

A compact verification helper should:

1. Run the full verification command.
2. Save complete stdout/stderr to a log file.
3. Print the log path.
4. Print the command exit code.
5. Print a concise test summary when Node test output is present.
6. Print Forge contract validation status when present.
7. Print a small tail of the log only when useful.
8. Return the original command exit code.

The compact terminal output should be enough for an operator to decide the next action without reading the full log.

## Expected Output Shape

Example shape:

    == Verify main ==
    Full log: /tmp/forge-operator-verify-main.log
    VERIFY_EXIT=0
    tests=367
    pass=367
    fail=0
    Forge contract validation passed.

For a failing command, the helper should show:

- non-zero exit code;
- log path;
- concise failure indicators;
- useful log tail.

## Acceptance Criteria

### AC-01

A reusable compact command or verification helper exists.

### AC-02

The helper writes full logs to a deterministic log path under `/tmp` or the existing Forge operator temp/log location.

### AC-03

The helper prints a concise summary including exit code and log path.

### AC-04

When verification output includes Node test summary lines, compact output includes test, pass, and fail counts.

### AC-05

When Forge contract validation passes or fails, compact output includes that contract result.

### AC-06

At least one high-noise operator workflow uses the compact helper.

Preferred target: implementation PR creation or merge flow, because those currently run full verification.

### AC-07

Existing verbose behavior remains available or existing scripts remain backward compatible.

### AC-08

Tests cover compact summary behavior.

### AC-09

Documentation explains compact operator output and where full logs are stored.

### AC-10

Full Forge verification passes.

## Implementation Notes

Start by inspecting:

- `scripts/operator/lib.sh`
- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/post-task-check.sh`
- `tools/forge-validator/test/operator-help.test.mjs`
- `tools/forge-validator/test/operator-runner.test.mjs`
- any existing tests for operator scripts or helper behavior

Prefer minimal, testable changes.

Avoid making this task too broad. The first version can compact the most important verify calls and document the convention.

## Test Plan

Run focused tests for operator helpers and CLI/operator script behavior.

Run full verification:

    pnpm -C tools/forge-validator verify

Add or update tests to prove compact summaries preserve important information while keeping terminal output concise.

## Risks

The main risk is overengineering the helper.

Mitigation: implement the smallest reusable helper that solves the observed TASK-0051 output truncation problem.

Another risk is hiding useful debugging details.

Mitigation: always print the full log path and show useful tail output on failures.

## Outcome

READY_FOR_APPROVAL
