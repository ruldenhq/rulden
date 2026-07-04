---
schema_version: 1
task_id: TASK-0033
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0033/plan-001.md
  - .forge/artifacts/TASK-0033/build-report-001.md
  - .forge/artifacts/TASK-0033/test-report-001.md
---

# TASK-0033 Review Report — Add Forge Prompt CLI Command

## Summary

ACCEPT.

TASK-0033 is ready for implementation PR.

## Decision

The Forge prompt CLI command is accepted.

The implementation adds a first-class CLI route for prompt rendering while keeping `scripts/operator/prompt.sh` as the source of truth.

## Review Findings

PASS.

The implementation:

- exposes `forge prompt ROLE [TASK_ID] [PR_NUMBER]`
- exposes `forge prompt --help`
- exposes `forge prompt --list`
- delegates prompt rendering to `scripts/operator/prompt.sh`
- preserves explicit task prompt rendering
- preserves active-task shorthand
- preserves PR-number shorthand for PR roles
- surfaces delegated prompt failures with non-zero exit codes
- keeps prompt rendering read-only
- keeps lower-level script usage backward compatible
- updates CLI tests
- updates operator documentation

## Acceptance Criteria

AC-001 through AC-012: ACCEPT.

## Required Checks

PASS.

Forge verification passes.

## Scope Review

PASS.

The task stays within scope.

It does not add prompt roles, rewrite prompt templates, replace the prompt script, call AI APIs, create autonomous execution, create or merge PRs from the prompt command, change lifecycle semantics, or create release notes.

## Notes

The local `pnpm exec forge` smoke check may vary by pnpm self-bin invocation context, but the CLI entrypoint and package bin metadata are present and the command behavior is covered through direct CLI execution and automated tests.

## Outcome

ACCEPT
