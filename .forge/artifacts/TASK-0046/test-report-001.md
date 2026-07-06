---
schema_version: 1
task_id: TASK-0046
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0046/plan-001.md
  - .forge/artifacts/TASK-0046/build-report-001.md
---

# TASK-0046 Test Report — Use Forge PR commands in recommendations

## Summary

Tester validation passed.

TASK-0046 updates Forge Next and Forge PR Status recommendations to use the new Forge PR operator commands instead of raw operator shell scripts as the primary suggested commands.

## Validated behavior

Confirmed focused tests pass for:

- `forge next` ready-for-pr implementation PR creation recommendation.
- `forge next` ready-for-pr completion PR creation recommendation.
- `forge pr status` implementation PR creation recommendation.
- `forge pr status` implementation PR merge recommendation.
- `forge pr status` completion PR creation recommendation.
- `forge pr status` completion PR merge recommendation.
- Dirty working tree guard behavior.
- Completion-branch PR status behavior.

## Commands executed

Focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/next.test.mjs ./test/pr-status.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Additional recommendation checks:

- Confirmed `forge pr create-implementation -- --id ... --title ...` appears in source/tests.
- Confirmed `forge pr merge-implementation -- --pr ... --id ... --branch ...` appears in source/tests.
- Confirmed `forge pr create-completion -- --id ... --branch ...` appears in source/tests.
- Confirmed `forge pr merge-completion -- --pr ... --id ... --branch ...` appears in source/tests.
- Confirmed raw `bash scripts/operator/...` PR create/merge scripts are not primary `suggestedCommand` recommendations in touched files.
- Confirmed protected operator scripts remain unchanged.

## Results

- Focused next/pr-status tests: PASS.
- Full Forge verify: PASS.
- Raw primary recommendation check: PASS.
- Protected operator scripts unchanged: PASS.

## Outcome

PASS.

TASK-0046 is ready for reviewer validation.
