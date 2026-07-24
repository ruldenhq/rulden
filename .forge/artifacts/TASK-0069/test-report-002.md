---
schema_version: 1
task_id: TASK-0069
artifact_type: test_report
attempt: 2
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0069/plan-002.md
  - .forge/artifacts/TASK-0069/build-report-003.md
  - .forge/artifacts/TASK-0069/test-report-001.md
---

# TASK-0069 Tester Retry Report

## Summary

PASS.

Tester retry verified the TASK-0069 correction against the active contract,
authoritative recovery plan, Builder attempt 3, and prior Tester failure.

The previous findings are resolved:

- `.github/workflows/npm-publish.yml` now rejects any packed filename other
  than `ruldenhq-cli-0.7.0-beta.1.tgz` before the publish handoff.
- `docs/DOGFOODING_BACKLOG.md` preserves TASK-0066's historical unavailable
  tuple and attributes the current `ruldenhq` tuple to TASK-0069.
- `docs/PUBLIC_PRODUCT_STRATEGY.md` makes the same historical/current
  distinction and uses `@ruldenhq` as the active proposed npm scope.

TASK-0069 remains `in_progress`; `docs/TASKS.md` now directs the operator to
run Reviewer for TASK-0069.

## Prior finding resolution

- **Finding 1: PASS.** The workflow checks
  `pack.filename !== 'ruldenhq-cli-0.7.0-beta.1.tgz'` and throws before writing
  `/tmp/rulden-tarball-name`.
- **Finding 2: PASS.** The dogfooding backlog records TASK-0066's unavailable
  `rulden/rulden`, `@rulden`, and `@rulden/cli` tuple, then records TASK-0069's
  superseding `ruldenhq/rulden`, `@ruldenhq`, and `@ruldenhq/cli` tuple.
- **Finding 3: PASS.** The public product strategy records the same distinction
  and lists the active package candidate as `@ruldenhq/cli`.

`test-report-001.md` remains a truthful unchanged FAIL report.

## Acceptance criteria results

- **AC-01: PASS.** `tools/forge-validator/package.json` identifies
  `@ruldenhq/cli` and `ruldenhq/rulden` while retaining version
  `0.7.0-beta.1`, binary `rulden`, Apache-2.0, Node.js `>=24 <25`,
  `yaml@2.9.0`, public access, and the approved 26-entry package inventory.
- **AC-02: PASS.** The manual npm publishing workflow guards
  `ruldenhq/rulden`, validates `@ruldenhq/cli`, explicitly asserts
  `ruldenhq-cli-0.7.0-beta.1.tgz`, preserves least privilege and OIDC
  provenance, keeps public access and the `beta` tag, and introduces no npm
  token or secret architecture.
- **AC-03: PASS.** Current documentation uses `@ruldenhq/cli` and
  `ruldenhq/rulden` for active future targets, preserves old strings only as
  historical or migration evidence, and does not claim repository transfer,
  public visibility, trusted-publisher configuration, or npm publication.
- **AC-04: PASS.** Version, distribution, and fixture tests assert the corrected
  package, repository, installed path, tarball name, unchanged `rulden`
  executable, and approved tarball inventory.
- **AC-05: PASS.** Canonical repository verification and npm pack dry-run pass
  for `@ruldenhq/cli@0.7.0-beta.1`.
- **AC-06: PASS.** Historical TASK-0069 artifacts retain their baseline hashes,
  and no completed TASK-0001..TASK-0068 contract or artifact changed.
- **AC-07: PASS.** No repository transfer, visibility mutation, workflow
  dispatch, trusted-publisher configuration, npm publication, token creation,
  push, PR, merge, tag, release, or other external mutation occurred.
- **AC-08: PASS.** Documentation defers repository transfer/public-readiness to
  a future task and trusted-publisher configuration plus first npm publication
  to a separate future task.

## Exact commands and outcomes

- `pnpm -C tools/forge-validator verify`
  - PASS: 555 tests passed, 0 failed.
  - PASS: Forge contract validation passed.
- `node --test test/distribution-contract.test.mjs`, from
  `tools/forge-validator`
  - PASS outside the sandbox: 1 test passed, 0 failed.
  - Note: an initial sandbox run failed without useful diagnostics while the
    same test passed inside canonical verification; the required rerun passed.
- `npm --cache /tmp/rulden-task-0069-tester2-npm-cache pack --dry-run --json`,
  from `tools/forge-validator`
  - PASS.
- `node -e "<package metadata assertions>"`, from `tools/forge-validator`
  - PASS.
- `git diff --check`
  - PASS.
- `node - <<'NODE' "<workflow static assertions>"`
  - PASS.
- `node - <<'NODE' "<historical/current documentation assertions>"`
  - PASS.
- `rg -n "ruldenhq-cli-0\\.7\\.0-beta\\.1\\.tgz|pack\\.filename"
  .github/workflows/npm-publish.yml`
  - PASS: exact filename assertion present before publish handoff.
- `rg -n "TASK-0066|TASK-0069|rulden/rulden|ruldenhq/rulden|@rulden/cli|@ruldenhq/cli|@rulden(?!hq)"
  --pcre2 docs/DOGFOODING_BACKLOG.md docs/PUBLIC_PRODUCT_STRATEGY.md`
  - PASS: old tuple is historical; current tuple is TASK-0069.
- `rg -n "@rulden/cli|rulden/rulden|@rulden(?!hq)" --pcre2 ...`
  - REVIEWED: remaining matches are historical, migration, contract, or
    immutable failed-attempt evidence.
- `sha256sum .forge/artifacts/TASK-0069/plan-001.md
  .forge/artifacts/TASK-0069/build-report-001.md
  .forge/artifacts/TASK-0069/plan-002.md
  .forge/artifacts/TASK-0069/build-report-002.md
  .forge/artifacts/TASK-0069/test-report-001.md
  .forge/artifacts/TASK-0069/build-report-003.md`
  - PASS.
- `node - <<'NODE' "<changed-file allowlist review>"`
  - PASS.
- `git diff --name-only -- .forge/tasks .forge/artifacts
  .github/workflows/forge-contracts.yml LICENSE
  tools/forge-validator/pnpm-lock.yaml tools/forge-validator/LICENSE
  tools/forge-validator/src/cli.mjs tools/forge-validator/src/version.mjs
  .forge/workflows/feature.yaml .forge/roles/planner.md .forge/roles/builder.md
  .forge/roles/tester.md .forge/roles/reviewer.md`
  - PASS: no tracked protected path changed.
- `git diff --name-only -- '.forge/tasks/TASK-00[0-6][0-8].yaml'
  '.forge/artifacts/TASK-00[0-6][0-8]'`
  - PASS: no completed TASK-0001..TASK-0068 contract or artifact changed.
- `git status --short --branch`
  - REVIEWED.

## Workflow review

The publishing workflow remains inert unless manually dispatched. Static review
confirmed:

- `workflow_dispatch` is the only trigger;
- the job guard requires `github.repository == 'ruldenhq/rulden'`;
- source identity asserts `GITHUB_REPOSITORY`, `GITHUB_REF`, and
  `GITHUB_EVENT_NAME`;
- package assertions require `@ruldenhq/cli` and `0.7.0-beta.1`;
- packed candidate assertions require `@ruldenhq/cli`,
  `0.7.0-beta.1`, and `ruldenhq-cli-0.7.0-beta.1.tgz`;
- the exact filename assertion occurs before `/tmp/rulden-tarball-name` is
  written and before publish can consume the tarball name;
- global permissions remain `contents: read`;
- the single `id-token: write` grant remains limited to the publishing job;
- `npm publish` keeps `--provenance --access public --tag beta`;
- no `NPM_TOKEN`, `NODE_AUTH_TOKEN`, or `secrets.*` architecture appears.

The workflow was not dispatched.

## Documentation review

`docs/DOGFOODING_BACKLOG.md` now states that TASK-0066 historically selected
the unavailable `rulden/rulden`, `@rulden`, and `@rulden/cli` tuple. It then
states that TASK-0069 supersedes that tuple with `ruldenhq/rulden`,
`@ruldenhq`, and `@ruldenhq/cli`.

`docs/PUBLIC_PRODUCT_STRATEGY.md` now makes the same distinction and lists the
first public package candidate as `@ruldenhq/cli`. The active proposed npm
scope is `@ruldenhq`, not `@rulden`.

No current documentation claims repository transfer, public visibility,
trusted-publisher configuration, or package publication has occurred.

## Package dry-run evidence

The dry-run returned:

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

No package was published.

## Changed-file and protected-file review

The worktree paths are allowed by TASK-0069, with the protected attempt-one
artifacts present only as immutable historical evidence:

- `.forge/artifacts/TASK-0069/build-report-001.md`
- `.forge/artifacts/TASK-0069/build-report-002.md`
- `.forge/artifacts/TASK-0069/build-report-003.md`
- `.forge/artifacts/TASK-0069/plan-001.md`
- `.forge/artifacts/TASK-0069/plan-002.md`
- `.forge/artifacts/TASK-0069/test-report-001.md`
- `.forge/artifacts/TASK-0069/test-report-002.md`
- `.forge/tasks/TASK-0069.yaml`
- `.github/workflows/npm-publish.yml`
- `README.md`
- `docs/DECISIONS.md`
- `docs/DISTRIBUTION.md`
- `docs/DOGFOODING_BACKLOG.md`
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/TASKS.md`
- `tools/forge-validator/README.md`
- `tools/forge-validator/package.json`
- `tools/forge-validator/test/distribution-contract.test.mjs`
- `tools/forge-validator/test/helpers/distribution-fixture.mjs`
- `tools/forge-validator/test/version.test.mjs`

No tracked protected file changed. The package lockfile, licenses, runtime
CLI/version sources, Forge workflow and role contracts, and contract workflow
are unchanged.

## Artifact integrity evidence

- `.forge/artifacts/TASK-0069/plan-001.md`:
  `94e979f3d7d1530ebe67d34ca183f514ebbdb78ff322cbfef6e35f4c1199687c`
- `.forge/artifacts/TASK-0069/build-report-001.md`:
  `bc2e0b55a7b7e1e2c221204b830f227472b857c67318dcd78fc6c587eeb4c98a`
- `.forge/artifacts/TASK-0069/plan-002.md`:
  `5bcbe06d3f390d090cbe1c873b0ea05269a7f93f867dd4e680bc139abe715f48`
- `.forge/artifacts/TASK-0069/build-report-002.md`:
  `8655256739d20e5eed914e3f10c8d78c03cda122099e0d8f460e4cd9f810c930`
- `.forge/artifacts/TASK-0069/test-report-001.md`:
  `c4ba85a96d2990e079ab6176227da09922c45019d4179f9772ddf8b74197e067`
- `.forge/artifacts/TASK-0069/build-report-003.md`:
  `c03c55f7a472898c15f0a687d893d7274dcf825192e999e10080bea1d0e8c2ed`

The retry is valid because `test-report-001.md` remains `FAIL` and unchanged.

## Remaining risks

- Repository transfer and public-readiness remain separate future work.
- npm trusted-publisher configuration and first publication remain separate
  future work.
- Public-registry installation, provenance, and cross-platform consumer
  evidence remain unavailable until those future tasks are authorized and
  completed.

## External mutation confirmation

Tester retry did not transfer or rename a repository, change visibility,
dispatch or rerun a workflow, configure a trusted publisher, publish or alter an
npm package or dist-tag, create or expose a token or secret, or create a branch,
commit, push, pull request, merge, tag, release, or deployment.

## Outcome

PASS
