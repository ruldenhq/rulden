---
schema_version: 1
task_id: TASK-0030
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0030/plan-001.md
  - .forge/artifacts/TASK-0030/build-report-001.md
---

# TASK-0030 Test Report — Prompt Generator for Forge Roles

## Summary

PASS.

TASK-0030 was tested against the task contract, acceptance criteria, generator behavior, documentation requirements, allowed files, and Forge verification.

## Acceptance Criteria Results

- AC-001: PASS — `scripts/operator/prompt.sh` exists.
- AC-002: PASS — the generator supports planner, builder, tester, reviewer, recovery, implementation-pr, and completion-pr roles.
- AC-003: PASS — the generator renders existing templates from `.forge/prompts` and prints to stdout without modifying repository files.
- AC-004: PASS — the generator substitutes `TASK_ID`, `TASK_TITLE`, `REPO_PATH`, and `BRANCH_NAME`.
- AC-005: PASS — optional `PR_NUMBER` substitution works.
- AC-006: PASS — unknown roles, invalid task IDs, missing task contracts, and missing templates fail clearly.
- AC-007: PASS — documentation explains usage, arguments, examples, and supported roles.
- AC-008: PASS — the generator does not create PRs, merge branches, call AI APIs, or modify task state.
- AC-009: PASS — shell syntax check passes for `scripts/operator/prompt.sh`.
- AC-010: PASS — Forge verify passes.

## Commands Run

- `bash -n scripts/operator/prompt.sh`
- `bash scripts/operator/prompt.sh planner TASK-0030 777`
- `bash scripts/operator/prompt.sh builder TASK-0030 777`
- `bash scripts/operator/prompt.sh tester TASK-0030 777`
- `bash scripts/operator/prompt.sh reviewer TASK-0030 777`
- `bash scripts/operator/prompt.sh recovery TASK-0030 777`
- `bash scripts/operator/prompt.sh implementation-pr TASK-0030 777`
- `bash scripts/operator/prompt.sh completion-pr TASK-0030 777`
- unknown role failure check
- invalid task ID failure check
- missing task contract failure check
- missing template failure check
- placeholder substitution checks
- working tree mutation checks
- documentation checks
- allowed_files comparison against `main...HEAD`
- `pnpm -C tools/forge-validator verify`

## Scope Check

PASS.

The generator is a local shell helper. It renders prompt text only.

It does not:

- call AI APIs
- run autonomous agents
- create PRs
- merge PRs
- complete tasks
- change validator behavior
- change GitHub Actions
- publish packages
- replace existing prompt templates

## Required Checks

PASS.

Forge verification passes.

## Risks

No blocking risks found.

## Outcome

PASS
