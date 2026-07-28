# Rulden Repository Publication Strategy

## Decision status

TASK-0071 selects preservation and transfer of the existing repository as the
preferred publication strategy for Rulden.

This document is a decision and operator runbook. It does not authorize or
perform repository transfer, visibility changes, npm publication, trusted
publisher configuration, release creation, tag mutation, or Git history
rewriting.

## Canonical target

| Surface | Target |
|---|---|
| Product | Rulden |
| GitHub organization | `ruldenhq` |
| GitHub repository | `ruldenhq/rulden` |
| npm scope | `@ruldenhq` |
| npm package | `@ruldenhq/cli` |
| CLI binary | `rulden` |
| Candidate version | `0.7.0-beta.1` |
| License | Apache-2.0 |
| Node.js range | `>=24 <25` |
| Repository protocol namespace | `.forge` |

The repository protocol namespace and implementation directory are not renamed
by TASK-0071.

## Confirmed Git and GitHub baseline

The TASK-0071 diagnostic session confirmed:

- local repository: `/home/remem/templates/ai-project-template`;
- current GitHub repository: `puffynNeroun/ai-project-template`;
- visibility: private;
- default branch: `main`;
- repository is not a fork, archived, or disabled;
- authenticated user `puffynNeroun` has administrative repository permission;
- `ruldenhq` exists as a GitHub organization;
- `puffynNeroun` has active administrator membership in `ruldenhq`;
- no repositories were visible in the organization during the diagnostic;
- `ruldenhq/rulden` was not resolvable to an accessible repository;
- no pull requests were open;
- historical tags and GitHub Releases from `v0.2.0` through `v0.6.1` existed;
- no repository Actions secrets or variables were configured;
- the `github-pages` environment existed;
- private-repository branch protection was unavailable under the current
  GitHub plan.

A failure to resolve `ruldenhq/rulden` is an observed absence signal. It is not
an independent guarantee that GitHub will accept a rename or transfer later.

## npm ownership and registry baseline

The local package metadata defines:

- package: `@ruldenhq/cli`;
- version: `0.7.0-beta.1`;
- binary: `rulden`;
- license: Apache-2.0;
- public npm access;
- repository URL: `ruldenhq/rulden`;
- Node.js: `>=24 <25`.

The TASK-0071 npm session returned `E401` for `npm whoami`, profile,
organization membership, team, and package-access queries. The local npm
authentication state was therefore invalid.

The public lookup for `@ruldenhq/cli` returned `E404`. This supports only the
claim that the package was not available through that observed public lookup.
It does not prove scope ownership, package reservation, private package
existence, or future claimability.

Valid authenticated administrative control of `@ruldenhq` is a mandatory
publication gate.

## History and security assessment

The existing repository history is suitable for preservation based on the
current evidence:

- 621 reachable commits were present;
- `.git` occupied approximately 24 MiB;
- the largest observed blobs were approximately 74 KiB;
- no archive, database, private-key, log, or backup paths were found by the
  extension-oriented history inventory;
- all commit author addresses used GitHub noreply addresses;
- all committer addresses used GitHub noreply addresses;
- the repository-owned Gitleaks 8.30.1 runner scanned all reachable refs;
- the repository was non-shallow;
- 52 branch, remote, and tag refs were included;
- the scan classification was `CLEAN`;
- the finding count was zero.

A clean secret scan is necessary but not sufficient for publication. The
strategy also considers privacy, licensing, historical accuracy, repository
metadata, Releases, tags, pull requests, issues, workflows, and generated
artifacts.

## Personal-email privacy decision

The current tree contains one personal email reference in
`.forge/artifacts/TASK-0070/review-report-001.md`.

The report states that the address was removed from `SECURITY.md` because it
was not a verified vulnerability-reporting channel.

Classification:

- the address is not a secret or credential;
- it is not configured as the current security contact;
- it is part of accepted historical review evidence;
- deleting it only from the current tree would not remove it from Git history;
- rewriting history would change commit identifiers and weaken continuity
  across tasks, pull requests, tags, and Releases.

Decision:

Preserve the historical reference and do not rewrite Git history solely for
this address.

This decision may be superseded before public visibility if the address owner
explicitly requires non-disclosure. Such a request would trigger a separate,
controlled sanitation plan with backup, impact analysis, and explicit approval.

## Strategy comparison

### Strategy A: preserve and transfer the existing repository

**Selected.**

Advantages:

- preserves all commits;
- preserves historical Forge development evidence;
- preserves tags and Releases;
- preserves pull-request and completion evidence;
- retains Rulden dogfooding credibility;
- avoids private-source/public-mirror drift;
- avoids destructive SHA rewriting;
- minimizes operational complexity.

Risks:

- historical content becomes public;
- old Forge naming remains visible;
- the historical personal-email reference remains visible;
- repository settings must be revalidated after transfer.

The current evidence does not show a blocker that outweighs these benefits.

### Strategy B: sanitize history and transfer it

**Rejected under current evidence.**

This strategy is justified only by a concrete secret, prohibited personal-data,
licensing, legal, or contractual blocker.

Costs include:

- changed commit identifiers;
- weakened pull-request and task evidence continuity;
- tag and Release reconstruction;
- force-push or replacement-remote risk;
- substantially more complex verification and recovery.

### Strategy C: publish a clean snapshot repository

**Rejected under current evidence.**

This strategy remains a fallback only if the existing history later proves
unsuitable for public exposure.

Costs include:

- loss of public development history;
- loss of visible Rulden dogfooding evidence;
- split private and public sources of truth;
- ongoing mirror synchronization risk;
- weaker release provenance.

## Compatibility decisions

### `.forge`

`.forge` remains the version-1 repository protocol namespace.

It is not the current product brand. It is an established compatibility
surface containing project, workflow, role, prompt, task, and artifact
contracts.

A future `.rulden` design requires a separate task that defines:

- dual-read behavior;
- precedence when both namespaces exist;
- migration tooling;
- validation rules;
- deprecation policy;
- consumer compatibility tests.

TASK-0071 performs none of these changes.

### `tools/forge-validator`

The source path remains unchanged during TASK-0071.

Renaming it requires a separate package-layout task covering:

- package inventory;
- tests;
- workflows;
- documentation;
- scripts;
- consumer repositories;
- tarball contents;
- installed executable behavior.

Historical path names are not a publication blocker.

## Security reporting sequence

Public visibility must not precede a verified private reporting path.

Required sequence:

1. Transfer or rename the repository while it remains private.
2. Verify administrator access under `ruldenhq/rulden`.
3. Enable GitHub private vulnerability reporting.
4. Verify the private reporting form and repositdate `SECURITY.md` only with the confirmed reporting route.
6. Verify branch and repository security policies.
7. Only then consider public visibility.

No unverified email address or private reporting route may be documented.

## Pre-transfer gate

Before a later mutation task transfers the repository, require all of the
following in one operator session:

- current branch is `main`;
- working tree is clean;
- local `main` equals upstream `main`;
- local `main` equals remote `main`;
- no active Rulden task exists;
- canonical Rulden verification passes;
- post-task validation passes;
- full-history Gitleaks scan passes;
- authenticated GitHub user remains repository administrator;
- authenticated GitHub user remains `ruldenhq` organization administrator;
- intended destination repository does not conflict;
- open PR inventory is reviewed;
- tags and Releases are inventoried;
- issues, environments, Pages, workflows, secrets, and variables are
  inventoried;
- a backup mirror or equivalent recovery reference is prepared;
- no npm, visibility, release, or history mutation is mixed into the transfer
  operation.

## Transfer runbook

The later transfer task should:

1. Capture the exact source repository identity and HEAD.
2. Capture all local and remote branch and tag refs.
3. Capture GitHub Releases and repository settings.
4. Prepare a local mirror or equivalent recovery backup.
5. Revalidate `ruldenhq` administrator membership.
6. Revalidate the destination name.
7. Transfer the existing repository while private.
8. Verify the new canonical GitHub identity.
9. Update the local `origin` only after GitHub confirms the transfer.
10. Verify old URL redirection.
11. Verify default branch, tags, Releases, issues, PR history, workflows,
    environments, Pages, and repository metadata.
12. Re-run canonical verification from the transferred repository.
13. Re-run the full-history secret scan.
14. Enable and verify private vulnerability reporting.
15. Configure branch and repository policies.
16. Update canonical documentation URLs if required.
17. Complete the transfer task through implementation and completion PRs.

Repository transfer and public visibility should remain separate observable
gates even if GitHub permits them in one interface.

## Visibility gate

Before making the transferred repository public:

- private vulnerability reporting is enabled and tested;
- `SECURITY.md` describes only the verified route;
- licensing and ownership records are accepted;
- historical privacy decisions are accepted;
- public README claims match actual configuration;
- issue, contribution, support, and governance surfaces are ready;
- branch protections or rulesets are configured as available;
- workflows have minimum permissions;
- Pages content is reviewed;
- no repository secrets are exposed;
- npm authentication and scope administration are valid;
- publication remains disabled until trusted publishing is separately
  configured;
- a final explicit public-visibility approval is recorded.

## Post-transfer verification

Verify:

- canonical repository is `ruldenhq/rulden`;
- visibility remains the intended value;
- default branch is `main`;
- local `origin` resolves to the canonical repository;
- local and remote `main` match;
- historical tags remain present;
- historical GitHub Releases remain present;
- PR and issue history remain accessible;
- workflows remain installed but do not publish unexpectedly;
- Pages and environment configuration are correct;
- package repository, homepage, and bugs metadata resolve correctly;
- README and documentation URLs are correct;
- `rulden verify` passes;
- Gitleaks full-history scan passes;
- no active task remains after lifecycle completion.

## Failure and recovery guidance

Stop immediately when:

- destination identity is ambiguous;
- organization administration is unavailable;
- source and remote HEAD differ;
- working tree is dirty;
- verification fails;
- history scan fails;
- unexpected open PR or branch state exists;
- transfer produces missing refs, Releases, or PR history;
- security settings cannot be verified;
- public visibility would precede private reporting readiness.

Do not use:

- `git reset --hard`;
- force-push;
- destructive rebase;
- `git filter-repo`;
- tag deletion;
- repository deletion;
- an empty replacement repository;

unless a separate reviewed recovery or sanitation plan explicitly requires it.

The private source repository and recovery backup must not be deleted merely
because GitHub redirects the old repository URL.

## Unresolved blockers

Before repository publication or npm beta publication:

- restore valid npm authentication;
- confirm administrative control of `@ruldenhq`;
- confirm package state using authenticated registry queries;
- configure npm account protection;
- configure trusted publishing and provenance in a later task;
- verify private vulnerability reporting;
- configure repository policies after transfer;
- complete public documentation and governance gates;
- complete clean-room cross-platform package testing;
- complete external consumer dogfooding;
- perform final namespace and legal-risk revalidation.

## Deferred tasks

TASK-0071 does not execute:

- repository transfer;
- visibility change;
- npm trusted-publisher configuration;
- npm beta publication;
- clean-room installation matrix;
- external dogfooding;
- CLI argument-contract repair;
- `.rulden` namespace implementation;
- source-directory rename;
- public beta stabilization;
- stable release.

## Claims that remain prohibited

Until later evidence exists, do not claim that:

- the repository is public;
- the repository has moved to `ruldenhq/rulden`;
- `@ruldenhq/cli` is published;
- npm scope administration is currently verified;
- trusted publishing is configured;
- provenance has been emitted for a public package;
- private vulnerability reporting is enabled;
- `.rulden` is supported;
- `tools/forge-validator` has been renamed;
- Rulden 1.0 is release-ready.

## Final decision

Preserve and transfer the existing repository in a later dedicated mutation
task.

Do not rewrite history under the evidence currently available.

Keep the repository private until the private security-reporting route and
public repository surface are verified.

Keep npm publication blocked until authenticated scope ownership, trusted
publishing, provenance, and published-tarball verification are complete.

## TASK-0085 superseding public-governance sequence

The earlier sequence that required GitHub private vulnerability reporting to
be enabled while the repository was still private is superseded by the
verified TASK-0085 platform state.

The private repository returned HTTP 404 for private vulnerability reporting,
while ruleset and branch-protection APIs returned HTTP 403 under the current
plan.

The controlled sequence is therefore:

1. complete local preparation and canonical verification;
2. obtain separate explicit approval for the listed GitHub mutations;
3. update and read back repository metadata;
4. change visibility from private to public;
5. require authenticated public read-back and unauthenticated HTTP 200;
6. enable and verify private vulnerability reporting after public
   propagation;
7. configure main governance and required checks;
8. restrict Actions and verify SHA-pinning policy;
9. create and read back the `npm-release` environment;
10. reconcile public documentation with the verified remote state.

No automatic visibility rollback is authorized.

This sequence does not authorize npm authentication changes, trusted
publisher configuration, package publication, tags, Releases, branch
deletion, history rewriting, organization billing changes, or additional
token scopes.

## TASK-0085 applied governance result

The canonical repository is public, private vulnerability reporting is
enabled, ruleset `19858669` governs the default branch, Actions use an exact
reviewed SHA-pinned allowlist, and the `npm-release` environment exists.

The homepage remains unset because no Rulden-owned public destination was
independently verified.

npm publisher control, trusted publishing, registry publication, Git tags,
and GitHub Releases remain assigned to later roadmap tasks.
