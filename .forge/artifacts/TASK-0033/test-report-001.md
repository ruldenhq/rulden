---
schema_version: 1
task_id: TASK-0033
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0033/plan-001.md
  - .forge/artifacts/TASK-0033/build-report-001.md
---

# TASK-0033 Test Report — Add Forge Prompt CLI Command

## Summary

PASS.

TASK-0033 was tested against the task contract, CLI behavior, delegated prompt behavior, documentation, read-only behavior, backward compatibility, allowed files, and Forge verification.

## Acceptance Criteria Results

- AC-001: PASS — Forge CLI supports `prompt ROLE [TASK_ID] [PR_NUMBER]`.
- AC-002: PASS — CLI prompt command delegates to `scripts/operator/prompt.sh`.
- AC-003: PASS — CLI explicit task prompt rendering works.
- AC-004: PASS — CLI active-task shorthand works.
- AC-005: PASS — CLI PR-number shorthand works for implementation/completion PR roles.
- AC-006: PASS — CLI prompt help/list behavior is discoverable.
- AC-007: PASS — delegated prompt failures return non-zero and surface clear errors.
- AC-008: PASS — existing script usage remains backward compatible.
- AC-009: PASS — automated CLI tests cover prompt command success and failure behavior.
- AC-010: PASS — documentation explains preferred CLI usage and script fallback.
- AC-011: PASS — prompt rendering through the CLI does not mutate repository state.
- AC-012: PASS — Forge verification passes.

## Commands Run

- `node --check tools/forge-validator/src/cli.mjs`
- `node tools/forge-validator/src/cli.mjs help`
- `node tools/forge-validator/src/cli.mjs prompt --help`
- `node tools/forge-validator/src/cli.mjs prompt help`
- `node tools/forge-validator/src/cli.mjs prompt --list`
- `node tools/forge-validator/src/cli.mjs prompt builder TASK-0033`
- `node tools/forge-validator/src/cli.mjs prompt builder`
- `node tools/forge-validator/src/cli.mjs prompt tester`
- `node tools/forge-validator/src/cli.mjs prompt reviewer`
- `node tools/forge-validator/src/cli.mjs prompt implementation-pr TASK-0033 68`
- `node tools/forge-validator/src/cli.mjs prompt completion-pr TASK-0033 69`
- `node tools/forge-validator/src/cli.mjs prompt implementation-pr 68`
- `node tools/forge-validator/src/cli.mjs prompt completion-pr 69`
- delegated failure checks for unknown role and invalid task id
- `bash scripts/operator/prompt.sh --help`
- `bash scripts/operator/prompt.sh --list`
- `bash scripts/operator/prompt.sh builder TASK-0033`
- `bash scripts/operator/prompt.sh builder`
- `bash scripts/operator/prompt.sh implementation-pr 68`
- `node --test tools/forge-validator/test/cli.test.mjs`
- `node --test tools/forge-validator/test/prompt-generator.test.mjs`
- `pnpm -C tools/forge-validator test`
- `pnpm -C tools/forge-validator verify`
- documentation checks
- read-only git status checks
- allowed_files comparison against `main...HEAD`

## Scope Check

PASS.

The task adds a first-class CLI command for prompt rendering and delegates to the existing prompt generator.

It does not add new prompt roles, rewrite prompt template content, replace the script, call AI APIs, add autonomous execution, create/merge/close PRs from the prompt command, change lifecycle semantics, or create release notes.

## Notes

The direct Node CLI invocation is fully tested.

A local `pnpm exec forge` smoke check was attempted separately because workspace self-bin behavior may vary by pnpm invocation context. The command behavior itself is covered through the CLI entrypoint and package bin metadata.

## Required Checks

PASS.

Forge verification passes.

## Outcome

PASS
