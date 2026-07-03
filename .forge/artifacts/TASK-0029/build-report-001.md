---
schema_version: 1
task_id: TASK-0029
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0029/plan-001.md
---

# TASK-0029 Build Report — Canonical ready_for_pr Board Format

## Summary

READY_FOR_TEST.

Documented the canonical `ready_for_pr` task board format required by `complete-task.mjs` and reinforced that requirement in Forge prompt templates and operator documentation.

## Files Updated

- `.forge/prompts/reviewer.md`
- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`
- `.forge/tasks/TASK-0029.yaml`
- `docs/TASKS.md`

## Implementation Notes

The update documents the strict board format expected by `complete-task.mjs`:

Now line:

    - [ ] `TASK-XXXX` — Task title (`ready_for_pr`).

Next line:

    - [ ] Prepare PR for `TASK-XXXX`.

The reviewer prompt now instructs accepted tasks to use this canonical format.

The implementation PR prompt now explains that the implementation PR must preserve this format on `main`.

The completion PR prompt now explains that completion requires this board format before running completion commands.

The prompt template documentation and operator script documentation now explain the same requirement for human operators.

## Acceptance Criteria Mapping

- AC-001: The exact canonical ready_for_pr Now line is documented.
- AC-002: The exact canonical ready_for_pr Next line is documented.
- AC-003: Reviewer prompt tells the AI to set the canonical board format on ACCEPT.
- AC-004: Implementation PR prompt explains that implementation PR must preserve the ready_for_pr board format on main.
- AC-005: Completion PR prompt explains that completion requires the canonical board format.
- AC-006: Operator script documentation mentions the completion precondition and expected board format.
- AC-007: Task board already moved prompt generator follow-up to TASK-0030.
- AC-008: Forge verify must pass.

## Checks

Builder check:

    pnpm -C tools/forge-validator verify

## Known Limitations

This task documents and reinforces the workflow contract, but does not change `complete-task.mjs`, validator tests, or operator scripts.

## Outcome

READY_FOR_TEST
