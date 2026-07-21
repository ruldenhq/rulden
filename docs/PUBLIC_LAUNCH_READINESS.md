# Public Launch Readiness

Status: **NOT READY FOR PUBLIC LAUNCH**
Audit date: 2026-07-21
Task: TASK-0064
Planner commit: `5935461f3f514c1d085e111bbee770c9f947066b`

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
| PLR-001 | GitHub secret scanning is disabled and Gitleaks was unavailable. Manual filename and high-confidence pattern scans found no paths, but independent history scanning is incomplete. | Critical gate | Yes | Enable or run at least one independent full-history scanner with redacted output, review results, and record closure. |
| PLR-002 | The repository has no root `LICENSE`, `NOTICE`, or detected project attribution file. | Critical gate | Yes | Complete ownership and third-party review, adopt an approved license, and add required notices. |
| PLR-003 | `Forge`, `Project Forge`, `ForgePilot`, the `@forge` scope, and the `forge` binary have material ecosystem collisions. | High | Yes | Select and verify a distinctive public identity across package, CLI, repository, domain, social, and preliminary trademark surfaces. |
| PLR-004 | Package metadata is internal-only: `@local/forge-validator`, `private: true`, and the generic `forge` binary. | High | Yes | Create an approved public scoped package identity, unique binary, complete metadata, and intentional public access. |
| PLR-005 | No npm publication workflow or trusted-publishing configuration exists. | High | Yes | Add a separately reviewed OIDC trusted-publishing workflow with minimal permissions, provenance, exact version checks, and failure recovery. |
| PLR-006 | DF-C008 blocks ordinary consumer installation from the private GitHub Release URL. | High | Yes | Publish an exact public npm beta and use GitHub archives only as secondary verification artifacts. |
| PLR-007 | ForgePilot still uses a copied runtime and its TASK-0014 is blocked. | High | Yes | Migrate ForgePilot only after the exact public beta passes independent installation checks. |
| PLR-008 | Audit execution was on WSL/Linux; public Windows and macOS consumer evidence is absent. | High | Yes | Add clean npm and pnpm consumer tests across Linux, macOS, and Windows. |
| PLR-009 | Public-facing repository governance and onboarding documentation is incomplete and was outside this audit's mutation scope. | Medium | Yes | Prepare public README, security policy, contribution guide, code of conduct, support policy, migration guide, and issue templates. |
| PLR-010 | Node.js `>=24` narrows the potential adopter base. | Medium | No, if explicit | Evaluate support policy and document the decision before beta. |
| PLR-011 | The repository is private and GitHub reports no license metadata. | High | Yes | Close the security, licensing, naming, package, and documentation gates before a visibility change. |
| PLR-012 | Current tree and history regex scans found no high-confidence secret paths, sensitive filenames, or blobs at least 1 MiB. | Positive evidence | No | Preserve the result, but do not treat it as a substitute for an independent scanner. |
| PLR-013 | Package dry-run, dependency license inventory, production audit, release checksums, and 549 canonical tests passed. | Positive evidence | No | Preserve as baseline evidence and re-run after implementation tasks. |

## Security and history assessment

### Passed evidence

- no tracked sensitive filenames matched the audit inventory;
- no current-tree high-confidence secret path matched;
- no full-history high-confidence secret path matched;
- no historical sensitive filename matched;
- no Git blob of at least 1 MiB was reported;
- suspected secret values were not printed into the evidence report.

### Unclosed evidence

- GitHub secret scanning is disabled on the private repository;
- Gitleaks is not installed;
- no second independent scanner result exists;
- manual false-positive review from an independent tool does not exist.

Conclusion: no confirmed secret was found, but the security gate remains open.

## License assessment

Only `yaml@2.9.0` appeared in the production dependency license inventory, with
ISC metadata. No production vulnerability was reported.

No root project license or notice file exists. Apache License 2.0 is the
provisional recommendation, not an adopted decision.

Conclusion: no dependency conflict was detected in the collected metadata, but
the repository cannot be presented as open source until ownership, attribution,
and license adoption are complete.

## Naming assessment

### Confirmed conflicts

- npm `forge@2.3.0` exists and exports `forge`;
- Atlassian publishes `@forge/cli` and exports `forge`;
- other AI and developer tools publish packages and binaries using Forge;
- npm `project-forge` exists;
- GitHub has many established `forge` and `project-forge` repositories;
- GitHub has multiple AI-development repositories named ForgePilot.

### Evidence gaps

- candidate replacement names were not generated or evaluated;
- domains were not verified;
- social handles were not verified;
- formal trademark clearance was not performed.

Conclusion: the current names are rejected for public launch; the final
replacement is deferred to a dedicated naming task.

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
| Security and history | Blocked | Independent redacted full-history scan reviewed and closed. |
| Licensing and ownership | Blocked | Approved license and required notices committed. |
| Naming | Blocked | Distinctive product, package, scope, repository, CLI, and hosted names verified. |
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
- Node.js 24 may remain the beta floor only if the decision is explicit and
  public documentation states it.

## Sequenced follow-up work

1. Naming and namespace selection.
2. Independent secret/history scan and ownership review.
3. License and notice adoption.
4. Package metadata, unique CLI binary, and public archive preparation.
5. Trusted npm publishing and provenance.
6. Cross-platform clean-consumer validation.
7. ForgePilot package adoption.
8. Public repository documentation and governance.
9. Final visibility and beta readiness audit.

## Final readiness verdict

Project Forge is **not ready** for public visibility or public beta.

The runtime and lifecycle baseline are healthy. The remaining blockers are
product identity, security assurance, licensing, public distribution,
cross-platform consumer proof, and public repository preparation.
