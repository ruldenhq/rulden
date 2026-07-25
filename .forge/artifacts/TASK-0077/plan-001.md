---
schema_version: 1
task_id: TASK-0077
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

Execute the Rulden v0.7.0-beta.1 public beta release process after release preparation has been completed.

## Details

The task covers:

- validating the final release candidate state;
- creating and verifying the v0.7.0-beta.1 git tag;
- preparing GitHub prerelease metadata;
- validating npm publication readiness;
- verifying final release status.

External publication operations require explicit approval and must not happen implicitly.

## Outcome

READY_FOR_APPROVAL
