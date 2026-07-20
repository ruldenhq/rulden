---
schema_version: 1
task_id: TASK-0063
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0063/plan-001.md
---

# Build Report

## Summary

TASK-0063 Builder preparation and package verification are complete.

Forge Validator v0.6.1 was packed independently with npm and pnpm, checked for exact inventory and archive safety, installed into an isolated consumer, and exercised independently of the Project Forge source checkout.

DF-C007 is included. Plain installed lifecycle commands now resolve the consumer Git repository instead of node_modules.

No push, pull request, merge, tag, GitHub Release, release asset, registry publication, deployment, or other remote mutation was performed.

## Source state

- Builder source commit: `9cb60da9ace2451eed519d37f2d16926a5e9f5b4`;
- DF-C007 implementation commit: `269be569c3890d66b0dba5195f4ed6e51ce96fd7`;
- package: `@local/forge-validator`;
- candidate version: `0.6.1`;
- Node.js requirement: `>=24`;
- package bin: `./src/cli.mjs`;
- Node.js used: `v24.16.0`;
- npm used: `11.13.0`;
- pnpm used: `11.6.0`.

## Canonical verification

- discovered test files: 27;
- tests: 549;
- pass: 549;
- fail: 0;
- contract validation: PASS.

## Targeted installed-consumer verification

- tests: 57;
- pass: 57;
- fail: 0;
- independent tarball installation: PASS;
- installed `forge status`: PASS;
- installed `forge next`: PASS;
- installed `forge pr status`: PASS;
- installed prompt and PR routes: PASS;
- implementation and merge operator caller cwd: PASS;
- source-checkout independence: PASS;
- real GitHub mutation: not performed.

## npm candidate

- filename: `local-forge-validator-0.6.1.tgz`;
- size: `64463` bytes;
- SHA-256: `8cd73d7928989efb3ce249aa0c29c7811c6b20443e3b3311bf634318d19686ec`.

## pnpm candidate

- filename: `local-forge-validator-0.6.1.tgz`;
- size: `64868` bytes;
- SHA-256: `d48a53fc653261c4734c1a68d7559a8a6e6411b85dd551b0b8dd058b521aa607`.

npm and pnpm archive bytes are not required to be identical.

## Package verification

- exact inventory parity: PASS;
- package file count: 25;
- inventory SHA-256: `ad829f2db694f052bbadb568bb2790fef6c95984bbd69feb776f313c5916a657`;
- semantic manifest parity: PASS;
- normalized manifest SHA-256: `b345e8bbb29ee5379d7fe1d2e10536f38d418e19ad1659318fae82e9fee47e50`;
- non-manifest runtime byte parity: PASS;
- runtime file count: 24;
- runtime manifest SHA-256: `4aee3a2c78a10c7ab84c8f29086989d27d444eb082bc5a198c698d0ba107f51f`;
- unsafe paths: absent;
- non-regular and linked entries: absent;
- forbidden package content: absent;
- embedded source-checkout paths: absent.

## Approved package inventory

01. `README.md`
02. `package.json`
03. `src/artifact-types.mjs`
04. `src/cli.mjs`
05. `src/complete-task.mjs`
06. `src/completion-pr.mjs`
07. `src/finalize-artifact.mjs`
08. `src/implementation-pr.mjs`
09. `src/merge-pr.mjs`
10. `src/next.mjs`
11. `src/operator-command.mjs`
12. `src/operator-runner.mjs`
13. `src/post-task-check.mjs`
14. `src/pr-status.mjs`
15. `src/pr-watch.mjs`
16. `src/prompt.mjs`
17. `src/release-status.mjs`
18. `src/scaffold-artifact.mjs`
19. `src/scaffold-task.mjs`
20. `src/stage-task.mjs`
21. `src/status.mjs`
22. `src/test-runner.mjs`
23. `src/validate.mjs`
24. `src/version.mjs`
25. `src/workflow-smoke.mjs`

## Finding reconciliation

DF-001, DF-002, DF-003, DF-004, DF-C001, DF-C002, DF-C003, and DF-C004 remain recorded as released in v0.6.0.

DF-C005, DF-C006, and DF-C007 remain `implemented_unreleased` with containing release pending.

They may be marked released only after published v0.6.1 assets are downloaded from GitHub and independently verified.

## Release boundary

The Builder package candidates were created in temporary storage and removed after verification. They are not release assets.

The canonical release archive must be regenerated from the exact reviewed, merged, clean, and synchronized main commit immediately before separately authorized publication.

No local or remote v0.6.1 tag and no GitHub Release was created.

## Tester focus

Tester should independently reproduce:

1. canonical verification;
2. npm and pnpm packaging;
3. archive hashes and sizes;
4. exact inventory;
5. archive path and entry-type safety;
6. manifest and runtime parity;
7. clean installed-consumer execution;
8. installed status, next, PR status, prompt, and PR routes;
9. caller-repository isolation;
10. source-checkout independence;
11. v0.6.0 immutability;
12. absence of premature v0.6.1 release state.

## Outcome

READY_FOR_TEST
