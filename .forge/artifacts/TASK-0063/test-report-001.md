---
schema_version: 1
task_id: TASK-0063
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0063/plan-001.md
  - .forge/artifacts/TASK-0063/build-report-001.md
---

# Test Report

## Summary

TASK-0063 independently passes Tester verification.

Tester reproduced the npm and pnpm v0.6.1 package candidates, compared all package evidence with the Builder report, installed the candidate into an isolated consumer, verified DF-C007 behavior, and independently checked the immutable v0.6.0 release state.

No push, pull request, merge, tag, release, asset publication, registry publication, deployment, or remote mutation was performed.

## Tested source

- commit: `59e328861bd0e808f6327750afa2bcd7471711eb`;
- package version: `0.6.1`;
- working tree before tests: clean;
- working tree after tests: clean.

## Canonical verification

- tests: 549;
- pass: 549;
- fail: 0;
- contract validation: PASS.

## Package reproduction

### npm

- filename: `local-forge-validator-0.6.1.tgz`;
- size: `64463` bytes;
- SHA-256: `8cd73d7928989efb3ce249aa0c29c7811c6b20443e3b3311bf634318d19686ec`;
- exact Builder match: PASS.

### pnpm

- filename: `local-forge-validator-0.6.1.tgz`;
- size: `64868` bytes;
- SHA-256: `d48a53fc653261c4734c1a68d7559a8a6e6411b85dd551b0b8dd058b521aa607`;
- exact Builder match: PASS.

## Package contract

- package files: 25;
- inventory SHA-256: `ad829f2db694f052bbadb568bb2790fef6c95984bbd69feb776f313c5916a657`;
- normalized manifest SHA-256: `b345e8bbb29ee5379d7fe1d2e10536f38d418e19ad1659318fae82e9fee47e50`;
- runtime files: 24;
- runtime manifest SHA-256: `4aee3a2c78a10c7ab84c8f29086989d27d444eb082bc5a198c698d0ba107f51f`;
- exact Builder evidence match: PASS;
- npm/pnpm inventory parity: PASS;
- npm/pnpm manifest parity: PASS;
- npm/pnpm runtime byte parity: PASS;
- unsafe paths: absent;
- links and non-regular entries: absent;
- forbidden package content: absent;
- source-checkout paths: absent.

## Installed-consumer verification

- tests: 57;
- pass: 57;
- fail: 0;
- installed `forge status`: PASS;
- installed `forge next`: PASS;
- installed `forge pr status`: PASS;
- installed prompt and PR routes: PASS;
- implementation and merge operator caller cwd: PASS;
- consumer repository isolation: PASS;
- source-checkout independence: PASS;
- real GitHub mutation: not performed.

## DF-C007

The defect is no longer reproducible in the v0.6.1 candidate.

Installed lifecycle commands read the isolated consumer repository rather than resolving repository state under node_modules.

DF-C007 correctly remains `implemented_unreleased` pending publication and downloaded-asset verification.

## v0.6.0 immutability

Tracked immutability is evaluated against the synchronized main baseline that existed before TASK-0063, not against the earlier pre-publication release commit copy of the notes.

- release-note blob preserved by TASK-0063: `2ba7de8e44bcb33e7dd9a93bd07293a2302e8892`;
- annotated tag object: `adbfdd678ef32f0d1a1f19321a1c7116c87b14c5`;
- peeled release commit: `8992605a6036011d4e77fe9157bc54b0d18fef58`;
- GitHub Release ID: `354670732`;
- downloaded tarball SHA-256: `2f43be1545960ba890920c96ee692a758213d3222f9b09286afafe12c9507989`;
- published checksum verification: PASS;
- release notes changed by TASK-0063: no;
- immutable Git and GitHub objects: PASS;
- immutable-state result: PASS.

## v0.6.1 release boundary

- local tag: absent;
- remote tag: absent;
- GitHub Release: absent;
- release assets: absent;
- publication authorization used: no.

## Acceptance result

The locally testable Builder and Tester acceptance scope passes.

Implementation PR, CI, merge, synchronized-main preflight, explicit release approval, publication, downloaded-v0.6.1 verification, completion PR, and final checks remain pending.

## Outcome

PASS
