---
schema_version: 1
task_id: TASK-0042
artifact_type: review_report
attempt: 1
producing_role: reviewer
outcome: ACCEPT
input_artifacts:
  - .forge/artifacts/TASK-0042/plan-001.md
  - .forge/artifacts/TASK-0042/build-report-001.md
  - .forge/artifacts/TASK-0042/test-report-001.md
---

# Review Report

## Summary

TASK-0042 is accepted.

The implementation adds a read-only Forge release status command that verifies release notes, local tag target, remote peeled tag target, and GitHub Release metadata for a supplied tag/target/title. The command routes through the existing Forge CLI, has focused unit coverage, and passed live v0.4.0 verification without mutating repository or release state.

## Review Checks

Reviewed:

- TASK-0042 contract scope.
- Planner artifact.
- Builder report.
- Tester report.
- Changed files against allowed scope.
- CLI routing changes.
- release-status.mjs implementation.
- release-status.test.mjs coverage.
- cli.test.mjs routing coverage.
- package.json test script update.
- Absence of unsupported isLatest usage.
- Live v0.4.0 release status command behavior.
- Working tree/tag read-only checks before and after live command.
- Full Forge verification.

## Scope Review

Changed files are within TASK-0042 allowed scope:

- .forge/tasks/TASK-0042.yaml
- docs/TASKS.md
- .forge/artifacts/TASK-0042/plan-001.md
- .forge/artifacts/TASK-0042/build-report-001.md
- .forge/artifacts/TASK-0042/test-report-001.md
- .forge/artifacts/TASK-0042/review-report-001.md
- tools/forge-validator/src/cli.mjs
- tools/forge-validator/src/release-status.mjs
- tools/forge-validator/test/cli.test.mjs
- tools/forge-validator/test/release-status.test.mjs
- tools/forge-validator/package.json

No protected release notes, workflow files, role files, CI files, operator scripts, completed task artifacts, tags, or GitHub Releases are intentionally modified by this task.

## Functional Review

Accepted behavior:

- `forge release status` routes to `release-status.mjs`.
- `forge release status --help` renders help and exits 0.
- Missing required `--tag`, `--target`, and `--title` arguments fail non-zero.
- Conventional release notes path is derived as `docs/releases/TAG.md`.
- Local tag target is checked via `git rev-parse TAG^{}`.
- Remote tag peeled target is checked via `git ls-remote --tags`.
- GitHub Release metadata is checked with supported fields only:
  - tagName
  - name
  - url
  - publishedAt
  - targetCommitish
  - isDraft
  - isPrerelease
- Unsupported `isLatest` is not used.
- Valid v0.4.0 release state renders verified status and exits 0.

## Read-only Review

The command is accepted as read-only for TASK-0042 scope.

Reviewer verified that the live v0.4.0 status command did not change:

- working tree state
- local tag target
- remote peeled tag target

The command does not create, edit, push, delete, or mutate tags, releases, release notes, docs, task files, or GitHub state.

## Test Review

Accepted test coverage:

- argument parsing
- optional separator parsing
- optional `--notes`
- optional `--remote`
- release notes path derivation
- remote annotated tag parsing
- local tag success, missing, and mismatch evaluation
- remote tag success, missing, missing peeled target, and mismatch evaluation
- GitHub Release success, missing, tag/title mismatch, draft, prerelease, and malformed metadata evaluation
- release status aggregation
- success rendering
- failure rendering
- CLI routing
- CLI help dispatch

Full Forge verification passed after Tester and during Reviewer.

## Acceptance Criteria

Accepted:

- AC-01: CLI routes release status to the release status command.
- AC-02: release status requires --tag, --target, and --title.
- AC-03: release status is read-only and does not mutate repository or GitHub state.
- AC-04: valid v0.4.0 release state renders verified status and exits 0.
- AC-05: missing local tag is reported clearly and exits non-zero.
- AC-06: local tag target mismatch is reported clearly and exits non-zero.
- AC-07: missing remote tag is reported clearly and exits non-zero.
- AC-08: remote peeled target mismatch is reported clearly and exits non-zero.
- AC-09: missing GitHub Release is reported clearly and exits non-zero.
- AC-10: GitHub Release tag, title, draft, or prerelease mismatch is reported clearly and exits non-zero.
- AC-11: missing release notes file is reported clearly and exits non-zero.
- AC-12: implementation uses supported gh release view JSON fields only and does not use isLatest.
- AC-13: unit tests cover argument parsing, remote tag parsing, GitHub Release evaluation, success rendering, and failure rendering.
- AC-14: full Forge verification passes.
- AC-15: existing v0.4.0 tag and GitHub Release are not changed.

## Concerns

No blocking concerns.

One future improvement is to add a `release status` package script alias if this command becomes frequently used outside the Forge CLI, but that is outside TASK-0042 and not required for acceptance.

## Decision

ACCEPT

## Outcome

ACCEPT
