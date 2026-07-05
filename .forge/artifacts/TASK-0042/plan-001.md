---
schema_version: 1
task_id: TASK-0042
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# Plan

## Summary

Add a read-only Forge release status command.

TASK-0042 should turn the manual release verification pain discovered during v0.4.0 into a safe operator command. The command must inspect release state for a provided tag, expected target commit, expected release title, release notes file, local tag, remote tag, peeled remote tag target, and GitHub Release metadata.

The command is verification-only. It must not create, push, delete, edit, tag, release, or mutate repository state.

## Task Interpretation

This task is not a new release flow and not a release executor. It is a release sanity-check command.

The command should answer one operator question:

Is release TAG correctly present locally, remotely, and on GitHub, and does it point to the expected target commit/title/metadata?

The command must support the known v0.4.0 nuance: the release tag can correctly point to an earlier release target commit while main has moved forward because release evidence and completion flow were committed later.

The command should prefer pure testable functions for parsing, evaluation, status computation, and rendering. Live git and gh calls should be isolated behind a thin collection wrapper.

## Scope

In scope:

- Add CLI routing for release status.
- Add tools/forge-validator/src/release-status.mjs.
- Require --tag, --target, and --title.
- Support optional --notes path override.
- Support optional --remote with origin as default.
- Derive conventional release notes path as docs/releases/TAG.md.
- Verify release notes file existence.
- Verify local tag existence and peeled local target via git rev-parse TAG^{}.
- Verify remote tag existence and peeled remote target via git ls-remote.
- Verify GitHub Release metadata via gh release view.
- Use only supported gh JSON fields:
  - tagName
  - name
  - url
  - publishedAt
  - targetCommitish
  - isDraft
  - isPrerelease
- Explicitly avoid isLatest.
- Render clear success and failure output.
- Exit 0 only when the release state is valid.
- Exit non-zero for missing required args, mismatches, missing release state, malformed data, git failures, or gh failures.
- Add focused unit tests for parsing, evaluation, rendering, success cases, and failure cases.
- Add CLI routing tests.
- Run full Forge verification.
- Keep existing v0.4.0 tag and GitHub Release unchanged.

Out of scope:

- Creating tags.
- Pushing tags.
- Deleting tags.
- Creating GitHub Releases.
- Editing GitHub Releases.
- Deleting GitHub Releases.
- Editing release notes.
- Mutating task files from the release status command.
- Mutating docs from the release status command.
- Changing release flow scripts.
- Changing GitHub Actions.
- Adding a TUI, UI, agent runner, bootstrap flow, or unrelated workflow feature.
- Changing existing release notes for v0.2.0, v0.2.1, v0.2.2, v0.3.0, or v0.4.0.

## Allowed Files

Builder may modify only:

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

Planner created this artifact as the only Planner write:

- .forge/artifacts/TASK-0042/plan-001.md

## Protected Files

Builder must not modify:

- README.md
- AGENTS.md
- docs/PRODUCT_SPEC.md
- docs/DECISIONS.md
- docs/releases/v0.2.0.md
- docs/releases/v0.2.1.md
- docs/releases/v0.2.2.md
- docs/releases/v0.3.0.md
- docs/releases/v0.4.0.md
- .github/workflows/forge-contracts.yml
- .forge/workflows/feature.yaml
- .forge/roles/planner.md
- .forge/roles/builder.md
- .forge/roles/tester.md
- .forge/roles/reviewer.md
- .forge/roles/recovery.md
- scripts/operator/create-implementation-pr.sh
- scripts/operator/merge-implementation-pr.sh
- scripts/operator/create-completion-pr.sh
- scripts/operator/merge-completion-pr.sh
- scripts/operator/post-task-check.sh
- scripts/operator/prompt.sh
- completed TASK-0001 through TASK-0041 contracts and artifacts
- existing release tags
- existing GitHub Releases

## Implementation Plan

1. Add release-status module.

   Create tools/forge-validator/src/release-status.mjs with pure functions such as:

   - parseReleaseStatusArgs(argv)
   - releaseNotesPathForTag(tag)
   - parseLsRemoteTagOutput(output, tag)
   - evaluateLocalTag(input)
   - evaluateRemoteTag(input)
   - evaluateGitHubRelease(input)
   - computeReleaseStatus(input)
   - renderReleaseStatus(status)

   Add a collection wrapper that calls git and gh:

   - git rev-parse TAG^{}
   - git ls-remote --tags REMOTE refs/tags/TAG*
   - gh release view TAG --json tagName,name,url,publishedAt,targetCommitish,isDraft,isPrerelease

2. Add CLI routing.

   Update tools/forge-validator/src/cli.mjs so:

   - release status routes to release-status.mjs
   - help output documents the command
   - existing commands continue to route unchanged

3. Add tests.

   Add tools/forge-validator/test/release-status.test.mjs covering:

   - required argument parsing
   - optional --notes
   - optional --remote
   - conventional release notes path
   - remote annotated tag peeled target parsing
   - remote lightweight tag behavior if supported
   - local tag success and mismatch evaluation
   - remote tag success, missing tag, missing peeled target, and mismatch evaluation
   - GitHub Release success
   - missing GitHub Release
   - tag/title mismatch
   - draft release rejection
   - prerelease rejection
   - malformed GitHub metadata
   - success rendering
   - failure rendering

4. Extend CLI tests.

   Update tools/forge-validator/test/cli.test.mjs to verify:

   - release status resolves to the release status command
   - release status strips the optional -- separator
   - existing command routing remains unchanged

5. Verify live v0.4.0 state read-only.

   After implementation and unit tests pass, run the new command against the known v0.4.0 release target:

   node tools/forge-validator/src/cli.mjs release status -- --tag v0.4.0 --target 820b566f5cda0a4b9610704708c4026c4af57a66 --title "Forge v0.4.0"

   This check must not mutate the working tree, tags, GitHub Release, release notes, task files, or docs.

## Acceptance Criteria Mapping

- AC-01: Covered by CLI routing implementation and cli.test.mjs.
- AC-02: Covered by parseReleaseStatusArgs tests.
- AC-03: Covered by read-only implementation boundaries and git status checks before and after live smoke.
- AC-04: Covered by live v0.4.0 status check after implementation.
- AC-05: Covered by local tag evaluation tests.
- AC-06: Covered by local target mismatch tests.
- AC-07: Covered by remote tag evaluation tests.
- AC-08: Covered by remote peeled target mismatch tests.
- AC-09: Covered by GitHub Release missing/failure tests.
- AC-10: Covered by GitHub Release tag/title/draft/prerelease tests.
- AC-11: Covered by release notes existence tests.
- AC-12: Covered by implementation inspection and tests that use only supported gh fields.
- AC-13: Covered by release-status.test.mjs and cli.test.mjs.
- AC-14: Covered by pnpm -C tools/forge-validator verify.
- AC-15: Covered by git/tag/release read-only checks and reviewer inspection.

## Verification Plan

Run these checks during Builder, Tester, and Reviewer phases as appropriate:

- node tools/forge-validator/src/cli.mjs release status --help, if implemented
- node tools/forge-validator/src/cli.mjs release status -- --tag v0.4.0 --target 820b566f5cda0a4b9610704708c4026c4af57a66 --title "Forge v0.4.0"
- git status --short --branch before and after the live release status command
- git tag -l v0.4.0 before and after the live release status command
- gh release view v0.4.0 --json tagName,name,url,publishedAt,targetCommitish,isDraft,isPrerelease
- pnpm -C tools/forge-validator test
- pnpm -C tools/forge-validator verify
- node tools/forge-validator/src/cli.mjs next
- node tools/forge-validator/src/cli.mjs pr status

## Risks

- Remote tag parsing can be subtle for annotated tags because git ls-remote returns both refs/tags/TAG and refs/tags/TAG^{}.
- GitHub CLI field support differs by installed gh version; this task must not use isLatest.
- Live release checks depend on authenticated gh access; unit tests must remain network-free.
- A command named release status must stay read-only. Any future release execution behavior belongs in a separate task.
- The v0.4.0 tag target intentionally differs from current main HEAD; implementation must compare against the supplied --target, not main.

## Open Questions

None.

## Outcome

READY_FOR_APPROVAL
