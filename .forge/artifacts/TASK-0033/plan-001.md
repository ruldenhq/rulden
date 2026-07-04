---
schema_version: 1
task_id: TASK-0033
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0033 Plan — Add Forge Prompt CLI Command

## Summary

Add a first-class Forge CLI prompt command that delegates to the existing operator prompt generator.

The goal is to make prompt rendering available through the normal Forge command surface while keeping `scripts/operator/prompt.sh` as the single source of truth for prompt rendering behavior.

Preferred operator usage after this task:

    pnpm -C tools/forge-validator forge prompt builder
    pnpm -C tools/forge-validator forge prompt tester
    pnpm -C tools/forge-validator forge prompt reviewer
    pnpm -C tools/forge-validator forge prompt implementation-pr 68
    pnpm -C tools/forge-validator forge prompt completion-pr 69

The lower-level fallback remains:

    bash scripts/operator/prompt.sh builder
    bash scripts/operator/prompt.sh implementation-pr 68

## Planned Files

Implementation files:

- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/test/cli.test.mjs`

Documentation files:

- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `docs/TASKS.md`

Task/artifact files:

- `.forge/tasks/TASK-0033.yaml`
- `.forge/artifacts/TASK-0033/plan-001.md`
- `.forge/artifacts/TASK-0033/build-report-001.md`
- `.forge/artifacts/TASK-0033/test-report-001.md`
- `.forge/artifacts/TASK-0033/review-report-001.md`

## Implementation Approach

1. Inspect the current Forge CLI implementation in `tools/forge-validator/src/cli.mjs`.

2. Extend the CLI command routing so `prompt` becomes a supported command.

3. The new command should accept:

       forge prompt ROLE [TASK_ID] [PR_NUMBER]
       forge prompt --help
       forge prompt -h
       forge prompt --list

4. The CLI command should delegate to:

       scripts/operator/prompt.sh

   It should not duplicate prompt template rendering logic.

5. The delegation should preserve stdout, stderr, and exit code from the underlying script.

6. The CLI command should resolve the repository root reliably from the CLI package location so it works when invoked from `tools/forge-validator` through pnpm.

7. Existing CLI commands must remain backward compatible.

## CLI Behavior

Expected behavior:

- `forge prompt builder TASK-0033` renders the builder prompt for TASK-0033.
- `forge prompt builder` resolves the active task from `docs/TASKS.md`.
- `forge prompt implementation-pr 68` resolves the active task and uses `68` as PR number.
- `forge prompt --help` shows prompt usage.
- `forge prompt --list` lists supported prompt roles.
- failures from the script are surfaced clearly and return non-zero exit codes.

## Documentation Approach

Update operator documentation so the preferred prompt-rendering interface is the CLI command.

Document examples for:

- explicit task usage
- active-task shorthand
- PR-number shorthand
- help
- list
- lower-level script fallback

The docs should make clear that prompt rendering is read-only and does not create PRs, merge branches, call AI APIs, or mutate repository state.

## Testing Approach

Add CLI tests for:

- command parsing for `prompt`
- `prompt --help`
- `prompt --list`
- explicit task prompt rendering
- active-task shorthand
- PR-number shorthand
- delegated failure behavior
- read-only behavior
- existing command behavior remains unchanged

Run:

    node --test tools/forge-validator/test/cli.test.mjs
    node --test tools/forge-validator/test/prompt-generator.test.mjs
    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator verify

## Acceptance Criteria Mapping

- AC-001: covered by CLI routing and command tests.
- AC-002: covered by delegation to `scripts/operator/prompt.sh`.
- AC-003: covered by explicit task CLI tests.
- AC-004: covered by active-task shorthand CLI tests.
- AC-005: covered by PR-number shorthand CLI tests.
- AC-006: covered by help/list CLI tests and documentation.
- AC-007: covered by delegated failure tests.
- AC-008: covered by unchanged script behavior and prompt-generator tests.
- AC-009: covered by new `cli.test.mjs` cases.
- AC-010: covered by docs updates.
- AC-011: covered by git-status/read-only tests.
- AC-012: covered by Forge verification.

## Out-of-Scope Boundaries

Do not:

- add new prompt roles
- rewrite prompt template content
- replace `scripts/operator/prompt.sh`
- call AI APIs
- create autonomous agent execution
- create, merge, or close PRs from the prompt command
- change Forge lifecycle semantics
- create release notes

## Expected Outcome

TASK-0033 should make prompt rendering feel like a first-class part of Forge while preserving the proven script implementation underneath.

The result should be a cleaner daily operator workflow with no lifecycle behavior changes.
