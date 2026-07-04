---
schema_version: 1
task_id: TASK-0035
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0035 Plan — Release Forge v0.3.0

## Goal

Create the Forge v0.3.0 release using the already-merged release notes:

    docs/releases/v0.3.0.md

This task performs the actual release operation:

- create annotated git tag v0.3.0;
- push tag v0.3.0 to origin;
- create GitHub release v0.3.0 from docs/releases/v0.3.0.md;
- verify local tag, remote tag, and GitHub release.

## Intended Release Commit

The intended release commit is the current origin/main commit at planning time:

    39f9276229410cc4b41565c5ac84e7697388cc3f

Short form:

    39f9276

The tag must point to this main commit, not to the TASK-0035 task branch commit.

Reason:

- TASK-0034 already merged the v0.3.0 release notes into main.
- TASK-0034 completion is already merged.
- main is clean and has no active task.
- TASK-0035 evidence should be recorded separately after release execution.

## Current Pre-Release State

Verified before writing this plan:

- docs/releases/v0.3.0.md exists.
- TASK-0034 is completed.
- local tag v0.3.0 does not exist.
- remote tag v0.3.0 does not exist.
- GitHub release v0.3.0 does not exist.

## Release Execution Plan

### Step 1 — Pre-release verification

Before creating the tag, run:

    git switch main
    git pull --ff-only origin main
    git fetch --tags --prune-tags
    pnpm -C tools/forge-validator run status
    pnpm -C tools/forge-validator run workflow:smoke
    pnpm -C tools/forge-validator verify

Confirm:

- main is clean;
- main equals origin/main;
- no active task on main;
- verification baseline passes;
- the main commit matches the intended release commit or the release operator explicitly confirms any difference.

Expected verification baseline:

    tests 239
    pass 239
    fail 0
    Forge contract validation passed

### Step 2 — Create annotated tag

Create annotated tag v0.3.0 on the intended main commit:

    git tag -a v0.3.0 RELEASE_COMMIT -m "Release Forge v0.3.0"

The actual command must substitute RELEASE_COMMIT with:

    39f9276229410cc4b41565c5ac84e7697388cc3f

### Step 3 — Push tag

Push the tag:

    git push origin v0.3.0

### Step 4 — Create GitHub release

Create GitHub release v0.3.0 using docs/releases/v0.3.0.md:

    gh release create v0.3.0 --title "Forge v0.3.0" --notes-file docs/releases/v0.3.0.md

### Step 5 — Verify release

Verify:

    git rev-parse v0.3.0^{}
    git ls-remote --tags origin refs/tags/v0.3.0^{}
    gh release view v0.3.0
    pnpm -C tools/forge-validator run status
    pnpm -C tools/forge-validator run workflow:smoke
    pnpm -C tools/forge-validator verify

Record evidence in:

    .forge/artifacts/TASK-0035/build-report-001.md

## Testing Plan

Tester should confirm:

- local annotated tag v0.3.0 exists;
- local tag points to the planned main commit;
- remote tag v0.3.0 exists;
- remote tag resolves to the planned main commit;
- GitHub release v0.3.0 exists;
- GitHub release title is Forge v0.3.0;
- GitHub release is not draft;
- GitHub release is not prerelease;
- GitHub release body comes from docs/releases/v0.3.0.md;
- Forge status passes;
- Forge workflow smoke passes;
- Forge verify passes;
- no protected files changed.

Record evidence in:

    .forge/artifacts/TASK-0035/test-report-001.md

## Review Plan

Reviewer should confirm:

- release points to the intended main commit;
- release notes are the expected v0.3.0 notes;
- no documentation, CLI, validator, workflow, role, CI, prompt generator, or completed task evidence files were modified;
- release task evidence is sufficient;
- status, smoke, and verify pass.

Record evidence in:

    .forge/artifacts/TASK-0035/review-report-001.md

## Acceptance Criteria Mapping

- AC-01: This plan records the exact intended main commit.
- AC-02: Pre-release checks are required before execution.
- AC-03: Build step will verify local annotated tag v0.3.0.
- AC-04: Build/test steps will verify remote tag v0.3.0.
- AC-05: Build/test steps will verify GitHub release v0.3.0.
- AC-06: GitHub release will use docs/releases/v0.3.0.md.
- AC-07: Build/test/review artifacts will record release evidence.
- AC-08: Status, smoke, and verify are required after release execution.
- AC-09: Changed files are limited to TASK-0035 task/evidence and docs/TASKS.md.

## Out-of-Scope Guardrails

This release task must not:

- change release notes content;
- change README;
- change docs/DEMO.md;
- change docs/BOOTSTRAP_PROJECT.md;
- change docs/OPERATOR_SCRIPTS.md;
- change docs/PROMPT_TEMPLATES.md;
- publish npm packages;
- add GitHub Pages demo;
- add agent runner, UI, TUI, SaaS dashboard, or Telegram approvals;
- change CLI behavior;
- change validator behavior;
- change prompt generator behavior;
- change workflow contracts;
- change role contracts.

## Decision

This release plan is ready for approval.
