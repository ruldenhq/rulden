---
schema_version: 1
task_id: TASK-0060
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0060/plan-001.md
  - .forge/artifacts/TASK-0060/build-report-001.md
---

# Test Report

## Summary

TASK-0060 pre-release verification passed and is ready for Reviewer assessment.

Tester independently reran canonical Forge verification, independently rebuilt the npm and pnpm package archives, compared their package contracts, reproduced the Builder digests, installed the Tester-produced npm archive into a fresh consumer project, and exercised the installed CLI without relying on the Project Forge source checkout.

No tag, GitHub Release, release asset, registry publication, or deployment was created.

## Tested source

- Branch: `task/TASK-0060-release-v0-6-0`
- Commit: `5a362828a14cb3b2adb461aa5ec4b6d0880c671d`
- Package: `@local/forge-validator`
- Version: `0.6.0`
- Runtime: Node.js `>=24`
- Tester Node.js: `v24.16.0`
- Tester npm: `11.13.0`
- Tester pnpm: `11.6.0`

## Canonical verification

Independent source verification passed:

- tests: 454;
- pass: 454;
- fail: 0;
- Forge contract validation passed.

## Independent package reproduction

Tester created new package archives in a fresh external evidence directory.

Results:

- `npm pack`: PASS;
- `pnpm pack`: PASS;
- package inventories: identical;
- package file count: 20;
- package manifests: semantically identical;
- raw manifest bytes: different due to serialization;
- non-manifest file count: 19;
- non-manifest contents: byte-identical;
- forbidden package content: absent.

Reproduced npm archive:

- filename: `local-forge-validator-0.6.0.tgz`;
- bytes: `43095`;
- SHA-256: `2f43be1545960ba890920c96ee692a758213d3222f9b09286afafe12c9507989`.

Reproduced pnpm archive:

- bytes: `43267`;
- SHA-256: `a6a993d69d4d33ca8d2fda52ea5fb727bd7e5d7677028fe2ae9077bfbe41f5a2`.

Supporting digests:

- inventory SHA-256: `0de801d80f26dc9ef39fdefcbef14619b731f7780343f4e335ccbeb84e3a13d3`;
- normalized manifest SHA-256: `75a6b872841a8d421479b60179a033fb5d2586f374274c02e3537804e7dc4e64`;
- shared runtime manifest SHA-256: `6da4fb261ea43c56dcac769b4bd7feec4c56dabc8de125e3f76bbc388a0b385f`.

Both npm and pnpm digests reproduce the Builder evidence exactly.

## Verified package inventory

- `README.md`
- `package.json`
- `src/artifact-types.mjs`
- `src/cli.mjs`
- `src/complete-task.mjs`
- `src/finalize-artifact.mjs`
- `src/next.mjs`
- `src/operator-runner.mjs`
- `src/post-task-check.mjs`
- `src/pr-status.mjs`
- `src/pr-watch.mjs`
- `src/release-status.mjs`
- `src/scaffold-artifact.mjs`
- `src/scaffold-task.mjs`
- `src/stage-task.mjs`
- `src/status.mjs`
- `src/test-runner.mjs`
- `src/validate.mjs`
- `src/version.mjs`
- `src/workflow-smoke.mjs`

## Independent clean-consumer verification

Tester installed the newly generated npm archive into a new project-local consumer.

Isolation controls:

- `NODE_PATH` was unset;
- source-checkout paths were removed from `PATH`;
- the validation fixture came from `git archive`;
- fixture Git metadata was absent;
- fixture `node_modules` was absent;
- the installed Forge package was not a symbolic link;
- the installed binary resolved inside consumer `node_modules`;
- the `yaml` dependency resolved inside consumer `node_modules`.

Installed CLI probes:

- package installation: PASS;
- package and dependency resolution: PASS;
- `forge --version`: PASS, output `0.6.0`;
- `forge --help`: PASS;
- `forge validate`: PASS;
- `forge smoke`: PASS.

## Documentation and dogfooding checks

- v0.6.0 release notes are present.
- Distribution instructions describe project-local tarball installation.
- DF-C004 remains `implemented_unreleased`.
- DF-C005 is recorded as confirmed and deferred.
- No deferred finding is incorrectly marked resolved by TASK-0060.

## Release boundary

Tester confirmed:

- local `v0.6.0` tag: absent;
- remote `v0.6.0` tag: absent;
- GitHub Release `v0.6.0`: absent;
- release assets: absent;
- npm registry publication: not performed.

This report validates only the pre-release candidate and tracked preparation.

The final release archive must still be regenerated from the exact merged `main` release commit. The published assets must then be downloaded from GitHub and independently verified before TASK-0060 can be completed.

## Acceptance assessment

- AC-01: PASS — guarded release sequence is documented.
- AC-02: PARTIAL — tested source commit is exact; final release commit depends on implementation PR merge.
- AC-03: PASS — release notes are prepared.
- AC-04: PASS — canonical verification reports 454/454.
- AC-05: PASS — independent npm and pnpm packing succeeds.
- AC-06: PASS — approved inventories and package exclusions are verified.
- AC-07: PASS — candidate filename, size, digest, and full inventory are verified.
- AC-08: PASS — no pre-existing tag or GitHub Release exists.
- AC-09–AC-15: PENDING — require immutable publication and downloaded-asset verification.
- AC-16: PASS — supported project-local consumer workflow is documented and exercised.
- AC-17: PENDING — DF-C004 remains unreleased until publication succeeds.
- AC-18: PASS — DF-C005 is fully recorded and remains deferred.
- AC-19: PASS — prohibited implementation and publication actions did not occur.
- AC-20: PASS — recovery and irreversible boundaries are documented.
- AC-21: PENDING — completion remains blocked on publication and post-publication verification.

## Tester conclusion

The tracked release preparation and pre-release package candidate satisfy the independently testable requirements.

No blocking defect was found in packaging, package contents, local installation, dependency resolution, CLI startup, validation, or workflow smoke behavior.

## Outcome

READY_FOR_REVIEW
