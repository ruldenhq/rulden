---
schema_version: 1
task_id: TASK-0042
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0042/plan-001.md
---

# Build Report

## Summary

Implemented a read-only Forge release status command.

The command verifies a release tag against an expected target commit and GitHub Release title. It checks release notes, local tag target, remote tag peeled target, and GitHub Release metadata without mutating repository or GitHub state.

## Files Changed

- tools/forge-validator/src/release-status.mjs
- tools/forge-validator/src/cli.mjs
- tools/forge-validator/test/release-status.test.mjs
- tools/forge-validator/test/cli.test.mjs
- tools/forge-validator/package.json
- .forge/artifacts/TASK-0042/build-report-001.md

## Implementation Details

Added tools/forge-validator/src/release-status.mjs with pure functions for:

- argument parsing
- conventional release notes path derivation
- git ls-remote tag parsing
- local tag evaluation
- remote tag evaluation
- GitHub Release metadata evaluation
- release status aggregation
- human-readable rendering

Added a thin live collection wrapper that calls:

- git rev-parse TAG^{}
- git ls-remote --tags REMOTE refs/tags/TAG*
- gh release view TAG --json tagName,name,url,publishedAt,targetCommitish,isDraft,isPrerelease

The GitHub Release JSON fields intentionally do not include isLatest.

Updated the Forge CLI so:

- forge release status routes to release-status.mjs
- forge release status --help works
- help output lists the new command

Added tests for:

- required argument handling
- optional --notes and --remote
- remote annotated tag parsing
- local tag success, missing, and mismatch states
- remote tag success, missing tag, missing peeled target, and mismatch states
- GitHub Release success, missing, tag/title mismatch, draft, prerelease, and malformed metadata states
- release status aggregation
- success and failure rendering
- CLI routing and help dispatch

## Read-only Boundary

The release status command only reads repository, git remote, release notes, and GitHub Release metadata.

It does not:

- create tags
- push tags
- delete tags
- create GitHub Releases
- edit GitHub Releases
- delete GitHub Releases
- edit release notes
- mutate task files
- mutate docs
- change release scripts
- change GitHub Actions

## Verification Performed

- pnpm -C tools/forge-validator test
- node tools/forge-validator/src/cli.mjs release status --help
- pnpm -C tools/forge-validator verify

## Notes

The live v0.4.0 release status check is intentionally left for Tester phase. Builder verified implementation, CLI routing, and unit coverage without invoking live GitHub release state.

## Outcome

READY_FOR_TEST
