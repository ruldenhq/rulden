---
schema_version: 1
task_id: TASK-0037
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0037/plan-001.md
  - .forge/artifacts/TASK-0037/build-report-001.md
  - .forge/artifacts/TASK-0037/test-report-001.md
---

# Review Report for TASK-0037

## Decision

ACCEPT.

## Review summary

TASK-0037 implements the planned completion-aware `forge next` behavior.

The implementation is small and scoped:

- `ready_for_pr` on task branches continues to recommend implementation PR creation.
- `ready_for_pr` on `main` now recommends completion PR creation.
- The completion recommendation uses the real operator script signature:
  `bash scripts/operator/create-completion-pr.sh TASK_ID chore/complete-TASK_ID`
- Dirty working tree state remains visible in rendered output.

## Files reviewed

- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `.forge/artifacts/TASK-0037/plan-001.md`
- `.forge/artifacts/TASK-0037/build-report-001.md`
- `.forge/artifacts/TASK-0037/test-report-001.md`

## Acceptance criteria review

- AC-01: PASS. Task branch ready_for_pr still maps to implementation PR.
- AC-02: PASS. Main ready_for_pr maps to completion PR.
- AC-03: PASS. Completion command uses TASK_ID and optional completion branch.
- AC-04: PASS. No-active-task behavior remains covered.
- AC-05: PASS. Dirty working tree rendering remains visible.
- AC-06: PASS. Automated tests cover both implementation and completion paths.
- AC-07: PASS. Full Forge Validator verification passes.

## Verification

Targeted tests:

`node --test tools/forge-validator/test/next.test.mjs`

Result:



Full verification:

`pnpm -C tools/forge-validator verify`

Result:

ℹ tests 254
ℹ pass 254
ℹ fail 0
Forge contract validation passed.

## Risks and notes

The implementation intentionally uses branch context as the workflow signal. This matches the current Forge lifecycle:

- implementation PRs are created from task branches;
- after implementation merge, `main` can still contain a `ready_for_pr` task until the completion PR is created.

No operator script signatures were changed.
