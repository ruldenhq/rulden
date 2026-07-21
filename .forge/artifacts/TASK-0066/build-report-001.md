---
schema_version: 1
task_id: TASK-0066
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0066/plan-001.md
---

# TASK-0066 Builder Report

## Outcome

READY_FOR_TEST

## Summary

Selected Rulden as the evidence-backed public identity recommendation and
defined the complete public identity, package, migration, installation,
versioning, compatibility, and Node.js support contract.

The selected tuple is:

- core: Rulden;
- hosted product: Rulden Cloud;
- repository: `rulden/rulden`;
- npm scope: `@rulden`;
- package: `@rulden/cli`;
- binary: `rulden`.

The decision is for documentation and implementation planning. No namespace,
domain, handle, package, organization, repository, or trademark was reserved,
created, renamed, purchased, published, or filed.

## Changed files

- `.forge/tasks/TASK-0066.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0066/build-report-001.md`
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/DECISIONS.md`
- `docs/DOGFOODING_BACKLOG.md`

## Evidence inputs

- Round-one collector output:
  SHA-256 `99ec56961ae32facf9c3dfe63d917503b8546d1e2711ad14b1fff4f89cefe37c`.
- Round-two report:
  SHA-256 `d9c5b121a078941b777b09c678c2642685828790745c2d817113510eac8a7396`.
- Round-three report:
  SHA-256 `0d2b2e177d6a884c2ba148522e5f45339db17fe656af0421f63cbe8178e9c694`.
- Round-three machine-screen CSV:
  SHA-256 `daf66578526058d542ededdea2d24c74e4a7adc6fc472594d2227d0b5668cef4`.
- Round 3B direct preflight:
  SHA-256 `a877f37a5ba751e41f4c5d329bcba37f379d45c04e578ade04030a5c9972d108`.

Raw research remains local and uncommitted. The canonical document preserves
the inventory, dispositions, evidence limitations, hashes, and reproducible
lookup targets.

## Implementation summary

### Identity

- preserved a 285-name candidate inventory;
- retained fixed 100-point weights;
- documented a five-name final shortlist;
- selected Rulden;
- retained Reldrix and Kelmint as runner-ups;
- recorded direct package, GitHub, CLI, domain, cross-category, social, and
  preliminary legal evidence;
- explicitly separated missing records from guaranteed availability.

### Migration

- mapped Project Forge, Forge, ForgePilot, `@local/forge-validator`, and
  binary `forge` to the Rulden identity system;
- rejected a public `forge` compatibility binary;
- preserved v0.6.0 and v0.6.1 historical evidence;
- kept ForgePilot unchanged and blocked until an exact public beta passes
  consumer proof.

### Public package

Defined:

- `@rulden/cli@0.7.0-beta.1`;
- binary `rulden`;
- public scoped access;
- OIDC trusted publishing and provenance expectation;
- exact tarball inventory;
- CLI-only package API;
- exact project-local npm and pnpm consumer paths;
- beta-only dist-tag and immutable prerelease progression;
- stable-promotion gates;
- Node.js `>=24 <25` for the first beta.

The license field remains blocked on the exact TASK-0067 SPDX decision.

## Acceptance criteria mapping

- AC-01: PASS - exact Planner baseline and evidence taxonomy recorded.
- AC-02: PASS - 285 candidates, five-name shortlist, fixed weights, scores,
  dispositions, and rejection reasons preserved.
- AC-03: PASS - one complete Rulden tuple and two runner-up tuples selected.
- AC-04: PASS - dated point-in-time multi-surface evidence and legal
  limitations recorded.
- AC-05: PASS - metadata, entrypoint, access, provenance, dependency, and
  package inventory contracts are implementation-ready.
- AC-06: PASS - exact local npm and pnpm paths exclude PAT, private access,
  source checkout, `NODE_PATH`, links, mandatory global install, and hosted
  dependency.
- AC-07: PASS - migration, alias, deprecation, history, and ForgePilot policies
  are explicit.
- AC-08: PASS - beta progression, exact-version policy, stable gates,
  immutable releases, and Node policy are explicit.
- AC-09: PASS - the canonical contract and synchronized strategy, readiness,
  decision, and dogfooding documents agree.
- AC-10: PASS - no prohibited external or implementation mutation occurred.
- AC-11: READY - canonical verification is run after all changes.
- AC-12: READY - Planner and Builder evidence is complete; Tester and Reviewer
  remain the next independent stages.

## Checks

- research evidence SHA-256 verification;
- exact branch, HEAD, and clean-tree preflight;
- changed-file boundary verification;
- `git diff --check`;
- Forge contract validation;
- canonical Forge verification.

## Known limitations

- `rulden.com` is registered;
- no domain or namespace is reserved;
- social surfaces are incomplete;
- formal trademark clearance is not performed;
- cross-category exact-word product uses exist;
- the spoken-name test remains pending;
- Node.js 22 and 26 are not supported by this decision without TASK-0069 proof;
- package metadata, binary migration, trusted publishing, and provenance are
  deferred to TASK-0068;
- no public beta is published.

## Builder outcome

READY_FOR_TEST
