---
schema_version: 1
task_id: TASK-0043
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0043 Plan — Add Forge PR checks watch command

## Objective

Add a read-only Forge CLI command for watching GitHub pull request checks.

Primary command:

    node tools/forge-validator/src/cli.mjs pr watch -- --pr 89

Future alias:

    forge pr watch -- --pr 89

This task reduces repeated manual usage of:

    gh pr checks <number> --watch
    gh pr checks <number>
    node tools/forge-validator/src/cli.mjs pr status

TASK-0042 exposed this repeated operator step twice: after creating implementation PR and after creating completion PR. The command should make that phase safer and more repeatable.

## Scope Boundary

This is a small operator-quality improvement, not a broad PR automation system.

The command must be read-only. It must not:

- create pull requests;
- merge pull requests;
- edit pull requests;
- push branches;
- delete branches;
- modify local files;
- modify GitHub Actions workflows;
- auto-run merge scripts.

It may call read-only GitHub CLI commands such as:

    gh pr checks <pr> --watch
    gh pr checks <pr>
    gh pr checks <pr> --json name,state,bucket,link
    gh pr view <pr> --json number,title,state,isDraft,mergeable,headRefName,baseRefName,url

## Proposed User Flow

For a PR with checks:

    node tools/forge-validator/src/cli.mjs pr watch -- --pr 89

Expected behavior:

1. Validate `--pr`.
2. Watch GitHub PR checks.
3. Inspect final PR checks.
4. Render a compact Forge-style report.
5. Exit `0` only if checks are passing.
6. Exit non-zero for failed, pending, missing, unavailable, or malformed check data.
7. Print a safe next recommended action.

## CLI Design

Update:

    tools/forge-validator/src/cli.mjs

Add routing so that:

    forge pr watch -- --pr 89

dispatches to:

    tools/forge-validator/src/pr-watch.mjs

Existing commands must remain intact:

    forge pr status
    forge pr
    forge next
    forge status
    forge verify
    forge release status
    forge task ...
    forge artifact ...
    forge prompt ...

Help should work:

    node tools/forge-validator/src/cli.mjs pr watch --help
    node tools/forge-validator/src/cli.mjs pr watch -- --help

## New Module

Add:

    tools/forge-validator/src/pr-watch.mjs

Suggested exported functions:

- `renderHelp()`
- `parsePrWatchArgs(args)`
- `normalizeCheckRows(rows)`
- `summarizeCheckRows(rows)`
- `classifyCheckSummary(summary)`
- `renderPrWatchReport(result)`
- `collectPrWatchStatus(options)`
- `main(rawArgs)`

The exact function names may change during Builder implementation if a cleaner structure emerges, but parsing, classification, collection, and rendering should stay testable as pure units.

## Argument Parsing

Required:

    --pr <number>

Rules:

- Missing `--pr` exits non-zero with a clear error.
- Non-numeric PR number exits non-zero.
- Unknown arguments exit non-zero.
- `--help` exits `0`.

Optional arguments should be avoided unless implementation proves they are needed.

## GitHub CLI Strategy

Use GitHub CLI as the source of truth for PR checks.

Primary watch call:

    gh pr checks <pr> --watch

Then inspect final checks:

    gh pr checks <pr> --json name,state,bucket,link

If JSON mode is unavailable or returns no checks, the command should report the unavailable state clearly.

Optional PR metadata inspection:

    gh pr view <pr> --json number,title,state,isDraft,mergeable,headRefName,baseRefName,url

This metadata should be used for a better report, not for mutation.

## Check Classification

The command should classify final check state as:

- `passing`: all checks passed or skipped where acceptable;
- `failing`: at least one check failed;
- `pending`: at least one check is still pending;
- `missing`: no checks are reported;
- `unavailable`: GitHub CLI could not retrieve usable check data.

Exit codes:

- `0`: passing.
- non-zero: failing, pending, missing, unavailable, invalid args, or GitHub CLI failure.

## Rendering

Report style should match existing Forge CLI commands.

Example passing report:

    Forge PR Checks Watch

    Current state:
    - PR: #89
    - Title: Complete TASK-0042
    - State: OPEN
    - Mergeable: MERGEABLE
    - URL: https://github.com/...

    Checks:
    - Passing: 1
    - Failing: 0
    - Pending: 0
    - Skipped: 0
    - State: passing

    Next recommended action:
    - Checks passed. Inspect `forge pr status` for the next safe operator action.

For failures:

    Next recommended action:
    - Inspect failed checks before merging.

For pending:

    Next recommended action:
    - Wait for PR checks to finish.

For missing or unavailable check data:

    Next recommended action:
    - Inspect GitHub checks manually with `gh pr checks <pr>`.

## Test Plan

Add:

    tools/forge-validator/test/pr-watch.test.mjs

Cover:

- parsing accepts `--pr 89`;
- parsing rejects missing `--pr`;
- parsing rejects invalid PR values;
- parsing rejects unknown args;
- check summary classifies passing checks;
- check summary classifies failing checks;
- check summary classifies pending checks;
- check summary classifies missing checks;
- renderer prints passing state and next action;
- renderer prints failure state and next action;
- collection handles simulated GitHub CLI failures without mutating state.

Update:

    tools/forge-validator/test/cli.test.mjs

Cover:

- `resolveCommand` maps `pr watch`;
- `forge pr watch --help` dispatches successfully.

Update:

    tools/forge-validator/package.json

Only if needed to include the new test file in the explicit test script.

## Validation Plan

During Builder and Tester phases run:

    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator verify
    node tools/forge-validator/src/cli.mjs pr watch --help

If there is an open PR available during Tester phase, optionally run a read-only live smoke:

    node tools/forge-validator/src/cli.mjs pr watch -- --pr <open-pr-number>

Live smoke must not be required for deterministic unit coverage.

## Acceptance Criteria Mapping

- AC-01: CLI routing in `cli.mjs`.
- AC-02: parser requires `--pr`.
- AC-03: implementation uses only read-only GitHub CLI operations and does not write files.
- AC-04: passing checks render passing summary and exit `0`.
- AC-05: failing checks render failure summary and exit non-zero.
- AC-06: pending checks render pending summary and exit non-zero unless watch settles.
- AC-07: missing or unavailable check data is clear and non-zero.
- AC-08: every terminal state renders a safe next action.
- AC-09: unit tests cover parser, classifier, renderer, and CLI routing.
- AC-10: full Forge verification passes.

## Risk Notes

The highest risk is overbuilding. This task should not become a general PR orchestration engine.

The second risk is depending too heavily on live GitHub behavior in tests. Unit tests should use pure functions and injected command runners where possible.

The third risk is ambiguous GitHub CLI output. Prefer JSON output for deterministic parsing after the watch step.
