---
schema_version: 1
task_id: TASK-0075
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0075 finalizes the remaining public launch surface for Rulden before public release.

The task focuses on improving open-source readiness by adding missing community documentation, improving contributor-facing documentation, creating a final release readiness checklist, and performing a final privacy and public identity review.

The implementation must not change validator behavior, package runtime behavior, workflows, or release automation.

## Planned Files

Create:

- `SUPPORT.md`
- `CODE_OF_CONDUCT.md`
- `docs/PUBLIC_RELEASE_CHECKLIST.md`

Update:

- `README.md`
- `CONTRIBUTING.md`
- `tools/forge-validator/README.md`

Lifecycle files:

- `.forge/tasks/TASK-0075.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0075/*`

## Implementation Approach

1. Add standard open-source community documents:
   - support expectations;
   - contributor behavior guidelines;
   - reporting and communication boundaries.

2. Improve existing documentation:
   - clarify installation flow;
   - clarify contribution workflow;
   - remove ambiguity around beta/public readiness;
   - keep package commands synchronized with current CLI behavior.

3. Create a public release checklist:
   - repository identity;
   - package identity;
   - security documentation;
   - privacy review;
   - documentation completeness;
   - release verification steps.

4. Review public-facing files for:
   - accidental private paths;
   - personal information;
   - outdated identity references;
   - inconsistent package naming.

## Documentation Approach

Documentation changes will remain user-facing only.

No historical evidence files will be rewritten.

No previous task artifacts will be modified.

The documentation should describe the current Rulden public model:
- CLI package;
- repository workflow;
- contribution process;
- security reporting process.

## Testing Approach

Verification will include:

- `pnpm -C tools/forge-validator verify`
- documentation structure validation;
- lifecycle artifact validation;
- final Rulden status checks.

No runtime behavior changes are expected.

## Out-of-Scope Boundaries

This task does not include:

- npm publication;
- trusted publisher activation;
- GitHub repository visibility changes;
- workflow redesign;
- new CLI features;
- package API changes;
- migration of `.forge` namespace;
- rewriting completed task evidence.

## Expected Outcome

TASK-0075 completes the remaining public launch preparation surface.

After completion Rulden should have:

- complete open-source documentation;
- clear contributor and support paths;
- final public release checklist;
- validated privacy and identity consistency;
- unchanged passing verification state.

Outcome:

READY_FOR_APPROVAL
