---
schema_version: 1
task_id: TASK-0040
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0040/plan-001.md
---

# TASK-0040 Build Report — Prepare Forge v0.4.0 Release Notes

## Summary

READY_FOR_TEST.

Created docs/releases/v0.4.0.md.

The release notes document the Forge workflow navigation and PR-status milestone completed after v0.3.0.

## Files changed

- docs/releases/v0.4.0.md
- .forge/artifacts/TASK-0040/build-report-001.md
- .forge/tasks/TASK-0040.yaml
- docs/TASKS.md

## Implementation summary

The release notes cover:

- TASK-0036 — Add Forge next command.
- TASK-0037 — Make Forge next completion-aware.
- TASK-0038 — Add Forge PR status command.
- TASK-0039 — Make Forge PR status completion-branch-aware.
- forge next usage and behavior.
- completion-aware forge next behavior.
- forge pr status and forge pr alias.
- completion-branch-aware PR status behavior.
- verification baseline.
- recommended pre-tag checks.
- later v0.4.0 release checklist.
- explicit no-tag / no-GitHub-release boundary.

## Scope

This is a documentation-only release notes task.

No runtime, validator, CLI, workflow, role, CI, operator script, or completed task evidence files were changed.

## Checks run

- release notes file existence check;
- release notes content checks with grep;
- pnpm -C tools/forge-validator verify.

## Observed verification baseline

    tests 277
    pass 277
    fail 0
    Forge contract validation passed.

## Outcome

READY_FOR_TEST.
