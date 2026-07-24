---
schema_version: 1
task_id: TASK-0069
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: FAIL
input_artifacts:
  - .forge/artifacts/TASK-0069/plan-002.md
  - .forge/artifacts/TASK-0069/build-report-002.md
---

# TASK-0069 Test Report

## Summary

FAIL.

The corrected local package passes canonical verification, package dry-run,
installed-consumer testing, metadata assertions, allowed-file review, and
protected-history checks. The implementation cannot receive `PASS` because:

1. `.github/workflows/npm-publish.yml` does not assert that the packed filename
   is exactly `ruldenhq-cli-0.7.0-beta.1.tgz`; it accepts and publishes whatever
   `pack.filename` npm returns.
2. `docs/DOGFOODING_BACKLOG.md` and `docs/PUBLIC_PRODUCT_STRATEGY.md`
   attribute recovery identities to the historical TASK-0066 decision instead
   of distinguishing TASK-0066 history from the TASK-0069 supersession.
   `docs/PUBLIC_PRODUCT_STRATEGY.md` also retains `@rulden` as the active
   proposed npm scope beside the corrected package.

TASK-0069 remains `in_progress`. The task board remains at Tester rather than
advancing to Reviewer.

## Inspected files

- `.forge/tasks/TASK-0069.yaml`
- `.forge/artifacts/TASK-0069/plan-002.md`
- `.forge/artifacts/TASK-0069/build-report-002.md`
- `.forge/artifacts/TASK-0069/plan-001.md`
- `.forge/artifacts/TASK-0069/build-report-001.md`
- `.github/workflows/npm-publish.yml`
- `README.md`
- `docs/DECISIONS.md`
- `docs/DISTRIBUTION.md`
- `docs/DOGFOODING_BACKLOG.md`
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/TASKS.md`
- `tools/forge-validator/package.json`
- `tools/forge-validator/README.md`
- `tools/forge-validator/test/distribution-contract.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`
- `tools/forge-validator/test/version.test.mjs`

## Acceptance criteria results

- **AC-01: PASS.** Package metadata uses `@ruldenhq/cli` and
  `ruldenhq/rulden`; version, binary, license, Node.js range, dependency,
  public access, and the 26-file package inventory remain unchanged.
- **AC-02: FAIL.** Repository and package guards, manual trigger, least
  privilege, OIDC, provenance, public access, and `beta` behavior are present,
  but the required exact `ruldenhq-cli-0.7.0-beta.1.tgz` workflow assertion is
  absent.
- **AC-03: FAIL.** Most current documentation uses the corrected identities and
  correctly denies external mutation. However, `docs/DOGFOODING_BACKLOG.md`
  says TASK-0066 selected `@ruldenhq/cli`, while
  `docs/PUBLIC_PRODUCT_STRATEGY.md` says TASK-0066 selected
  `ruldenhq/rulden` and `@ruldenhq/cli` while still listing scope `@rulden`.
  These are not clearly labeled current TASK-0069 supersessions and falsify or
  contradict the historical TASK-0066 identity record.
- **AC-04: PASS.** Version and distribution tests assert the corrected package,
  repository, and tarball identities. The fixture resolves
  `node_modules/@ruldenhq/cli`.
- **AC-05: PASS.** Canonical verification passed 555/555 tests and Forge
  contract validation; npm dry-run inspection passed.
- **AC-06: PASS.** Attempt-one historical hashes match the Builder baseline,
  and completed TASK-0001..TASK-0068 contracts and artifacts show no diff.
- **AC-07: PASS.** Tester performed no external mutation and found no
  implementation evidence of one.
- **AC-08: PASS.** Current recovery documentation separates future repository
  transfer/public-readiness from trusted-publisher configuration and first npm
  publication.

## Exact commands and outcomes

### Canonical and targeted tests

- `pnpm -C tools/forge-validator verify`
  - PASS: 555 tests, 555 passed, 0 failed.
  - PASS: Forge contract validation.
- `node --test test/distribution-contract.test.mjs`, from
  `tools/forge-validator`
  - PASS: the npm-compatible tarball installed and ran independently of the
    source checkout.

### Package metadata and dry-run

- `npm --cache /tmp/rulden-task-0069-tester-npm-cache pack --dry-run --json`,
  from `tools/forge-validator`
  - PASS.
- `node -e "<package metadata assertions>"`, from `tools/forge-validator`
  - PASS for name, repository, bugs URL, version, private flag, module type,
    binary, license, Node.js range, `yaml` dependency, and public access.

### Formatting, identity, workflow, and integrity

- `git diff --check`
  - PASS.
- `git diff --name-only`
  - PASS after comparison with TASK-0069 `allowed_files`.
- `git ls-files --others --exclude-standard`
  - PASS after comparison with TASK-0069 `allowed_files` and immutable
    attempt-one historical artifacts.
- `rg -n "@rulden/cli|rulden/rulden" README.md docs
  .github/workflows/npm-publish.yml tools/forge-validator/README.md
  tools/forge-validator/package.json tools/forge-validator/test
  .forge/tasks/TASK-0069.yaml .forge/artifacts/TASK-0069/plan-002.md
  .forge/artifacts/TASK-0069/build-report-002.md`
  - REVIEWED: remaining exact old package/repository matches are historical or
    migration descriptions.
- `rg -n "@rulden(?!hq)" --pcre2 README.md docs/DISTRIBUTION.md
  docs/DOGFOODING_BACKLOG.md docs/PUBLIC_PRODUCT_STRATEGY.md
  tools/forge-validator/README.md`
  - FAIL: found the inconsistent active scope `@rulden` in
    `docs/PUBLIC_PRODUCT_STRATEGY.md`.
- `rg -n "ruldenhq-cli-0\\.7\\.0-beta\\.1\\.tgz"
  .github/workflows/npm-publish.yml`
  - FAIL: no exact tarball filename assertion found.
- `test "$(rg -c 'id-token: write'
  .github/workflows/npm-publish.yml)" = 1`
  - PASS.
- `sha256sum .forge/artifacts/TASK-0069/plan-001.md
  .forge/artifacts/TASK-0069/build-report-001.md`
  - PASS; hashes match the Builder baseline.
- `git diff --name-only -- .forge/tasks .forge/artifacts
  .github/workflows/forge-contracts.yml LICENSE
  tools/forge-validator/pnpm-lock.yaml tools/forge-validator/LICENSE
  tools/forge-validator/src/cli.mjs tools/forge-validator/src/version.mjs
  .forge/workflows/feature.yaml .forge/roles/planner.md
  .forge/roles/builder.md .forge/roles/tester.md
  .forge/roles/reviewer.md`
  - PASS: no tracked protected or completed-task path changed.
- `git status --short --branch`
  - REVIEWED: only the TASK-0069 worktree is present.

## Package dry-run evidence

- id: `@ruldenhq/cli@0.7.0-beta.1`
- name: `@ruldenhq/cli`
- version: `0.7.0-beta.1`
- filename: `ruldenhq-cli-0.7.0-beta.1.tgz`
- packed size: 68733 bytes
- unpacked size: 325682 bytes
- entry count: 26
- bundled dependencies: none
- SHA-1: `567341f9c5eb1ef28498a257bbd93bdf0defaa65`
- integrity:
  `sha512-0/z+KzLeNTdngfGUjQTo+FI6PeNajMJl+SlG9Q8WTTpwnDp/M73jYOAgwfEN7I99wR75HRRZcye3Wg3ejoNAHA==`

The inventory contains the approved package metadata, README, Apache-2.0
license, and runtime sources. Tests, lockfiles, workflows, lifecycle data, and
bundled dependencies are excluded.

## Publishing workflow review

PASS:

- `workflow_dispatch` is the only trigger.
- The repository guard and source assertion use `ruldenhq/rulden`.
- Package and packed-name assertions use `@ruldenhq/cli`.
- Repository visibility and `main` guards remain.
- Global and job `contents: read` permissions remain.
- The single `id-token: write` grant is limited to the publishing job.
- Provenance, public access, and the `beta` dist-tag remain.
- No `NPM_TOKEN`, `NODE_AUTH_TOKEN`, or `secrets.*` architecture appears.

FAIL:

- The workflow does not compare `pack.filename` with
  `ruldenhq-cli-0.7.0-beta.1.tgz`. It writes npm's returned value to a temporary
  file and later publishes that value.

The workflow was inspected statically and was not dispatched.

## Changed-file and protected-file review

Every implementation and lifecycle path observed in the worktree is listed in
TASK-0069 `allowed_files`, except the two explicitly protected attempt-one
artifacts that pre-existed this Tester run and retain their baseline hashes.

No tracked protected file changed. No completed TASK-0001..TASK-0068 contract
or artifact changed. The package lockfile, licenses, runtime CLI/version
sources, Forge workflow/role contracts, and contract workflow are unchanged.

## Historical integrity evidence

- `.forge/artifacts/TASK-0069/plan-001.md`:
  `94e979f3d7d1530ebe67d34ca183f514ebbdb78ff322cbfef6e35f4c1199687c`
- `.forge/artifacts/TASK-0069/build-report-001.md`:
  `bc2e0b55a7b7e1e2c221204b830f227472b857c67318dcd78fc6c587eeb4c98a`

The artifact bytes match the hashes recorded before Tester work.

## Remaining risks and required correction

- Add an explicit workflow assertion that `pack.filename` equals
  `ruldenhq-cli-0.7.0-beta.1.tgz`.
- Correct `docs/DOGFOODING_BACKLOG.md` and
  `docs/PUBLIC_PRODUCT_STRATEGY.md` so TASK-0066's old tuple remains truthful
  historical evidence and TASK-0069's replacement tuple is clearly identified
  as the current superseding target, including scope `@ruldenhq`.
- Rerun Builder and Tester checks after those allowed-file corrections.
- Repository transfer/public-readiness, trusted-publisher configuration, npm
  publication, public-registry installation, provenance, and cross-platform
  evidence remain explicitly deferred.

## External mutation confirmation

Tester did not transfer or rename a repository, change visibility, dispatch or
rerun a workflow, configure a trusted publisher, publish or alter an npm
package or dist-tag, create or expose a token or secret, or create a branch,
commit, push, pull request, merge, tag, release, or deployment.

## Outcome

FAIL
