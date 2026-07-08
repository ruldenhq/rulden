---
schema_version: 1
task_id: TASK-0054
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan

## Summary

Prepare release v0.5.0 for Project Forge.

The latest existing release is v0.4.0. Current main contains completed work after v0.4.0 through TASK-0053, so v0.5.0 is the correct candidate release version.

This task prepares release documentation and validates the release scope. It must not create or push the v0.5.0 tag until the release task is completed on main and final verification passes.

## Confirmed Release Baseline

Latest existing release:

- v0.4.0

Planned release:

- v0.5.0

Reasoning:

- v0.2.2 already exists.
- v0.3.0 already exists.
- v0.4.0 already exists and is the latest GitHub release.
- Main contains substantial workflow-level changes since v0.4.0.
- The scope is larger than a patch release, so v0.5.0 is more appropriate than v0.4.1.

## Problem

Project Forge has accumulated release-worthy changes since v0.4.0.

The release should be prepared through the normal Forge lifecycle before creating the final git tag.

## Goals

- Confirm v0.5.0 is the correct next release version.
- Document the release scope from v0.4.0 to current HEAD.
- Include completed work from TASK-0041 through TASK-0053 where relevant.
- Highlight operator workflow improvements from TASK-0051, TASK-0052, and TASK-0053.
- Run full Forge verification.
- Prepare release notes or changelog material according to existing project conventions.
- Complete the lifecycle through implementation PR and completion PR.
- Only after completion PR is merged, create and push annotated tag v0.5.0.

## Non-goals

- Do not create or push the v0.5.0 tag during builder, tester, or reviewer.
- Do not publish a GitHub release before final main verification.
- Do not introduce unrelated features.
- Do not bypass CI.
- Do not rewrite previous release history.

## Expected Builder Investigation

Builder should inspect:

- existing git tags;
- existing GitHub releases;
- release/changelog documentation conventions;
- commits from v0.4.0 to HEAD;
- task artifacts for completed tasks after v0.4.0;
- current verification status.

Suggested commands:

    git tag --sort=-v:refname | head -20
    gh release list --limit 20
    git log v0.4.0..HEAD --oneline --decorate --reverse
    git diff --stat v0.4.0..HEAD
    find . -maxdepth 4 -iname "*release*" -o -iname "*changelog*"
    grep -R -n "v0.4.0\|v0.5.0\|Release" README.md docs .forge 2>/dev/null || true
    pnpm -C tools/forge-validator verify

## Candidate Release Scope

### Lifecycle and workflow improvements

The release should cover work completed after v0.4.0, including the TASK-0041 through TASK-0053 line.

### TASK-0051

Implementation PR creation from main is guarded.

Expected highlight:

- safer operator workflow;
- prevents creating implementation PRs from the wrong branch state.

### TASK-0052

Compact verification output was added for operator PR creation workflows.

Expected highlight:

- full logs preserved under /tmp;
- concise terminal output for full Forge verification;
- PR creation verifies before remote mutation;
- regression coverage for executable compact verify integration;
- regression coverage for shell command substitution issues in PR body log paths.

### TASK-0053

Compact verification output was unified across high-noise operator workflows.

Expected highlight:

- high-noise scripts use forge_run_compact_verify;
- legacy forge_run_verify_summary delegates to compact verification;
- full verify execution is centralized in scripts/operator/lib.sh;
- compact log paths use /tmp/forge-${TASK_ID:-operator}-...-verify.log;
- focused tests and operator documentation were updated;
- full Forge verification passes with 374 tests.

## Implementation Strategy

### Step 1: Confirm version

Confirm:

- latest tag is v0.4.0;
- v0.5.0 does not exist locally;
- v0.5.0 does not exist remotely;
- v0.5.0 does not exist as a GitHub release.

### Step 2: Determine release documentation convention

Inspect the repository for:

- release notes;
- changelog files;
- docs release sections;
- previous GitHub release notes if available.

Use the existing convention if one exists.

### Step 3: Prepare release notes

Create or update release documentation for v0.5.0.

The release notes should include:

- release version;
- release date;
- summary;
- highlights;
- validation status;
- task range since v0.4.0;
- no breaking changes unless builder finds any.

### Step 4: Validate

Run focused checks if release docs/tools are touched.

Always run:

    pnpm -C tools/forge-validator verify

### Step 5: Review

Reviewer must confirm:

- v0.5.0 is still the correct next version;
- release notes match actual git history;
- no tag was created prematurely;
- no unrelated changes were added;
- full verification passes.

### Step 6: Complete task

Create implementation PR and completion PR through the normal lifecycle.

### Step 7: Tag after completion

Only after completion PR is merged into main and final verification passes:

    git tag -a v0.5.0 -m "Release v0.5.0"
    git push origin v0.5.0

GitHub release publishing may be done only after the tag exists and the release notes are final.

## Acceptance Criteria

### AC-01

Latest existing release is confirmed as v0.4.0.

### AC-02

v0.5.0 is confirmed to not exist locally or remotely before release preparation.

### AC-03

Release scope from v0.4.0 to HEAD is documented.

### AC-04

Release documentation mentions the relevant post-v0.4.0 work, including TASK-0051, TASK-0052, and TASK-0053.

### AC-05

Release documentation accurately describes compact verification and operator workflow improvements.

### AC-06

No v0.5.0 tag is created during plan, build, test, or review phases.

### AC-07

Full Forge verification passes during the release task.

### AC-08

The release task completes through implementation PR and completion PR.

### AC-09

After completion PR merge, main has no active task and full verification passes.

### AC-10

After explicit final release command, annotated tag v0.5.0 exists locally and remotely.

## Risks

### Risk 1: wrong release version

Mitigation:

The task begins with tag and GitHub release inspection.

### Risk 2: premature tag

Mitigation:

The tag is explicitly forbidden until after the completion PR is merged and final main is verified.

### Risk 3: incomplete release notes

Mitigation:

Builder must base release notes on git history and artifacts, not memory.

## Expected Outcome

TASK-0054 prepares Project Forge v0.5.0 for release.

The task should end with main clean, no active task, and full verification passing.

The v0.5.0 tag should be created only after explicit final confirmation.
