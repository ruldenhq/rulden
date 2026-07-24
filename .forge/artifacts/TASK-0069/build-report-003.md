---
schema_version: 1
task_id: TASK-0069
artifact_type: build_report
attempt: 3
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0069/plan-002.md
  - .forge/artifacts/TASK-0069/test-report-001.md
---

# TASK-0069 Builder Correction Report

## Summary

Resolved the two findings recorded by Tester attempt 1 without changing the
approved package contract or lifecycle state.

The publishing workflow now fails closed unless npm returns the exact tarball
filename `ruldenhq-cli-0.7.0-beta.1.tgz`. The dogfooding backlog and public
product strategy now preserve TASK-0066's unavailable identity tuple as
historical evidence and clearly identify TASK-0069's `ruldenhq` tuple as the
current local target.

## Changed files

- `.forge/tasks/TASK-0069.yaml`
- `.forge/artifacts/TASK-0069/build-report-003.md`
- `.github/workflows/npm-publish.yml`
- `docs/DOGFOODING_BACKLOG.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`

No other file was modified by Builder attempt 3.

## Correction implementation

### Exact workflow filename assertion

After validating the packed name and version, the workflow now compares:

```text
pack.filename === "ruldenhq-cli-0.7.0-beta.1.tgz"
```

A mismatch throws before the filename is written to the publish handoff file
and before the publish step can consume it. The workflow continues to use
manual dispatch, repository and branch guards, least-privilege permissions,
OIDC provenance, public access, and the `beta` dist-tag without an npm token.

### Historical and current identity documentation

`docs/DOGFOODING_BACKLOG.md` now records:

- historical TASK-0066 tuple: `rulden/rulden`, `@rulden`, `@rulden/cli`;
- current TASK-0069 tuple: `ruldenhq/rulden`, `@ruldenhq`,
  `@ruldenhq/cli`.

`docs/PUBLIC_PRODUCT_STRATEGY.md` now makes the same historical/current
distinction. Its active proposed npm scope is `@ruldenhq`. It does not claim
repository transfer, public visibility, package publication, or formal legal
clearance.

### Artifact contract

TASK-0069 `allowed_files` now includes:

- `.forge/artifacts/TASK-0069/build-report-003.md`;
- `.forge/artifacts/TASK-0069/test-report-002.md`.

TASK-0069 remains `in_progress`, and `docs/TASKS.md` continues to direct the
operator to run Tester.

## Tester finding mapping

- **Finding 1 — exact workflow tarball assertion:** RESOLVED. The workflow
  explicitly rejects every filename other than
  `ruldenhq-cli-0.7.0-beta.1.tgz` before publish handoff.
- **Finding 2 — historical/current documentation distinction:** RESOLVED.
  Both identified documents preserve the old TASK-0066 tuple and explicitly
  attribute the replacement tuple to TASK-0069. The active npm scope is
  `@ruldenhq`.

## Checks run and outcomes

- `pnpm -C tools/forge-validator verify`: PASS.
  - 555 tests passed; 0 failed.
  - Forge contract validation passed.
- `npm --cache /tmp/rulden-task-0069-builder3-npm-cache pack --dry-run
  --json`, from `tools/forge-validator`: PASS.
- Exact workflow filename assertion check: PASS.
- Historical/current identity and active-scope search in the two corrected
  documents: PASS.
- `git diff --check`: PASS.
- Exact worktree path review against `allowed_files`: PASS.
- Historical artifact SHA-256 integrity comparison: PASS.
- Protected and completed-task path review: PASS.
- `git status --short --branch`: reviewed.

## Package dry-run evidence

- id: `@ruldenhq/cli@0.7.0-beta.1`
- filename: `ruldenhq-cli-0.7.0-beta.1.tgz`
- packed size: 68733 bytes
- unpacked size: 325682 bytes
- entry count: 26
- bundled dependencies: none
- SHA-1: `567341f9c5eb1ef28498a257bbd93bdf0defaa65`
- integrity:
  `sha512-0/z+KzLeNTdngfGUjQTo+FI6PeNajMJl+SlG9Q8WTTpwnDp/M73jYOAgwfEN7I99wR75HRRZcye3Wg3ejoNAHA==`

No package was published.

## Historical artifact integrity

- `plan-001.md`:
  `94e979f3d7d1530ebe67d34ca183f514ebbdb78ff322cbfef6e35f4c1199687c`
- `build-report-001.md`:
  `bc2e0b55a7b7e1e2c221204b830f227472b857c67318dcd78fc6c587eeb4c98a`
- `plan-002.md`:
  `5bcbe06d3f390d090cbe1c873b0ea05269a7f93f867dd4e680bc139abe715f48`
- `build-report-002.md`:
  `8655256739d20e5eed914e3f10c8d78c03cda122099e0d8f460e4cd9f810c930`
- `test-report-001.md`:
  `c4ba85a96d2990e079ab6176227da09922c45019d4179f9772ddf8b74197e067`

All hashes match the pre-correction baseline.

## Known limitations

- Repository transfer and public-readiness remain a separate future task.
- npm trusted-publisher configuration and first publication remain another
  separate future task.
- Public-registry installation, provenance, and cross-platform evidence remain
  unavailable until those future tasks are authorized and completed.

## External mutation confirmation

Builder attempt 3 did not transfer or rename a repository, change visibility,
dispatch or rerun a workflow, configure a trusted publisher, publish or alter
an npm package or dist-tag, create or expose a token or secret, or create a
branch, commit, push, pull request, merge, tag, release, or deployment.

## Outcome

READY_FOR_TEST
