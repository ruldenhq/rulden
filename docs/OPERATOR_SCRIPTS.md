# Rulden Operator Scripts

## Canonical operator surface

Use the Rulden CLI as the primary operator interface:

    rulden next
    rulden pr status
    rulden pr watch -- --pr PR_NUMBER
    rulden pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation" --branch task/TASK-XXXX-branch-name
    rulden pr merge-implementation -- --pr PR_NUMBER --id TASK-XXXX --branch task/TASK-XXXX-branch-name
    rulden pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX
    rulden pr merge-completion -- --pr PR_NUMBER --id TASK-XXXX --branch chore/complete-TASK-XXXX
    rulden prompt ROLE [TASK_ID] [PR_NUMBER]
    rulden task check -- --id TASK-XXXX

The raw `bash scripts/operator/...` scripts remain available as compatibility/fallback entrypoints. They are not the preferred operator surface for new workflow instructions.

For all four PR mutation commands, the `--` separator is optional and value options accept both `--flag value` and `--flag=value`. Creation commands accept an optional explicit branch. Completion creation derives `chore/complete-TASK-XXXX` when `--branch` is omitted. Merge commands require the exact PR number, task ID, and branch.

A `ready_for_pr` task on a non-main branch can proceed toward implementation PR creation. A `ready_for_pr` task on `main` must first be inspected with `rulden pr status`; branch location alone is not delivery evidence. Completion actions are exposed only after a merged implementation PR has been positively identified and local `main` matches `origin/main`. Dirty working trees block remote mutation recommendations.


This document describes the local operator scripts used to reduce repeated copy-paste shell commands during Rulden tasks.

The scripts are intentionally small bash helpers. They do not replace Rulden Validator, GitHub CLI, or the human approval flow.

## Prerequisites

Run scripts from anywhere inside the repository. They use `git rev-parse --show-toplevel` to find the repo root.

Required tools:

- Git
- GitHub CLI (`gh`)
- pnpm
- bash

You must already be authenticated with GitHub CLI when using PR scripts.

## Script List

| Script | Purpose |
| --- | --- |
| `scripts/operator/check-state.sh` | Inspect local Rulden state and run verify. |
| `scripts/operator/create-implementation-pr.sh` | Push the task branch and create or reuse an implementation PR. Refuses to run from `main`; use a non-main task branch. |
| `scripts/operator/check-pr.sh` | Inspect an implementation PR and check CI without merging. |
| `scripts/operator/merge-implementation-pr.sh` | Merge an implementation PR and verify `main`. |
| `scripts/operator/create-completion-pr.sh` | Complete a task after implementation merge and open a completion PR. |
| `scripts/operator/check-completion-pr.sh` | Inspect a completion PR and check CI without merging. |
| `scripts/operator/merge-completion-pr.sh` | Merge a completion PR and verify the task is completed on `main`. |
| `scripts/operator/post-task-check.sh` | Run final cleanup and status checks after a completed task. |
| `scripts/operator/lib.sh` | Shared helper functions used by the scripts. |

## Normal Flow

After Builder, Tester, and Reviewer have completed and the task is `ready_for_pr`, use:

`bash scripts/operator/check-state.sh TASK-0027`

Then create the implementation PR:

`bash scripts/operator/create-implementation-pr.sh TASK-0027 "TASK-0027: Add local operator scripts"`

Check PR CI:

`bash scripts/operator/check-pr.sh 58`

Merge implementation PR only when the PR is clean and CI is green:

`bash scripts/operator/merge-implementation-pr.sh 58 TASK-0027`

Then create the completion PR:

`bash scripts/operator/create-completion-pr.sh TASK-0027`

Check completion PR CI:

`bash scripts/operator/check-completion-pr.sh 59`

Merge completion PR:

`bash scripts/operator/merge-completion-pr.sh 59 TASK-0027`

Finally run:

`bash scripts/operator/post-task-check.sh TASK-0027`

## Safety Model

The scripts separate check actions from merge actions.

Checking a PR does not merge it.

Creating a PR does not merge it.

Merging only happens when the operator explicitly runs a script whose name begins with `merge-`.

## Limitations

These are local helper scripts, not a full public CLI.

They do not add autonomous AI execution, OpenAI API integration, a SaaS dashboard, npm publishing, or automatic task implementation.

They are designed for personal operator workflow first.

## Troubleshooting

If a script fails after partially changing task status, inspect:

`git status --short --branch`

Then run:

`pnpm -C tools/forge-validator run status`

and recover by completing the missing artifact or commit for that stage.

Prefer fixing the actual state instead of resetting unless you understand exactly what changed.

## Completion Precondition: Canonical ready_for_pr Board Format

Before running:

    bash scripts/operator/create-completion-pr.sh TASK-XXXX

the task must already be merged to `main` and `docs/TASKS.md` must show the canonical `ready_for_pr` board format expected by `complete-task.mjs`.

Expected `Now` line:

    - [ ] `TASK-XXXX` — Task title (`ready_for_pr`).

Expected `Next` line:

    - [ ] Prepare PR for `TASK-XXXX`.

If the board says something similar but different, for example `Create implementation PR for TASK-XXXX`, the completion command can fail with:

    docs/TASKS.md does not show TASK-XXXX as the active ready_for_pr task.

Recovery should be minimal: correct the board format, verify, then rerun the completion flow. Do not mark the task completed manually unless you are intentionally performing a controlled recovery.

## Prompt Generator Helper

`scripts/operator/prompt.sh` renders copy-ready Rulden role prompts from `.forge/prompts/`.

Usage:

    bash scripts/operator/prompt.sh ROLE TASK_ID [PR_NUMBER]

The raw shell examples below are compatibility/fallback examples. Prefer the Rulden CLI commands above for normal operation.

Examples:

    bash scripts/operator/prompt.sh builder TASK-0030
    bash scripts/operator/prompt.sh reviewer TASK-0030
    bash scripts/operator/prompt.sh implementation-pr TASK-0030 62
    bash scripts/operator/prompt.sh completion-pr TASK-0030 63

Supported roles:

- `planner`
- `builder`
- `tester`
- `reviewer`
- `recovery`
- `implementation-pr`
- `completion-pr`

The helper prints to stdout only. It does not modify files, create PRs, merge PRs, call AI APIs, or change task state.

## Prompt generator UX

Use the prompt generator to render Rulden role prompts from local templates.

Help and role discovery:

    bash scripts/operator/prompt.sh --help
    bash scripts/operator/prompt.sh -h
    bash scripts/operator/prompt.sh --list

Explicit task usage:

    bash scripts/operator/prompt.sh planner TASK-0032
    bash scripts/operator/prompt.sh builder TASK-0032
    bash scripts/operator/prompt.sh tester TASK-0032
    bash scripts/operator/prompt.sh reviewer TASK-0032
    bash scripts/operator/prompt.sh recovery TASK-0032

PR prompt usage:

    bash scripts/operator/prompt.sh implementation-pr TASK-0032 66
    bash scripts/operator/prompt.sh completion-pr TASK-0032 67

Active-task shorthand:

    bash scripts/operator/prompt.sh builder
    bash scripts/operator/prompt.sh tester
    baspts/operator/prompt.sh reviewer

Active-task shorthand reads the active task from the `## Now` section in `docs/TASKS.md`. It is intentionally conservative: if there is no active task or the board is ambiguous, the script fails and asks for an explicit task id.

The prompt generator prints to stdout only. It does not create PRs, merge branches, call AI APIs, or mutate repository state.

<!-- TASK-0033-FORGE-PROMPT-CLI:START -->
## Rulden prompt CLI command

Use the Rulden CLI prompt command as the preferred operator interface:

    rulden prompt builder
    rulden prompt tester
    rulden prompt reviewer
    rulden prompt implementation-pr 68
    rulden prompt completion-pr 69

From the repository, the same command can be run through pnpm exec:

    pnpm -C tools/forge-validator exec rulden prompt builder
    pnpm -C tools/forge-validator exec rulden prompt implementation-pr 68

Help and role discovery:

    rulden prompt --help
    rulden prompt --list

The command is read-only. It renders prompt text only.

It does not create PRs, merge branches, call AI APIs, complete tasks, or mutate repository state.

Lower-level fallback:

    bash scripts/operator/prompt.sh builder
    bash scripts/operator/prompt.sh implementation-pr 68
<!-- TASK-0033-FORGE-PROMPT-CLI:END -->

## Safe Local Runner Commands

Prefer the Rulden CLI runner commands for repeated local inspection and verification flows.

Recommended commands:

    rulden run inspect -- --id TASK-XXXX
    rulden run verify -- --id TASK-XXXX

Local fallback:

    node tools/forge-validator/src/cli.mjs run inspect -- --id TASK-XXXX
    node tools/forge-validator/src/cli.mjs run verify -- --id TASK-XXXX

These commands are local-only. They do not create branches, commits, pushes, pull requests, merges, releases, or deployments.

Use `rulden run inspect` when you need a short, repeatable state snapshot instead of copying a larger manual sanity-check block.

Use `rulden run verify` when you need a short verification command that records before/after state, prints a log path, and exits with the real verification status.

### Implementation PR main-branch guard

`rulden pr create-implementation` / `scripts/operator/create-implementation-pr.sh` refuses to run from `main`.

Implementation PRs must use a non-main task branch as the head branch. This prevents accidental direct pushes of implementation commits to `origin/main` before a pull request exists.


### Compact operator verification output

Operator workflows use compact verification output for high-noise verification steps.

The full `pnpm -C tools/forge-validator verify` output is preserved in a deterministic `/tmp/rulden-...-verify.log` file, while stdout prints only the log path, exit code, test summary, and Rulden contract validation result.

This keeps chat-driven and terminal-driven operation readable without losing the full debug log.

### Unified compact verification standard

Compact verification is now the standard verification output for operator workflows.

High-noise operator scripts should use `forge_run_compact_verify` instead of printing raw `pnpm -C tools/forge-validator verify` output or duplicating summary extraction logic.

Expected stdout shape:

    Full log: /tmp/rulden-...-verify.log
    VERIFY_EXIT=0
    ℹ tests ...
    ℹ pass ...
    ℹ fail 0
    Rulden contract validation passed.

The full log remains available in `/tmp/rulden-...-verify.log` for debugging.

Compact verification log paths should follow this shape:

    /tmp/rulden-${TASK_ID:-operator}-...-verify.log

This keeps task-aware workflows task-scoped while preserving an `operator` fallback.
