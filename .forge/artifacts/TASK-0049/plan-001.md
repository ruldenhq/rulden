---
schema_version: 1
task_id: TASK-0049
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0049 Plan — Add Forge guidance to compatibility script help

## Summary

TASK-0049 updates the legacy compatibility script help surface so raw `bash scripts/operator/...` entrypoints no longer look like the primary operator interface.

The scripts remain available and executable for compatibility. The change is guidance-only: make `forge ...` the canonical recommendation, and clearly label raw shell scripts as compatibility/fallback entrypoints.

## Problem

The active Forge recommendation and prompt-template surfaces now use first-class Forge commands.

However, compatibility scripts still expose raw shell usage in help output, for example:

- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/check-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/check-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/post-task-check.sh`
- `scripts/operator/prompt.sh`

This is not a functional bug. The scripts are intentionally preserved. But it is UX debt: users reading script help can still infer that raw scripts are the preferred interface.

## Goal

Make the canonical path explicit:

- `forge pr ...` for PR operations.
- `forge prompt ...` for prompt rendering.
- `forge task check ...` for post-task checks.
- `bash scripts/operator/...` only as compatibility/fallback usage.

## Non-goals

- Do not remove any `scripts/operator/*.sh` files.
- Do not change script runtime semantics.
- Do not rewrite historical artifacts or release notes.
- Do not change active prompt templates unless a regression is discovered.

## Files in scope

Primary targets:

- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/check-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/check-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/post-task-check.sh`
- `scripts/operator/prompt.sh`
- `docs/OPERATOR_SCRIPTS.md`

Optional tests:

- `tools/forge-validator/test/cli.test.mjs`
- or another existing focused test file if it fits naturally.

## Implementation plan

1. Inspect current help/usage output for each compatibility script.
2. Add a clear `Preferred Forge command` block to script help/usage.
3. Keep raw shell usage, but label it as `Compatibility script` or fallback.
4. Update `docs/OPERATOR_SCRIPTS.md` so Forge CLI is presented first.
5. Add focused tests if practical.
6. Run shell syntax checks and full Forge verification.

## Acceptance criteria

- AC-01: Each PR compatibility script help/usage mentions the corresponding canonical `forge pr ...` command.
- AC-02: `scripts/operator/prompt.sh` help mentions canonical `forge prompt ...` commands.
- AC-03: `scripts/operator/post-task-check.sh` help/usage mentions `forge task check -- --id ...`.
- AC-04: Raw `bash scripts/operator/...` usage remains available but is labeled as compatibility/fallback, not primary.
- AC-05: `docs/OPERATOR_SCRIPTS.md` leads with Forge CLI as the canonical operator surface and keeps raw scripts as compatibility documentation.
- AC-06: Compatibility scripts remain executable and shell syntax validation passes.
- AC-07: Existing Forge CLI behavior is unchanged.
- AC-08: Full `pnpm -C tools/forge-validator verify` passes.

## Validation commands

Shell syntax:

    bash -n scripts/operator/create-implementation-pr.sh
    bash -n scripts/operator/check-pr.sh
    bash -n scripts/operator/merge-implementation-pr.sh
    bash -n scripts/operator/create-completion-pr.sh
    bash -n scripts/operator/check-completion-pr.sh
    bash -n scripts/operator/merge-completion-pr.sh
    bash -n scripts/operator/post-task-check.sh
    bash -n scripts/operator/prompt.sh

Help/guidance scan:

    grep -RIn -E 'Preferred Forge command|Compatibility script|forge pr |forge prompt|forge task check' scripts/operator docs/OPERATOR_SCRIPTS.md

Prompt-template regression scan:

    grep -RIn -E 'bash scripts/operator/(create-implementation-pr|check-pr|merge-implementation-pr|create-completion-pr|check-completion-pr|merge-completion-pr|post-task-check|prompt)\.sh' .forge/prompts/implementation-pr.md .forge/prompts/completion-pr.md docs/PROMPT_TEMPLATES.md

Expected prompt-template regression scan result: no matches.

Full verification:

    pnpm -C tools/forge-validator verify

## Risk

The main risk is over-correcting and deleting compatibility documentation. Do not do that.

Correct result: raw scripts remain, but Forge CLI is visibly canonical.

## Outcome target

Planner approval moves TASK-0049 from `proposed` to `approved`.
