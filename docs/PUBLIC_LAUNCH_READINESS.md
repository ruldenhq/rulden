> **Current-status notice - TASK-0081**
>
> This document is retained as historical release-readiness evidence.
> It is superseded for current decisions by
> [`RELEASE_READINESS_1_0.md`](RELEASE_READINESS_1_0.md).
>
> Do not use statements below as proof that Rulden is publicly installable,
> publicly visible, or ready for stable 1.0 unless the newer readiness document
> records current reproducible evidence.

# Public Launch Readiness

## Current-state notice

This document preserves a historical pre-public readiness audit.

TASK-0085 has since made `ruldenhq/rulden` public and established the
repository governance recorded in `docs/RELEASE_READINESS_1_0.md`.

Status: **NOT READY FOR PUBLIC LAUNCH**
Audit date: 2026-07-21
Task: TASK-0064
Planner commit: `5935461f3f514c1d085e111bbee770c9f947066b`
Security control update: TASK-0065
Identity contract update: TASK-0066

## Audit baseline

The audit began from a synchronized and clean state:

- task branch: `task/TASK-0064-public-launch-readiness-audit`;
- task HEAD: `5935461f3f514c1d085e111bbee770c9f947066b`;
- local, tracking, and remote main:
  `b5fa98bdc169a3079cffc4c1a725906e900b34bb`;
- repository visibility: private;
- open TASK-0064 pull request: absent;
- latest main Forge Contracts run: successful;
- task status at Builder start: approved.

The evidence collector reported SHA-256
`44c912807cf07e37df52ab750e73b82252b44d733c2606810850a5cf00f0e31e`
for its 1452-line local report. The raw report is intentionally not committed.

## Verified release integrity

### v0.6.0

- annotated tag object:
  `adbfdd678ef32f0d1a1f19321a1c7116c87b14c5`;
- target commit:
  `8992605a6036011d4e77fe9157bc54b0d18fef58`;
- tarball SHA-256:
  `2f43be1545960ba890920c96ee692a758213d3222f9b09286afafe12c9507989`;
- checksum asset SHA-256:
  `87f92a1000de0e028c031a6858bfb7f6cc6cb7915d13ad48f4e451ed1ad0f2d8`.

### v0.6.1

- annotated tag object:
  `05ebb6ef32d8adfd07638482664c8a81da85cfce`;
- target commit:
  `2de80380c0e5d342d7a244136dc4fb810fb1e598`;
- tarball SHA-256:
  `8cd73d7928989efb3ce249aa0c29c7811c6b20443e3b3311bf634318d19686ec`;
- checksum asset SHA-256:
  `ae73834a58eeda9384f62643a2045f55f194e3fe57f799e4deb706f99fe677ca`.

Local refs, remote refs, GitHub metadata, downloaded assets, and computed
digests matched. Existing releases remain immutable evidence.

## Package baseline

The repository intentionally has no root `package.json`, lockfile, or workspace
file. This is a repository-layout fact, not a defect.

The packaged runtime is under `tools/forge-validator`:

- package: `@local/forge-validator`;
- version: `0.6.1`;
- private: `true`;
- Node.js: `>=24`;
- binary: `forge`;
- package inventory: README, package metadata, and 23 runtime source files;
- production dependencies: one, `yaml@2.9.0`;
- dependency license metadata: ISC;
- production vulnerability audit: zero findings at all severities.

## Findings

| ID | Finding | Severity | Launch blocker | Required remediation |
| --- | --- | --- | --- | --- |
| PLR-001 | TASK-0065 adds a pinned, fail-closed Gitleaks full-history runner and recurring PR/main workflow. The independent baseline reports zero findings. | Closed control | No | Preserve immutable pins, complete-history checkout, redacted output, and recurring CI enforcement. |
| PLR-002 | The repository has no root `LICENSE`, `NOTICE`, or detected project attribution file. | Critical gate | Yes | Complete ownership and third-party review, adopt an approved license, and add required notices. |
| PLR-003 | TASK-0066 rejects the Forge-family identity and selects Rulden, Rulden Cloud, `@rulden/cli`, and binary `rulden`. | Decision closed; mutation gate open | Yes | Revalidate and reserve only in later explicitly approved tasks; preserve the canonical TASK-0066 contract. |
| PLR-004 | Package implementation is still internal-only, but TASK-0066 defines the complete target contract for `@rulden/cli@0.7.0-beta.1` and binary `rulden`. | High | Yes | Implement the approved metadata and binary contract in TASK-0068 after TASK-0067 licensing. |
| PLR-005 | No npm publication workflow or trusted-publishing configuration exists. | High | Yes | Add a separately reviewed OIDC trusted-publishing workflow with minimal permissions, provenance, exact version checks, and failure recovery. |
| PLR-006 | DF-C008 blocks ordinary consumer installation from the private GitHub Release URL. | High | Yes | Publish an exact public npm beta and use GitHub archives only as secondary verification artifacts. |
| PLR-007 | ForgePilot still uses a copied runtime and its TASK-0014 is blocked. | High | Yes | Migrate ForgePilot only after the exact public beta passes independent installation checks. |
| PLR-008 | Audit execution was on WSL/Linux; public Windows and macOS consumer evidence is absent. | High | Yes | Add clean npm and pnpm consumer tests across Linux, macOS, and Windows. |
| PLR-009 | Public-facing repository governance and onboarding documentation is incomplete and was outside this audit's mutation scope. | Medium | Yes | Prepare public README, security policy, contribution guide, code of conduct, support policy, migration guide, and issue templates. |
| PLR-010 | TASK-0066 deliberately narrows the first beta to Node.js `>=24 <25`; broader support is unproven. | Accepted beta constraint | No, if explicit | TASK-0069 may widen only after cross-platform compatibility proof. |
| PLR-011 | The repository is private and GitHub reports no license metadata. | High | Yes | Close the security, licensing, naming, package, and documentation gates before a visibility change. |
| PLR-012 | Current tree and history regex scans found no high-confidence secret paths, sensitive filenames, or blobs at least 1 MiB. | Positive evidence | No | Preserve the result, but do not treat it as a substitute for an independent scanner. |
| PLR-013 | Package dry-run, dependency license inventory, production audit, release checksums, and 549 canonical tests passed. | Positive evidence | No | Preserve as baseline evidence and re-run after implementation tasks. |

## Security and history assessment

### Closed independent control

TASK-0065 adds:

- Gitleaks 8.30.1 from an official release archive with an exact SHA-256;
- a repository-owned fail-closed local runner;
- complete reachable history scanning with `--log-opts="--all"`;
- 100 percent redaction and deletion of raw scanner output;
- a pull-request and main-branch workflow with complete checkout;
- least-privilege `contents: read` permissions;
- no allowlists or baseline suppressions;
- a clean independent baseline with zero findings.

GitHub secret scanning remains unavailable on the private repository, but it is
no longer the only path to independent history evidence.

Conclusion: TASK-0065 closes the independent secret and history scanner gate.
This is bounded evidence, not proof that no secret exists and not authorization
to change repository visibility.

## License assessment

Only `yaml@2.9.0` appeared in the production dependency license inventory, with
ISC metadata. No production vulnerability was reported.

No root project license or notice file exists. Apache License 2.0 is the
provisional recommendation, not an adopted decision.

Conclusion: no dependency conflict was detected in the collected metadata, but
the repository cannot be presented as open source until ownership, attribution,
and license adoption are complete.

## Naming assessment

### Decision completed by TASK-0066

TASK-0066 selects:

- product: Rulden;
- hosted product: Rulden Cloud;
- repository target: `rulden/rulden`;
- package: `@rulden/cli`;
- binary: `rulden`;
- primary domain target: `rulden.dev`.

Direct point-in-time checks returned no exact public npm, scoped npm, PyPI,
crates.io, GitHub account, GitHub repository, or GitHub organization record for
Rulden. The exact `.com` is registered; `.dev`, `.io`, and `getrulden.com`
returned no RDAP record.

Cross-category exact-word uses exist in jewelry, clothing, and fictional
content. Social-handle status and formal trademark clearance remain
unresolved.

Conclusion: the identity decision is complete for implementation planning.
Public launch remains blocked until same-day revalidation, legal review where
appropriate, and actual namespace reservation are separately authorized.
## Workflow and publication assessment

Current workflow evidence shows:

- Forge Contracts has `contents: read`;
- Pages has `contents: read` and `id-token: write`;
- no npm publish command was found;
- no package publication credential surface was found;
- no trusted npm publishing workflow exists.

The Pages OIDC permission is not evidence of npm trusted publishing.

A future publication workflow must be separately implemented and reviewed.

## Launch gates

| Gate | Status | Exit condition |
| --- | --- | --- |
| Security and history | Closed by TASK-0065 | Pinned full-history baseline is clean and the fail-closed PR/main workflow remains enforced. |
| Licensing and ownership | Blocked | Approved license and required notices committed. |
| Naming decision | Closed by TASK-0066 for implementation planning | Rulden tuple remains selected and internally consistent. |
| Namespace and legal revalidation | Blocked | Same-day package, GitHub, CLI, domain, social, company-name, and trademark gates pass before external mutation. |
| npm distribution | Blocked | Exact public beta published through trusted publishing with provenance. |
| Consumer bootstrap | Blocked | Clean npm and pnpm consumers work without PAT or source checkout. |
| Cross-platform | Blocked | Linux, macOS, and Windows evidence passes. |
| Repository documentation | Blocked | Public onboarding, security, contribution, support, and migration docs complete. |
| External consumer proof | Blocked | ForgePilot adopts the exact beta and completes its lifecycle. |
| Public visibility | Blocked | All preceding launch blockers are closed in a final audit. |
| Public beta | Blocked | Naming, security, license, package, consumer, and documentation gates pass. |

## Accepted and non-blocking risks

- GitHub Release tarballs remain secondary immutable evidence.
- The absent root package files are an intentional layout fact.
- Historical release names remain unchanged.
- The hosted product is deferred and does not block an independent local core.
- Node.js 24 is the explicit first-beta line. A separate compatibility task
  must prove any widened range.

## Sequenced follow-up work

1. Rulden identity decision completed by TASK-0066; external revalidation and reservation remain deferred.
2. Ownership, attribution, license, and notice adoption in TASK-0067.
3. Rulden package metadata, binary migration, trusted publishing, provenance, and recovery in TASK-0068.
4. Correct the unavailable public namespaces locally in TASK-0069.
5. Transfer the repository and complete public-readiness in a separate task.
6. Configure trusted publishing and perform the first npm publication in
   another separate task.
7. Cross-platform clean-consumer validation.
8. ForgePilot exact-package adoption.
9. Public repository documentation and governance.
10. Final visibility readiness audit.

## Final readiness verdict

Project Forge is **not ready** for public visibility or public beta.

The runtime and lifecycle baseline are healthy. The identity decision is now
complete, but licensing, external namespace revalidation, package
implementation, public distribution, cross-platform consumer proof, and
public repository preparation remain blocking.

## TASK-0067 licensing gate update

The ownership and licensing implementation adopts Apache-2.0, records Teslia Oleksandr Oleksiyovych as the current personal copyright holder, and temporarily closes unsolicited external code contributions. The gate is implementation-complete but remains pending independent Tester and Reviewer acceptance and merge.

## TASK-0068 package and publication gate update

TASK-0068 migrates the implementation candidate to the approved Rulden public
identity without performing an external publication.

Implemented candidate contract:

- package: `@rulden/cli`;
- version: `0.7.0-beta.1`;
- binary: `rulden`;
- license: Apache-2.0;
- Node.js: `>=24 <25`;
- production dependency: `yaml@2.9.0`;
- public package metadata and npm `publishConfig`;
- package-local Apache-2.0 license inventory;
- project-local npm and pnpm consumer contract;
- minimal GitHub OIDC trusted-publishing workflow;
- npm provenance and `beta` dist-tag enforcement;
- no long-lived npm publication token architecture.

This update changes the current implementation state of findings PLR-004 and
PLR-005 from absent to implementation-complete pending independent Tester,
Reviewer, merge, and external configuration.

It does not close the public-launch gate. The following remain blocked or
outside TASK-0068:

- same-day namespace and legal revalidation;
- creation or configuration of the npm organization;
- npm trusted-publisher registration;
- actual npm publication;
- independent installation from the public registry;
- Linux, macOS, and Windows consumer proof in TASK-0069;
- controlled public beta launch in TASK-0070;
- ForgePilot adoption;
- public repository governance and final visibility audit.

The historical TASK-0064 audit baseline and v0.6.x evidence above remain
unchanged. Current distribution rules are defined in `docs/DISTRIBUTION.md`.

## TASK-0069 public namespace recovery update

The original TASK-0069 release attempt failed closed before any external
mutation because the `rulden/rulden` and `@rulden/cli` identities were
unavailable. Its original plan and blocked build report remain immutable
historical evidence.

The recovery operator confirmed the replacement GitHub organization
`ruldenhq` and npm scope `@ruldenhq`. TASK-0069 therefore corrects the local,
unpublished candidate to:

- future repository identity: `ruldenhq/rulden`;
- package: `@ruldenhq/cli`;
- version: `0.7.0-beta.1`;
- binary: `rulden`;
- license: Apache-2.0;
- Node.js: `>=24 <25`;
- production dependency: `yaml@2.9.0`;
- package access: public.

This does not close the public-launch gate. TASK-0069 does not transfer or
expose the repository, configure npm trusted publishing, or publish the
package. Repository transfer and public-readiness belong to a separate future
task. Trusted-publisher configuration and the first npm publication belong to
another separate future task.

## TASK-0071 repository publication strategy update

TASK-0071 selects preservation and later transfer of the existing repository as
the preferred publication strategy.

Confirmed controls:

- authenticated GitHub administration of the current private repository;
- active administrator membership in the `ruldenhq` organization;
- no visible destination repository conflict during the diagnostic;
- no open pull requests;
- historical tags and Releases remain present;
- commit author identities use GitHub noreply addresses;
- full reachable history passed the pinned Gitleaks 8.30.1 scan with zero
  findings;
- no large binary, archive, database, private-key, log, or backup blocker was
  identified.

Accepted decision:

- preserve commits, PR history, tags, Releases, task artifacts, and historical
  Forge naming;
- do not rewrite history solely for the personal-email reference in TASK-0070
  review evidence;
- retain `.forge` as the version-1 compatibility namespace;
- defer the `tools/forge-validator` rename.

Remaining blockers:

- local npm authentication returned `E401`;
- authenticated administration of `@ruldenhq` must be re-established;
- authenticated package-state verification remains incomplete;
- private vulnerability reporting is not enabled or verified;
- repository transfer has not occurred;
- public visibility has not been approved;
- trusted publishing and npm provenance are not configured externally;
- public-registry and cross-platform consumer proof remains incomplete.

The ordered publication and recovery runbook is defined in
`docs/REPOSITORY_PUBLICATION_STRATEGY.md`.

TASK-0071 does not execute any external mutation.
