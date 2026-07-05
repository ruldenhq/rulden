---
schema_version: 1
task_id: TASK-0041
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0041 Plan — Release Forge v0.4.0

## Summary

Create the Forge v0.4.0 release from the completed v0.4.0 release notes.

This task performs the actual release side effects:

- create annotated git tag `v0.4.0`;
- push tag `v0.4.0` to origin;
- create GitHub release `v0.4.0` using `docs/releases/v0.4.0.md`;
- verify local tag, remote tag, and GitHub release.

## Intended release target

Tag:

    v0.4.0

Intended main commit:

    820b566f5cda0a4b9610704708c4026c4af57a66

Commit subject:

    Merge pull request #85 from puffynNeroun/chore/complete-TASK-0040

Rationale:

- TASK-0040 is completed.
- `docs/releases/v0.4.0.md` exists on `main`.
- `main` is clean and synchronized with `origin/main`.
- No active task remains on `main`.
- `forge next` recommends defining the next task.
- `forge pr status` recommends defining the next task.
- No local `v0.4.0` tag exists before release.
- No remote `v0.4.0` tag exists before release.
- No GitHub release `v0.4.0` exists before release.

The release tag must point to the completed TASK-0040 main commit, not to TASK-0041 branch commits.

## Planned file changes

Allowed task evidence files:

- `.forge/tasks/TASK-0041.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0041/plan-001.md`
- `.forge/artifacts/TASK-0041/build-report-001.md`
- `.forge/artifacts/TASK-0041/test-report-001.md`
- `.forge/artifacts/TASK-0041/review-report-001.md`

No release notes content should be edited.

No runtime, validator, CLI, workflow, role, CI, operator script, prompt generator, or completed task evidence files should be changed.

## Release execution plan

### 1. Pre-release verification

From a clean local repository, confirm:

    git switch main
    git pull --ff-only origin main
    git status --short --branch
    test -f docs/releases/v0.4.0.md
    git rev-parse HEAD
    git tag --list v0.4.0
    git ls-remote --tags origin refs/tags/v0.4.0
    gh release view v0.4.0
    node tools/forge-validator/src/cli.mjs next
    node tools/forge-validator/src/cli.mjs pr status
    pnpm -C tools/forge-validator smoke
    pnpm -C tools/forge-validator verify

Expected:

- `HEAD` is `820b566f5cda0a4b9610704708c4026c4af57a66`.
- `docs/releases/v0.4.0.md` exists.
- no local tag `v0.4.0`;
- no remote tag `v0.4.0`;
- no GitHub release `v0.4.0`;
- no active task on main before TASK-0041 task branch work;
- Forge checks pass.

### 2. Create annotated tag

Create the annotated tag on the intended main commit:

    git tag -a v0.4.0 820b566f5cda0a4b9610704708c4026c4af57a66 -m "Forge v0.4.0"

### 3. Push tag

Push the tag:

    git push origin v0.4.0

### 4. Create GitHub release

Create the GitHub release using the existing release notes:

    gh release create v0.4.0 --title "Forge v0.4.0" --notes-file docs/releases/v0.4.0.md

### 5. Verify release

Confirm:

    git tag --list v0.4.0
    git ls-remote --tags origin refs/tags/v0.4.0
    gh release view v0.4.0
    gh release view v0.4.0 --json tagName,name,isLatest,url,publishedAt

### 6. Record evidence

Record release evidence in `.forge/artifacts/TASK-0041/build-report-001.md`.

The build report should include:

- intended main commit;
- local tag verification;
- remote tag verification;
- GitHub release URL;
- GitHub release metadata;
- pre-release and post-release checks.

### 7. Tester

Tester should verify:

- local tag exists;
- remote tag exists;
- GitHub release exists;
- GitHub release points to `v0.4.0`;
- GitHub release title is `Forge v0.4.0`;
- release notes file was not modified;
- protected files were not changed;
- full Forge verification passes.

### 8. Reviewer

Reviewer should accept only if:

- release side effects are complete and verified;
- evidence is recorded;
- changed files are limited to TASK-0041 allowed files;
- `docs/releases/v0.4.0.md` remains unchanged;
- no runtime or validator behavior changes occurred.

## Acceptance criteria mapping

- AC-01: this plan identifies exact main commit `820b566f5cda0a4b9610704708c4026c4af57a66`.
- AC-02: pre-release checks are listed and must pass before release execution.
- AC-03: builder creates annotated local tag `v0.4.0`.
- AC-04: builder pushes remote tag `v0.4.0`.
- AC-05: builder creates GitHub release `v0.4.0`.
- AC-06: builder uses `docs/releases/v0.4.0.md` as GitHub release notes.
- AC-07: release evidence is recorded in TASK-0041 artifacts.
- AC-08: status, next, PR status, smoke, and verify are checked after release execution.
- AC-09: protected files remain unchanged.
- AC-10: after release execution evidence is reviewed, TASK-0041 still completes through implementation PR and completion PR flow.

## Risk

Medium.

This task performs irreversible remote release side effects:

- pushing a public git tag;
- creating a GitHub release.

Mitigation:

- confirm tag and release absence before execution;
- pin exact target commit;
- run checks before release;
- use existing release notes file;
- record evidence immediately after release;
- keep code/docs changes restricted to TASK-0041 evidence files.

## Decision

Proceed with release execution only after this plan is approved.
