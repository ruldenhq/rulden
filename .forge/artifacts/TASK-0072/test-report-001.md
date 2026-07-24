---
schema_version: 1
task_id: TASK-0072
artifact_type: test_report
attempt: 1
producing_role: tester
outcome: PASS
input_artifacts:
  - .forge/artifacts/TASK-0072/plan-001.md
  - .forge/artifacts/TASK-0072/build-report-001.md
---

# Test Report

## Result

PASS

TASK-0072 independently satisfies the verified private-transfer requirements.

## Canonical repository identity

Verified through authenticated GitHub API calls:

- repository: `ruldenhq/rulden`
- owner: `ruldenhq`
- visibility: `private`
- default branch: `main`
- administrative permission: confirmed
- organization membership: active admin
- main HEAD:
  `5acb497277845b72fca813367a896f2793814cfc`

## Git history and origin:
  `https://github.com/ruldenhq/rulden.git`
- local main, origin/main, and remote main match
- old and canonical repository URLs expose identical refs
- eight annotated tags remain present
- local reachable history remains available
- no force-push or history rewrite evidence was introduced

## GitHub metadata

Verified after transfer:

- eight historical Releases retained
- 147 historical pull requests retained
- zero standalone issues
- four active workflows retained
- one environment retained: `github-pages`
- Pages endpoint continues to return 404
- vulnerability alerts remain disabled
- private vulnerability reporting remains unavailable through the checked
  endpoint

## Backup verification

Persistent backup:

`/home/remem/backups/rulden/TASK-0072/pre-transfer-20260724T231848Z`

Verified:

- expected bundle checksum:
  `c6845db091a388a6f2672c327b55c5c884d0be2276741e7c046e558f89b7b495`
- `git bundle verify`: PASS
- persistent manifest verification: PASS
- prior restore smoke test restored main at the expected commit

The Git bundle protects Git objects and refs. It does not independently restore
GitHub-hosted issues, pull-request discussions, Actions history, secrets,
environments, Pages configuration, collaborators, teams, webhooks, or security
settings.

## Scope boundaries

Confirmed absent:

- public visibility change
- npm login or publication
- npm organization mutation
- trusted publisher configuration
- Git tag mutation
- GitHub Release mutation
- force-push
- history rewrite
- repository deletion
- package or CLI implementation changes

## Repository verification

Canonical project verification:

- tests: 557 passed
- failures: 0
- Rulden contract validation: PASS
- diff check: PASS

## Acceptance criteria assessment

- AC-01 through AC-06: PASS
- AC-07: PASS, transfer occurred only after explicit operator authorization
- AC-08 through AC-13: PASS
- AC-14: PASS
- AC-15: Tester evidence complete; Reviewer evidence remains required

## Tester outcome

PASS
