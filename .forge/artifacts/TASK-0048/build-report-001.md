---
schema_version: 1
task_id: TASK-0048
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0048/plan-001.md
---

# TASK-0048 Build Report — Use Forge command surface in prompt templates

## Summary

Builder implementation completed.

TASK-0048 updates the active prompt-template surface so generated operator prompts now teach the first-class Forge command surface instead of the older raw `bash scripts/operator/...` entrypoints.

## Files changed

Updated active prompt templates:

- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`

Updated prompt-template documentation:

- `docs/PROMPT_TEMPLATES.md`

Added build artifact and transitioned task state:

- `.forge/artifacts/TASK-0048/build-report-001.md`
- `.forge/tasks/TASK-0048.yaml`
- `docs/TASKS.md`

## Command surface updates

Implementation PR prompt now uses:

    forge pr create-implementation -- --id {{TASK_ID}} --title "{{TASK_ID}}: {{TASK_TITLE}}"
    forge pr watch -- --pr {{PR_NUMBER}}
    forge pr merge-implementation -- --pr {{PR_NUMBER}} --id {{TASK_ID}} --branch {{BRANCH_NAME}}

Completion PR prompt now uses:

    forge pr create-completion -- --id {{TASK_ID}} --branch chore/complete-{{TASK_ID}}
    forge pr watch -- --pr {{PR_NUMBER}}
    forge pr merge-completion -- --pr {{PR_NUMBER}} --id {{TASK_ID}} --branch chore/complete-{{TASK_ID}}
    forge task check -- --id {{TASK_ID}}

Prompt-template documentation now uses:

    forge prompt ...
    forge pr ...
    forge task check ...

instead of current primary examples with raw `bash scripts/operator/...` commands.

## Validation performed

Focused prompt-generator tests:

    pnpm -C tools/forge-validator exec node --test ./test/prompt-generator.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Additional checks:

- Rendered implementation PR and completion PR prompt samples.
- Confirmed no stale raw prompt-template command examples remain in the touched prompt surface.
- Confirmed `scripts/operator` compatibility scripts remain unchanged.

## Results

- Focused prompt-generator tests: PASS.
- Full Forge verify: PASS.
- Stale raw command scan for touched prompt surface: PASS.
- Compatibility scripts unchanged: PASS.

## Notes

Historical artifacts and release notes were intentionally left unchanged.

`docs/OPERATOR_SCRIPTS.md` remains outside this task's primary scope because it documents compatibility/reference scripts rather than the active generated prompt surface.

## Outcome

PASS.

TASK-0048 is ready for tester validation.
