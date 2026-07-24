---
schema_version: 1
task_id: TASK-0069
artifact_type: build_report
attempt: 2
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0069/plan-002.md
---

# TASK-0069 Build Report

## Changed files

- `.forge/tasks/TASK-0069.yaml`
- `.forge/artifacts/TASK-0069/build-report-002.md`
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

The distribution fixture helper was added to `allowed_files` with explicit
operator authorization after the first verification run exposed its active
installed-package path as the one remaining old-identity reference.

## Implementation summary

- Corrected active package references from `@rulden/cli` to
  `@ruldenhq/cli`.
- Corrected active repository references from `rulden/rulden` to
  `ruldenhq/rulden`.
- Updated package metadata, inert publishing-workflow guards and assertions,
  distribution/version tests, the installed-package fixture path, and current
  documentation.
- Preserved `Rulden`, executable `rulden`, version `0.7.0-beta.1`,
  Apache-2.0, Node.js `>=24 <25`, `yaml@2.9.0`, public npm access, the
  approved tarball inventory, and runtime behavior.
- Kept historical old-identity statements only where they record TASK-0066,
  TASK-0068, or the blocked TASK-0069 attempt truthfully.
- Advanced TASK-0069 to `in_progress` and set the task board's next action to
  Tester.

## Acceptance-criteria mapping

- **AC-01:** `tools/forge-validator/package.json` now identifies
  `@ruldenhq/cli` and `ruldenhq/rulden`; direct metadata assertions and the
  package dry-run confirm all required invariants and the 26-file inventory.
- **AC-02:** `.github/workflows/npm-publish.yml` uses the corrected repository,
  package, and tarball identities while retaining manual dispatch,
  least-privilege permissions, OIDC provenance, public access, and the `beta`
  tag without npm tokens.
- **AC-03:** Current README and documentation references use the corrected
  identities, describe the package as unpublished, and do not claim repository
  transfer, public visibility, trusted-publisher configuration, or publication.
- **AC-04:** Version, distribution, and fixture tests assert
  `@ruldenhq/cli`, `ruldenhq-cli-0.7.0-beta.1.tgz`, and the unchanged
  executable and package contract.
- **AC-05:** Canonical verification passes 555/555 tests, and the npm package
  dry-run succeeds for `@ruldenhq/cli@0.7.0-beta.1`.
- **AC-06:** Attempt-one plan and build report retain their original SHA-256
  digests, and no completed TASK-0001..TASK-0068 contract or artifact changed.
- **AC-07:** This build performed no external mutation.
- **AC-08:** Current documentation defers repository transfer/public-readiness
  and trusted-publisher configuration/first publication to separate future
  tasks.

## Checks run and outcomes

- `pnpm -C tools/forge-validator verify`: passed, 555 tests passed and 0
  failed; Forge contract validation passed.
- Direct package metadata assertion: passed for package, repository, bugs URL,
  version, executable, license, Node.js range, dependency, and public access.
- `npm --cache /tmp/rulden-task-0069-npm-cache pack --dry-run --json`: passed.
- `git diff --check`: passed.
- Exact changed-file review against `allowed_files`: passed.
- Active old-identity search: passed; remaining matches are confined to the
  task's migration language and explicitly historical documentation.
- Static workflow review: passed for manual trigger, repository and package
  guards, permissions, OIDC provenance, public access, `beta` tag, and absence
  of npm token/secret references.
- Protected and historical integrity checks: passed.
- `git status --short --branch`: reviewed; only the approved TASK-0069
  worktree changes are present.

The first canonical verification run in attempt 2 passed 554 of 555 tests and
identified the still-active fixture path `node_modules/@rulden/cli`. After the
operator explicitly authorized adding that helper to `allowed_files` and
correcting it, canonical verification passed 555 of 555.

## Package dry-run evidence

The dry-run returned:

- package: `@ruldenhq/cli`
- version: `0.7.0-beta.1`
- filename: `ruldenhq-cli-0.7.0-beta.1.tgz`
- entry count: 26
- unpacked size: 325682 bytes
- bundled dependencies: none

The inventory contains the approved `LICENSE`, `README.md`, `package.json`,
and runtime source files. No package was published.

## Protected and historical integrity evidence

- `.forge/artifacts/TASK-0069/plan-001.md`:
  `94e979f3d7d1530ebe67d34ca183f514ebbdb78ff322cbfef6e35f4c1199687c`
- `.forge/artifacts/TASK-0069/build-report-001.md`:
  `bc2e0b55a7b7e1e2c221204b830f227472b857c67318dcd78fc6c587eeb4c98a`

Neither historical artifact changed. No protected file and no completed
TASK-0001..TASK-0068 contract or artifact was modified.

## Known limitations

- The GitHub repository has not been transferred, renamed, or made public.
- npm trusted-publisher configuration has not been created or changed.
- `@ruldenhq/cli@0.7.0-beta.1` has not been published.
- Public-registry installation, provenance, and cross-platform consumer
  evidence remain unavailable until separately authorized future tasks.

## External mutation confirmation

No repository transfer, visibility change, workflow dispatch, trusted-publisher
configuration, npm publication, dist-tag change, token or secret operation,
branch, commit, push, pull request, merge, tag, release, or other external
mutation occurred.

## Outcome

`READY_FOR_TEST`
