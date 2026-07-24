# Private Rulden Repository Transfer Runbook

## Scope

This runbook governs the private transfer of the existing GitHub repository:

- source: `puffynNeroun/ai-project-template`
- intended destination: `ruldenhq/rulden`
- required visibility after transfer: `private`
- pre-transfer main HEAD: `5acb497277845b72fca813367a896f2793814cfc`

The transfer has not been executed at the time this pre-transfer section was
written.

## Authenticated preflight evidence

Captured at:

`/tmp/rulden-task-0072-preflight-20260724T230558Z`

Confirmed in the current authenticated GitHub session:

- authenticated user: `puffynNeroun`
- source repository: `puffynNeroun/ai-project-template`
- source visibility: `private`
- source default branch: `main`
- source main HEAD: `5acb497277845b72fca813367a896f2793814cfc`
- source permission: `admin=true`
- organization: `ruldenhq`
- organization membership: `state=active`, `role=admin`
- destination lookup: `ruldenhq/rulden` was not resolved
- source open pull requests: none
- source open issues: none
- source repository is not archived, disabled, or a fork

The unresolved destination lookup is an availability signal only. It must be
repeated immediately before transfer.

## Pre-transfer Git and GitHub inventory

The source inventory includes:

- complete local repository: non-shallow
- local and remote main synchronized at:
  `5acb497277845b72fca813367a896f2793814cfc`
- local reachable commit count before TASK-0072 implementation commit: 625
- eight annotated release tags from `v0.2.0` through `v0.6.1`
- eight GitHub Releases from `v0.2.0` through `v0.6.1`
- four active GitHub Actions workflows
- one GitHub environment: `github-pages`
- GitHub Pages REST endpoint returned 404
- vulnerability alerts endpoint reported alerts disabled
- private vulnerability reporting endpoint returned 404
- Actions are enabled
- default workflow token permission is read-only
- workflows cannot approve pull-request reviews

The full raw inventory remains outside the tracked repository at:

`/tmp/rulden-task-0072-preflight-20260724T230558Z`

## Verified external backup

Backup creation timestamp:

`20260724T230821Z`

Mirror directory:

`/tmp/rulden-task-0072-backup-20260724T230821Z/ai-project-template.git`

Git bundle:

`/tmp/rulden-task-0072-backup-20260724T230821Z/rulden-pre-transfer.bundle`

SHA-256:

`c6845db091a388a6f2672c327b55c5c884d0be2276741e7c046e558f89b7b495`

Bundle size:

`1592134` bytes

Recorded refs:

`179`

Verification performed:

- mirror clone completed
- GitHub pull-request head refs fetched into the mirror
- `git bundle verify` passed
- mirror `git fsck --full` passed
- restore clone from the bundle completed
- restored repository `git fsck --full` passed
- restored `main` equals `5acb497277845b72fca813367a896f2793814cfc`

Checksum file:

`/tmp/rulden-task-0072-backup-20260724T230821Z/rulden-pre-transfer.bundle.sha256`

## Git-only restore procedure

The bundle can restore Git objects and refs into a new local repository:

```bash
git clone "/tmp/rulden-task-0072-backup-20260724T230821Z/rulden-pre-transfer.bundle" restored-rulden
cd restored-rulden
git fsck --full
git rev-parse main
git for-each-ref --format='%(refname) %(objectname)'
```

To create a new bare recovery repository:

```bash
git clone --mirror "/tmp/rulden-task-0072-backup-20260724T230821Z/rulden-pre-transfer.bundle" restored-rulden.git
git -C restored-rulden.git fsck --full
```

The bundle does not restore GitHub-hosted metadata such as:

- repository owner and visibility
- issues and pull-request discussion metadata
- Actions run history
- environments and secrets
- Pages configuration
- repository variables and secrets
- branch-protection and ruleset configuration
- vulnerability and security settings
- webhooks, deploy keys, collaborators, teams, or installed applications

Those settings require GitHub-side verification or manual recreation.

## Explicit approval checkpoint

Stop before repository transfer.

Approval to create TASK-0072, approve the Planner artifact, run read-only
preflight, create a backup, or write this runbook does not authorize transfer.

A separate explicit operator instruction is required.

Immediately after explicit approval and immediately before transfer, repeat:

1. authenticated GitHub identity
2. source `admin=true`
3. organization membership `active/admin`
4. source identity and private visibility
5. destination nonexistence
6. source `main` HEAD
7. local, origin, and remote main synchronization
8. open pull-request state
9. clean repository-local working state within the bounded TASK-0072 inventory
10. backup checksum and bundle verification

Any changed or ambiguous result invalidates approval.

## Transfer mutation boundary

The planned GitHub API operation is a single repository transfer request from
`puffynNeroun/ai-project-template` to organization `ruldenhq` with new repository name
`rulden`.

The exact mutation command must not be run until the approval checkpoint has
passed.

No automatic second attempt is allowed after a failed orquired post-transfer verification

Before changing local `origin`, verify independently:

- canonical repository is `ruldenhq/rulden`
- owner is `ruldenhq`
- repository name is `rulden`
- visibility remains private
- default branch remains `main`
- destination main remains at the expected transfer-time HEAD
- source URL redirects or resolves consistently
- administrative access remains available

Then compare:

- branches and refs
- tags and peeled tag targets
- Releases
- issues
- pull requests
- workflows
- Actions permissions
- environments
- Pages
- security-related endpoints
- repository variables and secrets metadata where accessible
- rulesets or branch-protection availability

## Local origin update

Only after destination verification:

```bash
git remote set-url origin https://github.com/ruldenhq/rulden.git
git fetch origin --prune
git rev-parse main
git rev-parse origin/main
git ls-remote origin refs/heads/main
```

No force-push is permitted.

## Fail-closed recovery

On an ambiguous transfer response:

- do not delete either repository
- do not retry automatically
- do not force-push
- do not rewrite history
- do not recreate or replace tags
- do not change visibility
- do not update local origin until canonical identity is verified
- inspect both source and destination through authenticated read-only calls
- preserve the verified bundle and checksum

## Prohibited operations

TASK-0072 does not authorize:

- public visibility
- npm login or publication
- npm organization mutation
- trusted publishing setup
- tag or Release mutation
- history rewrite
- force-push
- deletion of repositories or branches
- package or CLI source changes

## Transfer result

The repository transfer completed successfully.

- previous identity: `puffynNeroun/ai-project-template`
- canonical identity: `ruldenhq/rulden`
- visibility after transfer: `private`
- default branch: `main`
- verified main HEAD:
  `5acb497277845b72fca813367a896f2793814cfc`
- authenticated administration after transfer: confirmed
- local origin:
  `https://github.com/ruldenhq/rulden.git`
- old and canonical repository URLs expose identical Git refs
- automatic retry was not performed
- no force-push, history rewrite, tag mutation, Release mutation, npm
  publication, or public visibility change occurred

## Verified retained state

Post-transfer checks confirmed:

- complete Git refs remained available
- eight historical GitHub Releases remained available
- 147 historical pull requests remained available
- no standalone issues were present before or after transfer
- four GitHub Actions workflows remained available
- the `github-pages` environment remained available
- Actions remained enabled
- workflow token permissions remained read-only
- the GitHub Pages endpoint continued to return 404
- vulnerability alerts continued to report disabled
- private vulnerability reporting continued to return 404

Detailed external evidence is stored at:

`/home/remem/backups/rulden/TASK-0072/pre-transfer-20260724T231848Z`

## Current checkpoint

State: `PRIVATE_TRANSFER_VERIFIED`

The repository is now privately owned by `ruldenhq` under the canonical name
`rulden`.

Public visibility and npm publication remain outside TASK-0072.
