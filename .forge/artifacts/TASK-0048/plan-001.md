---
schema_version: 1
task_id: TASK-0048
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0048 Plan — Use Forge command surface in prompt templates

## Summary

TASK-0048 updates current prompt templates and prompt-template documentation so they teach the first-class Forge command surface instead of the older raw `bash scripts/operator/...` commands.

TASK-0045, TASK-0046, and TASK-0047 already moved runtime recommendations toward:

- `forge pr create-implementation`
- `forge pr merge-implementation`
- `forge pr create-completion`
- `forge pr merge-completion`
- `forge pr watch`
- `forge task check`

The remaining problem is that generated prompts can still tell an operator to use older raw shell entrypoints.

## Current evidence

Current raw command anchors exist in:

- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`

Examples found during task definition:

- `bash scripts/operator/create-implementation-pr.sh ...`
- `bash scripts/operator/check-pr.sh ...`
- `bash scripts/operator/merge-implementation-pr.sh ...`
- `bash scripts/operator/create-completion-pr.sh ...`
- `bash scripts/operator/check-completion-pr.sh ...`
- `bash scripts/operator/merge-completion-pr.sh ...`
- `bash scripts/operator/post-task-check.sh ...`
- `bash scripts/operator/prompt.sh ...`

## Goal

Make the active generated prompt workflow consistent with the current Forge CLI operator surface.

The prompt generator should teach the same command family that `forge next` and `forge pr status` now recommend.

## In scope

### Active prompt templates

Update:

- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`

Expected replacement command families:

Implementation PR flow:

    forge pr create-implementation -- --id {{TASK_ID}} --title "{{TASK_ID}}: {{TASK_TITLE}}"
    forge pr watch -- --pr {{PR_NUMBER}}
    forge pr merge-implementation -- --pr {{PR_NUMBER}} --id {{TASK_ID}} --branch {{BRANCH_NAME}}

Completion PR flow:

    forge pr create-completion -- --id {{TASK_ID}} --branch chore/complete-{{TASK_ID}}
    forge pr watch -- --pr {{PR_NUMBER}}
    forge pr merge-completion -- --pr {{PR_NUMBER}} --id {{TASK_ID}} --branch chore/complete-{{TASK_ID}}
    forge task check -- --id {{TASK_ID}}

### Prompt-template documentation

Update:

- `docs/PROMPT_TEMPLATES.md`

This file should present current examples using:

- `forge prompt ...`
- `forge pr ...`
- `forge task check ...`

instead of raw `bash scripts/operator/...` prompt and PR workflow examples.

### Tests

Update if needed:

- `tools/forge-validator/test/prompt-generator.test.mjs`

The tests should continue to verify prompt generator behavior and should not expect stale raw shell command output for the current generated prompt surface.

## Out of scope

Do not remove compatibility scripts:

- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/check-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/check-completion-pr.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/post-task-check.sh`
- `scripts/operator/prompt.sh`

Do not rewrite historical artifacts or release notes:

- `.forge/artifacts/**`
- `docs/releases/**`

Do not make broad documentation rewrites unrelated to prompt templates.

Do not change command semantics in the Forge CLI unless tests reveal a necessary prompt-generator integration issue.

`docs/OPERATOR_SCRIPTS.md` is not the primary target of this task. It may continue to document raw operator scripts as compatibility/reference material unless a specific current prompt-template cross-reference must be corrected.

## Acceptance criteria

### AC-01 — Implementation PR prompt uses Forge PR commands

`.forge/prompts/implementation-pr.md` must use:

    forge pr create-implementation -- --id ...
    forge pr watch -- --pr ...
    forge pr merge-implementation -- --pr ...

It must no longer present raw implementation PR shell scripts as the current primary command path.

### AC-02 — Completion PR prompt uses Forge PR and task-check commands

`.forge/prompts/completion-pr.md` must use:

    forge pr create-completion -- --id ...
    forge pr watch -- --pr ...
    forge pr merge-completion -- --pr ...
    forge task check -- --id ...

It must no longer present raw completion PR or post-task-check shell scripts as the current primary command path.

### AC-03 — Prompt-template docs use current Forge commands

`docs/PROMPT_TEMPLATES.md` must use current Forge CLI examples for prompt generation and PR/completion workflow examples:

    forge prompt ...
    forge pr ...
    forge task check ...

### AC-04 — No stale raw primary prompt-template commands

The touched prompt template files and `docs/PROMPT_TEMPLATES.md` must not contain current primary examples using:

    bash scripts/operator/create-implementation-pr.sh
    bash scripts/operator/check-pr.sh
    bash scripts/operator/merge-implementation-pr.sh
    bash scripts/operator/create-completion-pr.sh
    bash scripts/operator/check-completion-pr.sh
    bash scripts/operator/merge-completion-pr.sh
    bash scripts/operator/post-task-check.sh
    bash scripts/operator/prompt.sh

### AC-05 — Compatibility scripts remain unchanged

TASK-0048 must not remove or break the raw shell compatibility scripts.

### AC-06 — Prompt generator remains functional

`forge prompt` and the prompt-generator tests must continue to pass.

### AC-07 — Full verification passes

Full Forge verification must pass:

    pnpm -C tools/forge-validator verify

## Implementation approach

1. Update `.forge/prompts/implementation-pr.md`.
2. Update `.forge/prompts/completion-pr.md`.
3. Update `docs/PROMPT_TEMPLATES.md` current examples.
4. Run focused prompt-generator tests.
5. Run a targeted stale raw command scan over the touched prompt-template files.
6. Run full verification.
7. Preserve raw shell scripts unchanged.

## Validation commands

Focused prompt-generator tests:

    pnpm -C tools/forge-validator exec node --test ./test/prompt-generator.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Targeted stale raw command scan:

    grep -RIn -E 'bash scripts/operator/(create-implementation-pr|check-pr|merge-implementation-pr|create-completion-pr|check-completion-pr|merge-completion-pr|post-task-check|prompt)\.sh' \
      .forge/prompts/implementation-pr.md \
      .forge/prompts/completion-pr.md \
      docs/PROMPT_TEMPLATES.md

Expected result after implementation: no matches in the targeted touched prompt-template surface.

Compatibility script check:

    git diff --name-only -- scripts/operator

Expected result after implementation: no changed files under `scripts/operator`.

## Risk assessment

Risk: Low.

This is primarily template/documentation cleanup. The main risk is accidentally changing historical docs or removing compatibility references. The mitigation is a narrow allowlist and focused scans over only the active prompt-template surface.
