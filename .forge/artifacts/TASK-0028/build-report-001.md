---
schema_version: 1
task_id: TASK-0028
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0028/plan-001.md
---

# TASK-0028 Build Report — Role Prompt Templates

## Summary

READY_FOR_TEST.

Added reusable Forge role prompt templates and documentation for using them in the Forge workflow.

## Files Created

- .forge/prompts/README.md
- .forge/prompts/planner.md
- .forge/prompts/builder.md
- .forge/prompts/tester.md
- .forge/prompts/reviewer.md
- .forge/prompts/recovery.md
- .forge/prompts/implementation-pr.md
- .forge/prompts/completion-pr.md
- docs/PROMPT_TEMPLATES.md

## Files Updated

- .forge/tasks/TASK-0028.yaml
- docs/TASKS.md

## Implementation Notes

The templates are copy-ready Markdown prompts for ChatGPT, Codex, Cursor, or another AI assistant.

They define:

- role mission
- files to read first
- scope boundaries
- artifact expectations
- required checks
- lifecycle stopping points
- safety rules

The templates use placeholders such as {{TASK_ID}}, {{REPO_PATH}}, {{BRANCH_NAME}}, {{TASK_TITLE}}, and {{PR_NUMBER}}.

## Acceptance Criteria Mapping

- AC-001: .forge/prompts directory exists.
- AC-002: planner.md exists.
- AC-003: builder.md exists.
- AC-004: tester.md exists.
- AC-005: reviewer.md exists.
- AC-006: recovery.md exists.
- AC-007: implementation-pr.md exists.
- AC-008: completion-pr.md exists.
- AC-009: .forge/prompts/README.md and docs/PROMPT_TEMPLATES.md explain usage.
- AC-010: Templates mention task contracts, allowed files, artifacts, checks, and role expectations.
- AC-011: Templates warn not to bypass Forge lifecycle.
- AC-012: Templates use placeholders and avoid unnecessary project-specific hardcoding.
- AC-013: Forge verify must pass.

## Checks

Builder check:

    pnpm -C tools/forge-validator verify

## Known Limitations

No prompt generator is included. Manual copy/paste is still required.

Prompt generation is intentionally left for a later task.

## Outcome

READY_FOR_TEST
