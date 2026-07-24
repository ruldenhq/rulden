---
schema_version: 1
task_id: TASK-0070
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0070/plan-001.md
---

## Changed files

- `.forge/README.md`
- `.forge/artifacts/TASK-0070/build-report-001.md`
- `.forge/artifacts/TASK-0070/plan-001.md`
- `.forge/prompts/README.md`
- `.forge/prompts/builder.md`
- `.forge/prompts/completion-pr.md`
- `.forge/prompts/implementation-pr.md`
- `.forge/prompts/planner.md`
- `.forge/prompts/recovery.md`
- `.forge/prompts/reviewer.md`
- `.forge/prompts/tester.md`
- `.forge/tasks/TASK-0070.yaml`
- `.github/workflows/forge-contracts.yml`
- `.github/workflows/pages.yml`
- `.gitleaks.toml`
- `CHANGELOG.md`
- `README.md`
- `SECURITY.md`
- `docs/AI_WORKFLOW.md`
- `docs/DEMO.md`
- `docs/GITHUB_PAGES_DEMO.md`
- `docs/OPERATOR_SCRIPTS.md`
- `docs/PROMPT_TEMPLATES.md`
- `docs/TASKS.md`
- `docs/pages-demo/app.js`
- `docs/pages-demo/index.html`
- `docs/releases/v0.7.0-beta.1.md`
- `scripts/operator/check-completion-pr.sh`
- `scripts/operator/check-pr.sh`
- `scripts/operator/check-state.sh`
- `scripts/operator/create-completion-pr.sh`
- `scripts/operator/create-implementation-pr.sh`
- `scripts/operator/lib.sh`
- `scripts/operator/merge-completion-pr.sh`
- `scripts/operator/merge-implementation-pr.sh`
- `scripts/operator/post-task-check.sh`
- `scripts/operator/prompt.sh`
- `tools/forge-validator/README.md`
- `tools/forge-validator/src/cli.mjs`
- `tools/forge-validator/src/complete-task.mjs`
- `tools/forge-validator/src/completion-pr.mjs`
- `tools/forge-validator/src/finalize-artifact.mjs`
- `tools/forge-validator/src/implementation-pr.mjs`
- `tools/forge-validator/src/merge-pr.mjs`
- `tools/forge-validator/src/next.mjs`
- `tools/forge-validator/src/operator-runner.mjs`
- `tools/forge-validator/src/post-task-check.mjs`
- `tools/forge-validator/src/pr-status.mjs`
- `tools/forge-validator/src/pr-watch.mjs`
- `tools/forge-validator/src/prompt.mjs`
- `tools/forge-validator/src/release-status.mjs`
- `tools/forge-validator/src/scaffold-artifact.mjs`
- `tools/forge-validator/src/scaffold-task.mjs`
- `tools/forge-validator/src/stage-task.mjs`
- `tools/forge-validator/src/status.mjs`
- `tools/forge-validator/src/test-runner.mjs`
- `tools/forge-validator/src/validate.mjs`
- `tools/forge-validator/src/workflow-smoke.mjs`
- `tools/forge-validator/test/cli.test.mjs`
- `tools/forge-validator/test/create-completion-pr.test.mjs`
- `tools/forge-validator/test/distribution-contract.test.mjs`
- `tools/forge-validator/test/global-prefix-install.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`
- `tools/forge-validator/test/helpers/validator-fixture.mjs`
- `tools/forge-validator/test/implementation-pr.test.mjs`
- `tools/forge-validator/test/merge-pr.test.mjs`
- `tools/forge-validator/test/next.test.mjs`
- `tools/forge-validator/test/operator-compact-output.test.mjs`
- `tools/forge-validator/test/operator-help.test.mjs`
- `tools/forge-validator/test/operator-runner.test.mjs`
- `tools/forge-validator/test/post-task-check.test.mjs`
- `tools/forge-validator/test/pr-status.test.mjs`
- `tools/forge-validator/test/pr-watch.test.mjs`
- `tools/forge-validator/test/prompt.test.mjs`
- `tools/forge-validator/test/release-status.test.mjs`
- `tools/forge-validator/test/security-history-scan.test.mjs`
- `tools/forge-validator/test/status.test.mjs`
- `tools/forge-validator/test/test-runner.test.mjs`
- `tools/forge-validator/test/workflow-smoke.test.mjs`

## Implementation summary

- Reworked the current public onboarding surface around the Rulden product name, the `@ruldenhq/cli@0.7.0-beta.1` package candidate, and the `rulden` executable.
- Preserved `.forge` as the documented version-1 compatibility namespace and left completed task contracts, completed artifacts, historical release evidence, package metadata, lockfile, licenses, and protected release workflows unchanged.
- Aligned current CLI output, operator guidance, prompt templates, current workflow documentation, and the Pages demo with Rulden.
- Added `SECURITY.md`, `CHANGELOG.md`, and truthful `v0.7.0-beta.1` candidate notes without claiming repository transfer or npm publication.
- Added an isolated offline global-prefix tarball consumer test that verifies the packed global `rulden` executable outside the source checkout.
- Pinned all third-party Actions in the required contract and Pages workflows to reviewed immutable commit SHAs while preserving existing permissions.
- Kept the approved package tarball at exactly 26 entries.

## Acceptance criteria mapping

- **AC-01 - satisfied:** Current runtime output, generated operator guidance, active scripts, current documentation, and Pages use Rulden and `rulden`. Historical Forge identity remains only where preserved evidence or compatibility explanation requires it.
- **AC-02 - satisfied:** The root and package READMEs document `npm install -g @ruldenhq/cli@0.7.0-beta.1`, `rulden --version`, `rulden --help`, and exact project-local installation.
- **AC-03 - satisfied:** `tools/forge-validator/test/global-prefix-install.test.mjs` packs the candidate and `yaml`, installs them into an isolated npm global prefix, and executes the installed binary outside the source checkout.
- **AC-04 - satisfied:** Targeted stale repository links, the 214-test baseline, Pixardia roadmap content, and unsupported global-installation denial were removed from current onboarding surfaces. The documentation does not claim transfer or publication occurred.
- **AC-05 - satisfied:** `SECURITY.md`, `CHANGELOG.md`, and `docs/releases/v0.7.0-beta.1.md` exist and distinguish the local candidate from later external launch work.
- **AC-06 - satisfied:** Required public CI and Pages Actions are pinned to full reviewed commit SHAs, with least-privilege permissions preserved.
- **AC-07 - satisfied:** Package name, version, binary, Apache-2.0 licensing, Node range, `yaml@2.9.0`, public access, and the 26-entry tarball inventory remain unchanged.
- **AC-08 - satisfied:** Canonical verification, isolated global-prefix testing, npm pack dry-run, protected-file hashes, and historical-evidence hashes pass.
- **AC-09 - satisfied:** No repository transfer, visibility change, workflow dispatch, npm publishing configuration, publication, credential creation, branch, commit, push, pull request, merge, tag, release, or deployment was performed.

## Checks run

- `node --check docs/pages-demo/app.js` - passed.
- `bash -n` for current operator scripts - passed.
- YAML parsing for `.github/workflows/forge-contracts.yml` and `.github/workflows/pages.yml` - passed.
- Immutable Action reference audit - passed.
- `node --test test/global-prefix-install.test.mjs` - passed.
- `pnpm -C tools/forge-validator verify` - passed with 557 tests and contract validation.
- `npm pack --dry-run --json` - passed for `@ruldenhq/cli@0.7.0-beta.1` with 26 entries.
- Package contract inspection - passed.
- Protected-file hash verification - passed.
- TASK-0001 through TASK-0069 and historical release evidence hash verification - passed.
- `git diff --check` - passed.
- TASK-0070 allowed-file boundary audit - passed.

## Known limitations

- The package is still a local beta candidate and is not claimed as published to npm.
- The intended public repository is not claimed as transferred, renamed, or publicly configured.
- Trusted publishing, provenance verification, public-registry cross-platform consumer testing, GitHub prerelease creation, repository governance, and Pages environment configuration remain separate external tasks.
- Node.js support remains `>=24 <25`.
- `.forge` remains the version-1 compatibility namespace and was not migrated.
