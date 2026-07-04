---
schema_version: 1
task_id: TASK-0031
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0031/plan-001.md
  - .forge/artifacts/TASK-0031/build-report-001.md
---

# TASK-0031 Test Report — Automated Tests for Prompt Generator

## Summary

PASS.

TASK-0031 was tested against the task contract, acceptance criteria, automated test behavior, package script wiring, allowed files, and Forge verification.

## Acceptance Criteria Results

- AC-001: PASS — a new automated test file exists at `tools/forge-validator/test/prompt-generator.test.mjs`.
- AC-002: PASS — `tools/forge-validator/package.json` runs `./test/prompt-generator.test.mjs` in the existing test command.
- AC-003: PASS — the tests verify shell syntax validation for `scripts/operator/prompt.sh`.
- AC-004: PASS — the tests verify planner, builder, tester, reviewer, recovery, implementation-pr, and completion-pr render successfully.
- AC-005: PASS — the tests verify `TASK_ID`, `TASK_TITLE`, `REPO_PATH`, `BRANCH_NAME`, and `PR_NUMBER` substitution.
- AC-006: PASS — the tests verify unresolved common placeholders are absent.
- AC-007: PASS — the tests verify unknown roles fail clearly.
- AC-008: PASS — the tests verify invalid task IDs fail clearly.
- AC-009: PASS — the tests verify missing task contracts fail clearly.
- AC-010: PASS — the tests verify missing templates fail clearly.
- AC-011: PASS — the tests verify prompt rendering does not modify the working tree.
- AC-012: PASS — Forge verify passes with the new tests included.

## Commands Run

- `node --test tools/forge-validator/test/prompt-generator.test.mjs`
- `pnpm -C tools/forge-validator test`
- `pnpm -C tools/forge-validator verify`
- package script check for `./test/prompt-generator.test.mjs`
- test file content checks
- artifact outcome checks
- working tree mutation check
- allowed_files comparison against `main...HEAD`

## Scope Check

PASS.

The task only adds automated test coverage and wires it into the existing validator test command.

It does not add new prompt generator features, redesign prompt templates, call AI APIs, add autonomous behavior, change GitHub Actions behavior, publish packages, or create release notes.

## Required Checks

PASS.

Forge verification passes.

## Risks

No blocking risks found.

## Outcome

PASS
