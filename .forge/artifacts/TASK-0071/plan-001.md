---
schema_version: 1
task_id: TASK-0071
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

TASK-0071 will produce an evidence-based publication strategy for the existing Rulden repository without executing repository transfer, public visibility changes, npm publication, trusted-publisher configuration, release creation, tag mutation, or Git history rewriting.

The task will consolidate the already collected Git, GitHub, npm, package, security, history, privacy, licensing, compatibility, and release evidence into a canonical publication decision and an operator runbook.

The working hypothesis is to preserve the complete existing repository and transfer it to `ruldenhq/rulden`, because the current evidence shows:

- the repository is private and controlled by the authenticated operator;
- the authenticated operator is an active administrator of the `ruldenhq` GitHub organization;
- the intended `ruldenhq/rulden` repository is not currently visible to that authenticated operator;
- the repository is not a fork, archived, or disabled;
- there are no open pull requests;
- historical tags and releases are present and should remain intact;
- all reachable Git history passed the repository-owned Gitleaks 8.30.1 full-history scan with zero findings;
- commit authors use GitHub noreply addresses;
- the Git history is small and contains no detected large binary, archive, database, key, log, or backup objects;
- the local package contract targets `@ruldenhq/cli@0.7.0-beta.1`;
- npm authentication is currently invalid and npm scope ownership therefore remains an unresolved external blocker.

This hypothesis may be rejected only if the documentation audit identifies a concrete publication blocker that materially outweighs the value of preserving task, pull-request, release, tag, and commit evidence.

## Confirmed baseline

The implementation must preserve the distinction between facts, decisions, assumptions, and unresolved blockers.

Confirmed facts include:

- local repository path: `/home/remem/templates/ai-project-template`;
- current repository: `puffynNeroun/ai-project-template`;
- current repository visibility: private;
- current default branch: `main`;
- authenticated GitHub user: `puffynNeroun`;
- authenticated user has full administrative permissions on the current repository;
- `ruldenhq` exists as a GitHub organization;
- `puffynNeroun` has active administrator membership in `ruldenhq`;
- no organization repositories are currently visible;
- local and remote `main` were synchronized at diagnostic HEAD `d506ca536ce9da14453c83e46d5749952e8f2ff1`;
- the repository contains historical Forge releases from `v0.2.0` through `v0.6.1`;
- `@ruldenhq/cli` is not publicly available through the unauthenticated registry lookup performed during diagnosis;
- local npm authentication currently returns `E401`;
- the package candidate remains `@ruldenhq/cli@0.7.0-beta.1`;
- the public executable remains `rulden`;
- the package engine range remains `Node.js >=24 <25`;
- the license remains Apache-2.0;
- the version-1 repository protocol currently remains `.forge`;
- the implementation source path currently remains `tools/forge-validator`;
- canonical Rulden verification passes with 557 tests.

The task must not convert an npm `E404` or an unauthenticated access response into a claim that a package or scope is definitively unowned, reserved, public, private, or claimable.

## Planned files

### `.forge/tasks/TASK-0071.yaml`

Maintain the precise scope, protected files, acceptance criteria, external-mutation prohibition, and required verification contract.

### `docs/REPOSITORY_PUBLICATION_STRATEGY.md`

Create the canonical TASK-0071 publication decision and operator runbook.

The document will contain:

- purpose and decision status;
- confirmed baseline;
- evidence taxonomy;
- repository history assessment;
- privacy assessment;
- npm ownership and authentication assessment;
- GitHub ownership and transfer assessment;
- selected publication strategy;
- rejected alternatives;
- compatibility decisions;
- security-reporting sequence;
- exact pre-transfer gate;
- transfer preparation sequence;
- visibility-change prerequisites;
- post-transfer verification;
- failure and recovery guidance;
- external blockers;
- deferred mutation tasks;
- explicit claims that must not yet be made.

### `docs/DECISIONS.md`

Append a concise TASK-0071 decision record that references the canonical strategy document rather than duplicating the entire analysis.

The decision record will state:

- preserve full Git history unless a newly proven blocker supersedes the decision;
- use transfer of the existing repository as the preferred publication mechanism;
- do not rewrite history for the historical email reference unless the operator explicitly classifies that address as prohibited for public disclosure;
- retain `.forge` as the version-1 compatibility namespace;
- defer source-path rename;
- treat valid npm authentication and scope administration evidence as a publication prerequisite;
- keep repository transfer and publication in a later mutation task.

### `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`

Update only current publication-strategy language where necessary.

The document must continue to preserve the accepted Rulden identity and superseded historical namespace decisions. It must not rewrite historical evidence or claim that transfer, visibility change, trusted publishing, or npm publication has occurred.

### `docs/PUBLIC_LAUNCH_READINESS.md`

Update the readiness register with:

- completed GitHub organization control evidence;
- clean history audit evidence;
- selected preserve-history strategy;
- unresolved npm authentication and scope-control gate;
- unresolved private vulnerability reporting activation gate;
- deferred repository transfer and public visibility mutation;
- deferred npm trusted publishing and beta publication.

### `.forge/artifacts/TASK-0071/*`

Create and finalize the required plan, build, test, and review evidence while preserving the contract-defined artifact chain.

## Implementation approach

### Phase 1: Evidence normalization

The Builder will collect the diagnostic facts already established during TASK-0071 and encode them into the canonical publication strategy.

Evidence will be grouped into:

- confirmed local Git facts;
- confirmed GitHub API facts;
- confirmed npm registry facts;
- authentication-dependent npm facts that remain unresolved;
- security-scanner evidence;
- privacy findings;
- compatibility decisions;
- operational restrictions.

No credential values, authentication tokens, raw secret reports, npm logs, or private authentication material will be copied into documentation.

### Phase 2: History publication decision

Evaluate three strategies:

1. Preserve and transfer the complete repository.
2. Sanitize selected history and transfer the rewritten repository.
3. Preserve the private source as an archive and publish a clean snapshot.

The comparison will cover:

- secret exposure;
- personal-data exposure;
- author metadata;
- historical evidence integrity;
- pull-request continuity;
- release and tag continuity;
- auditability;
- recovery complexity;
- maintenance burden;
- trust impact.

The expected decision is strategy 1 unless new evidence establishes a material blocker.

### Phase 3: Personal-email decision

The historical reference to `rememberfox00@gmail.com` will be classified precisely:

- it is not a secret;
- it is not current security-contact configuration;
- it appears in TASK-0070 review evidence describing removal of an unverified contact;
- removing it only from the current tree would not remove it from history;
- rewriting history solely for this reference would invalidate commit SHA continuity and weaken historical evidence.

The documentation will select one of:

- preserve as accepted historical evidence;
- block publication pending explicit privacy approval;
- require controlled history sanitation.

The expected recommendation is preservation unless the address owner explicitly requires non-disclosure.

### Phase 4: npm ownership gate

The strategy will record that:

- local npm authentication is currently invalid;
- scope administration has not been freshly verified;
- `@ruldenhq/cli` must not be published until valid authentication and scope control are confirmed;
- npm login, account protection, organization membership, trusted publisher setup, and publication remain external operator actions;
- no access mutation or package creation belongs to TASK-0071.

### Phase 5: Publication runbook

The runbook will separate operations into ordered gates:

1. Pre-transfer verification.
2. npm ownership verification.
3. GitHub organization and destination-name verification.
4. Backup and recovery preparation.
5. Repository transfer.
6. Remote and metadata synchronization.
7. Workflow and Pages verification.
8. Private vulnerability reporting activation.
9. Branch protection and repository policy configuration.
10. Public visibility change.
11. Public-surface verification.
12. Later trusted-publisher configuration.
13. Later beta publication.

TASK-0071 documents this sequence but executes none of its mutation steps.

### Phase 6: Documentation consistency

Cross-check active documentation so that no file incorrectly claims:

- the repository has already moved;
- the repository is already public;
- private vulnerability reporting is already enabled;
- `@ruldenhq/cli` is already published;
- trusted publishing is configured;
- npm scope administration has been freshly verified;
- `.rulden` is supported;
- `tools/forge-validator` has been renamed;
- historical Forge artifacts are current Rulden releases.

## Documentation approach

The new strategy document will be the detailed source of truth for repository publication.

Existing documents will have narrow responsibilities:

- `docs/DECISIONS.md`: concise accepted decisions;
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`: identity and package contract;
- `docs/PUBLIC_LAUNCH_READINESS.md`: gate and blocker register;
- `docs/REPOSITORY_PUBLICATION_STRATEGY.md`: publication decision and runbook;
- `SECURITY.md`: unchanged during TASK-0071 because the private reporting channel is not yet verified;
- historical task and release evidence: unchanged.

Duplicated facts will be minimized. Where detailed evidence already exists, documents should reference the canonical decision rather than reproduce large diagnostic outputs.

## Testing approach

The Tester will verify:

- only task-allowed files changed;
- protected files remain byte-for-byte unchanged;
- no branch, remote, tag, release, repository visibility, package, or workflow mutation occurred;
- no secret, token, npm log, or raw scanner report was added;
- documentation claims match the observed GitHub and npm evidence;
- unresolved npm authentication remains clearly marked;
- history strategy alternatives and consequences are documented;
- the privacy decision is explicit;
- `.forge` compatibility and source-path deferral are explicit;
- publication runbook ordering is safe and internally consistent;
- links and document references resolve;
- canonical `pnpm -C tools/forge-validator verify` passes;
- the repository-owned Gitleaks full-history scan remains clean;
- task artifacts form a valid evidence chain.

The Tester must not substitute the passing verification suite for a review of factual publication claims.

## Review approach

The Reviewer will independently challenge:

- whether preserve-history is justified;
- whether the personal-email decision is proportionate;
- whether npm `E401` and `E404` results are represented accurately;
- whether the runbook accidentally authorizes premature transfer or publication;
- whether rollback guidance is realistic;
- whether existing Forge history is preserved honestly;
- whether `.forge` compatibility is treated as a protocol decision rather than a branding failure;
- whether protected files or external systems were modified;
- whether the task should be accepted, rejected, or blocked.

## Out-of-scope boundaries

TASK-0071 will not:

- transfer or rename the repository;
- make the repository public;
- create a replacement repository;
- authenticate to npm on behalf of the operator;
- publish or reserve an npm package;
- configure trusted publishing;
- create GitHub releases or tags;
- enable repository security settings;
- change branch protection;
- modify GitHub Pages configuration;
- rewrite or sanitize history;
- rename `.forge`;
- add `.rulden`;
- rename `tools/forge-validator`;
- change CLI behavior;
- fix help and parser inconsistencies;
- publish beta or stable artifacts.

Any such operation requires a separate task contract with explicit mutation gates.

## Risks and mitigations

### Risk: treating npm registry errors as ownership proof

Mitigation:

- classify `E401` as invalid authentication;
- classify unauthenticated `E404` only as absence from the observed public lookup;
- require fresh authenticated ownership evidence before publication.

### Risk: unnecessary history rewrite

Mitigation:

- require a concrete secret, privacy, licensing, or legal blocker;
- document the impact on commit SHA, PR, tag, release, and task evidence;
- prefer preservation where risk is low.

### Risk: making the repository public before private reporting is ready

Mitigation:

- place private vulnerability reporting activation and verification before public visibility in the runbook;
- keep `SECURITY.md` claims conservative until configuration is confirmed.

### Risk: transfer breaks workflows, Pages, remotes, or metadata

Mitigation:

- define exact post-transfer checks;
- verify new repository identity, `origin`, default branch, workflows, environments, Pages, releases, tags, PR history, issue URLs, package metadata, and documentation;
- preserve a recovery procedure.

### Risk: duplicate sources of truth

Mitigation:

- use the new strategy document for operational detail;
- keep decision and readiness documents concise;
- avoid creating parallel compatibility or publication policies.

### Risk: TASK-0072 or release work

Mitigation:

- keep CLI parser/help work, trusted publishing, package publication, clean-room installation, and source-layout migration deferred to later tasks.

## Expected outcome

TASK-0071 should end with:

- a canonical repository publication strategy;
- an explicit preserve-history or alternative decision;
- a documented privacy decision for the historical email reference;
- confirmed GitHub organization control evidence;
- an explicit npm authentication and ownership gate;
- a safe repository transfer and visibility runbook;
- documented security-reporting prerequisites;
- preserved `.forge` compatibility;
- deferred source-path rename;
- updated decision and readiness records;
- no external mutation;
- passing canonical verification;
- independent Tester PASS and Reviewer ACCEPT evidence.

## Outcome

READY_FOR_APPROVAL
