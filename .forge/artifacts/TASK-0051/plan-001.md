---
schema_version: 1
task_id: TASK-0051
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0051 Plan

## Title

Guard implementation PR creation from main

## Problem

During TASK-0050, `forge pr create-implementation` was executed while the repository was on `main`.

The command pushed the local `main` commits directly to `origin/main`, then failed to create an implementation PR because the head branch and base branch were both `main`.

This is unsafe operator behavior.

A Forge operator command must not allow accidental implementation delivery directly through `main`.

## Goal

Make `forge pr create-implementation` safe by preventing accidental direct push from `main`.

The command should fail before any push or remote mutation when it cannot create a valid implementation PR branch.

## Scope

Implement a guard in the implementation PR creation flow.

The guard must prevent this unsafe state:

- current branch is `main`;
- task status is `ready_for_pr`;
- local `main` contains implementation commits;
- command would push `main` to `origin/main`;
- GitHub PR creation would fail because head branch equals base branch.

## Non-Goals

Do not redesign the full PR workflow.

Do not change completion PR behavior.

Do not add release/deploy automation.

Do not rewrite existing completed task artifacts.

Do not introduce force-push recovery logic.

## Expected Behavior

### Safe failure on main

When `forge pr create-implementation` is run from `main`, it must not push.

It should exit non-zero with a clear message explaining that implementation PR creation requires a non-main head branch.

### Existing valid behavior remains

When the command is run from a valid task branch, it should keep the existing behavior.

### Helpful guidance

The error should suggest the safe next action.

The guidance should be explicit enough for an operator to recover without guessing.

## Acceptance Criteria

### AC-01

`forge pr create-implementation` refuses to run from `main` before any push or GitHub PR creation attempt.

### AC-02

The failure message clearly explains that `main` cannot be used as the implementation PR head branch.

### AC-03

The command exits non-zero in the unsafe `main` scenario.

### AC-04

Tests prove that no push command is executed when the unsafe `main` scenario is detected.

### AC-05

Existing valid implementation PR command tests continue to pass.

### AC-06

The Forge help or operator documentation mentions the main-branch guard.

### AC-07

Full Forge Validator verification passes.

## Suggested Files

- tools/forge-validator/src/pr-operator.mjs
- tools/forge-validator/test/operator-help.test.mjs
- tools/forge-validator/test/cli.test.mjs
- docs/OPERATOR_SCRIPTS.md

The exact files may differ after inspecting the current implementation.

## Verification Commands

Focused tests:

    node --test tools/forge-validator/test/cli.test.mjs tools/forge-validator/test/operator-help.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Manual status check:

    node tools/forge-validator/src/cli.mjs status

## Risk

Medium.

This touches PR operator behavior and must avoid breaking normal task-branch PR creation.

The main safety rule is more important than convenience: implementation PR creation must never silently mutate `origin/main`.

## Outcome

READY_FOR_APPROVAL
