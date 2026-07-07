---
schema_version: 1
task_id: TASK-0048
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0048/plan-001.md
  - .forge/artifacts/TASK-0048/build-report-001.md
  - .forge/artifacts/TASK-0048/test-report-001.md
---

# TASK-0048 Review Report — Use Forge command surface in prompt templates

## Summary

Review outcome: ACCEPT.

TASK-0048 correctly updates the active generated prompt surface to use the first-class Forge command surface instead of current primary raw `bash scripts/operator/...` commands.

## Scope review

Changed files are limited to the expected TASK-0048 surface:

- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`
- `.forge/artifacts/TASK-0048/*`
- `.forge/tasks/TASK-0048.yaml`
- `docs/TASKS.md`

Compatibility scripts under `scripts/operator` remain unchanged.

Historical artifacts and release notes were not rewritten.

## Functional review

Implementation PR prompt now teaches:

    forge pr create-implementation -- --id ...
    forge pr watch -- --pr ...
    forge pr merge-implementation -- --pr ...

Completion PR prompt now teaches:

    forge pr create-completion -- --id ...
    forge pr watch -- --pr ...
    forge pr merge-completion -- --pr ...
    forge task check -- --id ...

Prompt-template documentation now teaches:

    forge prompt ...
    forge pr ...
    forge task check ...

## Validation performed

Focused prompt-generator tests:

    pnpm -C tools/forge-validator exec node --test ./test/prompt-generator.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Additional reviewer checks:

- Changed-file scope review against `origin/main`.
- Compatibility scripts unchanged check.
- Positive Forge command anchor scan.
- Negative stale raw command scan in touched prompt surface.
- Rendered implementation PR and completion PR prompt samples.
- Rendered prompt raw shell scan.

## Results

- Changed-file scope: PASS.
- Compatibility scripts unchanged: PASS.
- Positive Forge command anchors: PASS.
- No stale raw prompt-template commands: PASS.
- Rendered prompt samples: PASS.
- Rendered prompts contain no raw shell commands: PASS.
- Focused prompt-generator tests: PASS.
- Full Forge verification: PASS.

## Acceptance criteria

- AC-01: ACCEPT. Implementation PR prompt uses Forge PR commands.
- AC-02: ACCEPT. Completion PR prompt uses Forge PR commands and Forge task check.
- AC-03: ACCEPT. Prompt-template docs use current Forge commands.
- AC-04: ACCEPT. Touched prompt-template surface has no stale raw primary operator shell commands.
- AC-05: ACCEPT. Compatibility scripts remain unchanged.
- AC-06: ACCEPT. Prompt generator remains functional.
- AC-07: ACCEPT. Full verification passes.

## Decision

ACCEPT.

TASK-0048 is ready for implementation PR.
