---
schema_version: 1
task_id: TASK-0040
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0040 Plan — Prepare Forge v0.4.0 Release Notes

## Summary

Prepare `docs/releases/v0.4.0.md`.

This task documents the next Forge release milestone after `v0.3.0`.

It does not create the git tag, push the tag, create a GitHub release, publish packages, or change runtime behavior.

## Release scope

Forge v0.4.0 should summarize the navigation and PR-status workflow improvements completed after v0.3.0.

Relevant completed tasks:

- TASK-0036 — Add Forge next command.
- TASK-0037 — Make Forge next completion-aware.
- TASK-0038 — Add Forge PR status command.
- TASK-0039 — Make Forge PR status completion-branch-aware.

## Planned file changes

Allowed task files:

- `.forge/tasks/TASK-0040.yaml`
- `.forge/artifacts/TASK-0040/plan-001.md`
- `.forge/artifacts/TASK-0040/build-report-001.md`
- `.forge/artifacts/TASK-0040/test-report-001.md`
- `.forge/artifacts/TASK-0040/review-report-001.md`
- `docs/TASKS.md`
- `docs/releases/v0.4.0.md`

No runtime, validator, CLI, workflow, role, CI, operator script, or completed task evidence files should be changed.

## Release notes structure

Create `docs/releases/v0.4.0.md` with sections similar to previous release notes:

1. Title

       # Forge v0.4.0 Release Notes

2. Release preparation disclaimer

   State that this document prepares release notes only.

3. Release summary

   Explain that v0.4.0 is a Forge workflow navigation and PR-status release.

4. What changed since v0.3.0

   Summarize TASK-0036 through TASK-0039.

5. Forge next command

   Cover:

   - `forge next`;
   - current branch;
   - working tree clean/dirty state;
   - active task;
   - task status;
   - next recommended action;
   - suggested command;
   - read-only behavior.

6. Completion-aware Forge next

   Cover:

   - implementation PR merge leaves task `ready_for_pr` on `main`;
   - `forge next` on `main` recommends completion PR creation;
   - dirty working tree state is preserved conservatively;
   - no active task on `main` still recommends defining the next task.

7. Forge PR status command

   Cover:

   - `forge pr status`;
   - `forge pr` alias;
   - implementation PR detection by task branch;
   - completion PR detection by conventional completion branch;
   - checks summary;
   - mergeability summary;
   - conservative next action;
   - read-only behavior.

8. Completion-branch-aware PR status

   Cover:

   - detection of `chore/complete-TASK-XXXX`;
   - deriving workflow task from branch name;
   - behavior when board has no active task;
   - pending/failing/passing checks;
   - merge completion PR recommendation;
   - post-task-check recommendation for merged completion PR.

9. Verification baseline

   Include current observed baseline:

       tests 277
       pass 277
       fail 0
       Forge contract validation passed.

10. What this release does not include

   State explicitly:

   - no tag created by TASK-0040;
   - no GitHub release created by TASK-0040;
   - no package publishing;
   - no runtime behavior changes from this release notes task;
   - no validator or CLI behavior changes from this release notes task;
   - no workflow or role contract changes from this release notes task.

11. Later v0.4.0 release checklist

   Include checklist for a later task:

   - ensure no active task;
   - confirm `docs/releases/v0.4.0.md` exists;
   - confirm tag `v0.4.0` does not already exist;
   - confirm GitHub release `v0.4.0` does not already exist;
   - run Forge status;
   - run workflow smoke if appropriate;
   - run full verify;
   - create annotated tag `v0.4.0`;
   - push tag;
   - create GitHub release using these notes;
   - verify local tag, remote tag, and GitHub release exist.

## Testing approach

Run:

    test -f docs/releases/v0.4.0.md
    grep -Fq "Forge v0.4.0 Release Notes" docs/releases/v0.4.0.md
    grep -Fq "TASK-0036" docs/releases/v0.4.0.md
    grep -Fq "TASK-0037" docs/releases/v0.4.0.md
    grep -Fq "TASK-0038" docs/releases/v0.4.0.md
    grep -Fq "TASK-0039" docs/releases/v0.4.0.md
    grep -Fq "forge next" docs/releases/v0.4.0.md
    grep -Fq "forge pr status" docs/releases/v0.4.0.md
    pnpm -C tools/forge-validator verify

Also verify changed files are limited to allowed documentation/task evidence files.

## Acceptance criteria mapping

- AC-01: create `docs/releases/v0.4.0.md`.
- AC-02: summarize v0.4.0 milestone after v0.3.0.
- AC-03: cover TASK-0036 through TASK-0039.
- AC-04: explain `forge next` and completion-aware `forge next`.
- AC-05: explain `forge pr status` and completion-branch-aware PR status.
- AC-06: include verification baseline and recommended pre-tag checks.
- AC-07: include later tagging and GitHub release checklist.
- AC-08: clearly state no tag or GitHub release is created by this task.
- AC-09: keep scope documentation-only.
- AC-10: Forge verification passes.

## Risk

Low.

The main risk is accidentally editing runtime or validator files during a release-notes-only task. The build and test steps should explicitly check the changed-file set.

## Decision

Proceed with documentation-only release notes preparation for v0.4.0.
