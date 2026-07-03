---
schema_version: 1
task_id: TASK-0028
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0028/plan-001.md
  - .forge/artifacts/TASK-0028/build-report-001.md
---

# TASK-0028 Test Report — Role Prompt Templates

## Summary

PASS.

The TASK-0028 implementation was tested against the task contract, acceptance criteria, allowed files, artifact expectations, and required Forge verification.

## Acceptance Criteria Results

- AC-001: PASS — `.forge/prompts` directory exists.
- AC-002: PASS — `planner.md` exists and explains planning expectations.
- AC-003: PASS — `builder.md` exists and explains implementation expectations.
- AC-004: PASS — `tester.md` exists and explains testing expectations.
- AC-005: PASS — `reviewer.md` exists and explains review expectations.
- AC-006: PASS — `recovery.md` exists and explains safe recovery expectations.
- AC-007: PASS — `implementation-pr.md` exists and explains implementation PR expectations.
- AC-008: PASS — `completion-pr.md` exists and explains completion PR expectations.
- AC-009: PASS — `.forge/prompts/README.md` and `docs/PROMPT_TEMPLATES.md` explain usage.
- AC-010: PASS — templates mention task contracts, allowed files, artifacts, checks, and role expectations.
- AC-011: PASS — templates warn not to bypass Forge lifecycle.
- AC-012: PASS — templates use placeholders and avoid unnecessary project-specific hardcoding.
- AC-013: PASS — Forge verify passes.

## Commands Run

- git status --short --branch
- grep -n "status:" .forge/tasks/TASK-0028.yaml
- sed -n '1,16p' docs/TASKS.md
- grep checks across .forge/prompts and docs/PROMPT_TEMPLATES.md
- git diff --name-only main...HEAD
- git diff --check
- pnpm -C tools/forge-validator verify

## Files Inspected

- `.forge/tasks/TASK-0028.yaml`
- `.forge/artifacts/TASK-0028/plan-001.md`
- `.forge/artifacts/TASK-0028/build-report-001.md`
- `.forge/prompts/README.md`
- `.forge/prompts/planner.md`
- `.forge/prompts/builder.md`
- `.forge/prompts/tester.md`
- `.forge/prompts/reviewer.md`
- `.forge/prompts/recovery.md`
- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/completion-pr.md`
- `docs/PROMPT_TEMPLATES.md`
- `docs/TASKS.md`

## Scope Check

PASS.

Changed files are within TASK-0028 `allowed_files`.

## Required Checks

PASS.

`pnpm -C tools/forge-validator verify` passes.

## Risks

No blocking risks found.

The only known limitation is intentional: TASK-0028 does not include a prompt generator. That remains out of scope for a later task.

## Outcome

PASS
