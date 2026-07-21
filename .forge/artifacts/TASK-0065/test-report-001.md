---
schema_version: 1
task_id: TASK-0065
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0065/plan-001.md
  - .forge/artifacts/TASK-0065/build-report-001.md
---

# TASK-0065 Test Report

## Summary

Independent Tester verification passed.

The implementation enforces a pinned, fail-closed, complete-history Gitleaks
control locally and in CI. The exact Builder HEAD scan returned `CLEAN` with
zero findings.

A temporary synthetic credential fixture was detected with exit code `42`, and
the safe output did not expose the fixture value. A temporary shallow clone was
rejected with fail-closed exit code `2`.

No remote mutation was performed.

## Test results

- T01: PASS - exact linear task commit chain.
- T02: PASS - exact twelve-file task scope.
- T03: PASS - protected surfaces unchanged.
- T04: PASS - immutable, least-privilege, complete-history workflow.
- T05: PASS - pinned, redacted, fail-closed runner.
- T06: PASS - no allowlist or suppression.
- T07: PASS - six focused contract tests.
- T08: PASS - canonical Forge verification, 555/555.
- T09: PASS - exact Builder HEAD scan, zero findings.
- T10: PASS - synthetic finding detection and output redaction.
- T11: PASS - shallow clone rejected fail closed.
- T12: PASS - documentation, evidence, and remote-state consistency.

## Evidence

- Builder HEAD:
  `a674d8c7b97bfae90640e11785af57e29962000b`;
- implementation commit:
  `25c17c95499cd87f3574877bc5ac1989b0a948df`;
- Builder baseline SHA-256:
  `6a88a0805e97fa64ff28245acd6ed8f1cd9de6d5bc239c1523940dad02b13e2c`;
- Tester exact-HEAD scan:
  `/home/remem/TASK-0065-tester-scan-a674d8c7b97bfae90640e11785af57e29962000b.txt`;
- Tester exact-HEAD scan SHA-256:
  `79ef5cdced8393df408510a3fb2eeee5907296e68f2e87bf9006f47734e93d43`;
- synthetic detection summary:
  `/home/remem/TASK-0065-synthetic-detection-20260721T205617Z.txt`;
- synthetic detection summary SHA-256:
  `6d178841f18bde02346c9e97d28d892f7a93779b8728c0691a2f572083bf0093`;
- synthetic finding count:
  `1`;
- shallow fail-closed summary:
  `/home/remem/TASK-0065-shallow-fail-closed-20260721T205617Z.txt`;
- shallow fail-closed summary SHA-256:
  `2b10beec4f47fc90d52ff5e97542169f76b8d4cd6445547517fe32804cd2559b`.

Raw Gitleaks reports and scanner logs were not persisted.

## Acceptance criteria

- AC-01 through AC-12: PASS at Tester stage.
- Tester outcome: PASS.
