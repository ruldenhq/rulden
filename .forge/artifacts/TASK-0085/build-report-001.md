---
schema_version: 1
task_id: TASK-0085
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0085/plan-001.md
---

# TASK-0085 Build Report

## Summary

Implemented the approved public-repository governance plan for
`ruldenhq/rulden`.

The canonical repository is publicly accessible, its security and delivery
controls were applied through GitHub administration APIs, and the local
repository documentation now reflects authenticated and unauthenticated
read-back evidence.

## Applied remote state

Verified final state:

- repository visibility is public;
- unauthenticated repository API returns HTTP 200;
- canonical Rulden description is applied;
- homepage remains intentionally unset because no independently verified
  Rulden-owned destination was available;
- private vulnerability reporting is enabled;
- the verified private reporting route is documented in `SECURITY.md`;
- GitHub Actions policy is restricted to selected actions;
- the exact allowlist contains 10 reviewed action references;
- broad GitHub-owned and verified-publisher allowances are disabled;
- repository SHA-pinning enforcement is enabled;
- every external workflow action remains pinned to a 40-character commit SHA;
- the `npm-release` environment exists;
- `.github/workflows/npm-publish.yml` references `npm-release`;
- ruleset `19858669`, `Rulden main delivery`, is active;
- pull-request delivery is required for the default branch;
- strict required checks are:
  - `Verify Rulden contracts`;
  - `Gitleaks full history`;
- force pushes to protected `main` are rejected;
- deletion of protected `main` is rejected.

## Local implementation

Updated:

- the release-readiness register;
- the repository publication strategy;
- the GitHub public-governance runbook;
- the decision log;
- historical readiness notices;
- the npm trusted-publishing bootstrap notice;
- deterministic public-governance tests.

The roadmap now assigns TASK-0085 to repository governance and preserves
non-colliding identifiers through TASK-0093.

## Verification completed

Builder evidence includes:

- focused governance and security tests: 17 passed, 0 failed;
- canonical verification before remote mutation: 631 passed, 0 failed;
- Rulden contract validation;
- credential-material scan with 0 findings;
- authenticated and unauthenticated visibility read-backs;
- authenticated and unauthenticated private-reporting read-backs;
- exact Actions policy and allowlist read-backs;
- `npm-release` environment read-back;
- active ruleset and effective default-branch rules read-back;
- repeated `git diff --check`;
- local repository immutability during remote mutations.

## Explicit exclusions

TASK-0085 did not:

- authenticate to npm;
- configure npm trusted publishing;
- publish an npm package;
- create or modify an npm dist-tag;
- dispatch the npm publication workflow;
- create a Git tag;
- create a GitHub Release;
- delete a branch;
- rewrite Git history;
- change organization billing;
- request additional organization token scopes.

## Builder decision

The implementation and verified remote governance state are ready for Tester.
