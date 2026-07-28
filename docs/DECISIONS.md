# Decisions

Record decisions that affect architecture, product scope, operations, security, or long-term maintenance.

## Entry Template

### YYYY-MM-DD: Decision Title

- Status: Proposed | Accepted | Superseded
- Context:
- Decision:
- Alternatives considered:
- Consequences:
- Follow-up actions:

## Log

Add accepted project decisions here as they are made. Do not backfill history unless it is useful and accurate.

### 2026-06-17: Repository-Tracked Stage Handoff Artifacts

- Status: Accepted
- Context: Planner, Builder, Tester, and Reviewer handoffs need persistent records that are reviewable in the repository without adding runtime orchestration.
- Decision: Store stage handoffs under `.forge/artifacts/TASK-XXXX/<artifact-slug>-NNN.md` using YAML front matter for minimal metadata and Markdown bodies for human-readable content. Supported artifacts are `plan`, `build_report`, `test_report`, and `review_report`.
- Alternatives considered: Keep handoffs only in chat; add validator-enforced schemas immediately; build an orchestration runtime or external state store.
- Consequences: Handoffs become repository-tracked and append-only by policy. Attempts are numbered independently per artifact type. Task YAML remains the source of task status and scope, artifact files are stage handoffs, `docs/TASKS.md` is the human-readable board, Git history is the audit trail, and GitHub pull requests are delivery history.
- Follow-up actions: Keep role artifact permissions narrowly scoped to each role's own new artifact file. Defer validator enforcement, automatic status transitions, orchestration, human approval artifacts, and delivery evidence artifacts.

### 2026-07-15: Versioned Tarball Distribution Contract

- Status: Accepted
- Context: TASK-0058 found no package version, failing pack commands, no deterministic installed-version command, no clean consumer installation evidence, and contradictory external artifact selector names.
- Decision: Distribute Forge Validator releases as versioned npm-compatible tarballs installed as project-local dependencies. Keep source checkout as the complete development and repository-operator mode. Do not claim public npm publication or guaranteed global installation.
- Decision: Use `tools/forge-validator/package.json` as the authoritative version source and expose it through `forge --version` and `forge -v`.
- Decision: Use `plan`, `build-report`, `test-report`, and `review-report` as canonical external selectors. Preserve underscored selectors as aliases and underscored internal metadata.
- Alternatives considered: immediate npm publication; required global installation; unversioned source archives; separate scaffold and finalizer selector tables; rewriting historical artifact metadata.
- Consequences: release preparation must verify both pack commands, exact archive inventory, clean installation, installed CLI behavior, and source-checkout independence.
- Follow-up actions: TASK-0060 verifies and publishes version 0.6.0 and attaches the approved tarball.

## 2026-07-21 - TASK-0064 public launch audit decisions

### Public distribution

The npm registry is the required primary package channel.

Private GitHub Release URLs are rejected as ordinary consumer dependency URLs.
GitHub Release tarballs remain secondary immutable verification artifacts.

### Product identity

The internal names `Forge`, `Project Forge`, `ForgePilot`,
`@local/forge-validator`, and the generic `forge` binary are not approved public
launch identities.

A dedicated naming task must select the replacement. TASK-0064 intentionally
does not make a final naming decision.

### Product boundary

The open-source core must remain complete for local and CI operation without a
hosted account.

A future hosted control plane may add collaboration, policy, analytics,
enterprise identity, billing, and managed execution through published
contracts rather than exclusive private coupling.

### Public visibility

Repository visibility must remain private until security, ownership, license,
naming, package distribution, cross-platform consumer, and public
documentation gates are closed.

### License status

Apache License 2.0 remains a provisional recommendation. It is not adopted by
this audit and requires ownership, attribution, and independent license review.

## 2026-07-21 - TASK-0065 security history decisions

### Independent scanner

Project Forge uses Gitleaks 8.30.1 as the independent full-history secret
scanner for the current public-launch gate.

The Linux x64 release archive is accepted only when SHA-256
`551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`
matches.

### History scope

The security runner refuses shallow repositories and scans all reachable
branch, remote, and tag refs.

Pull-request and main CI must use complete checkout with `fetch-depth: 0`.

### Failure and disclosure policy

Scanner unavailability, integrity failure, malformed output, and scanner errors
fail closed.

Raw reports and scanner logs are deleted. Normal output may include only
finding count, rule ID, path, line, commit, and fingerprint when safe.

### Exception policy

TASK-0065 adopts no allowlist or baseline suppression.

A future exception must be narrow, evidence-backed, documented, and reviewed
through the normal Forge lifecycle.

### Visibility boundary

A clean independent scanner result closes one security assurance gate. It does
not authorize public visibility and does not close ownership, license, naming,
distribution, consumer, documentation, or public-beta gates.

## 2026-07-22 - TASK-0066 public identity and package contract

### Public identity

- Status: Accepted
- Decision: Select **Rulden** as the public identity recommendation for the
  open-source core and **Rulden Cloud** as the future hosted-product name.
- Decision: Use the proposed tuple `rulden/rulden`, `@rulden`,
  `@rulden/cli`, and binary `rulden`.
- Context: Three naming rounds considered 285 distinct candidates. A direct
  read-only preflight found no exact public package or GitHub identity for
  Rulden, while `rulden.com` is registered and social/trademark surfaces remain
  unresolved.
- Consequence: The decision is valid for documentation and implementation
  planning, but it is not a reservation, publication, or legal-clearance claim.

### Package contract

- Status: Accepted
- Decision: The first public candidate is
  `@rulden/cli@0.7.0-beta.1` under the `beta` dist-tag with binary `rulden`.
- Decision: Use exact project-local npm or pnpm installation. Do not require a
  PAT, private GitHub access, source checkout, `NODE_PATH`, package linking, a
  hosted account, or global installation.
- Decision: The first beta targets Node.js `>=24 <25`; widening requires
  TASK-0069 compatibility evidence.
- Decision: The public package does not export `forge` as a compatibility
  binary.

### Migration and evidence

- Status: Accepted
- Decision: `Project Forge`, `Forge`, `ForgePilot`,
  `@local/forge-validator`, and the `forge` binary become internal or
  historical identities according to the canonical migration map.
- Decision: Immutable v0.6.0 and v0.6.1 evidence retains historical names and
  must not be rewritten.
- Follow-up actions: TASK-0067 licensing; TASK-0068 package and publishing
  implementation; TASK-0069 cross-platform consumer proof; TASK-0070
  controlled beta and final external mutation approval.

## 2026-07-22 - Apache-2.0 ownership and licensing baseline

- Status: Accepted by TASK-0067 Builder, pending independent Tester and Reviewer evaluation.
- Decision: License the Rulden open-source core under Apache-2.0 with Teslia Oleksandr Oleksiyovych as the current personal copyright holder.
- Decision: Do not create NOTICE, THIRD_PARTY_NOTICES.md, or mechanical source headers without a concrete attribution or redistribution requirement.
- Decision: Temporarily close unsolicited external code contributions. The intended later model is inbound-equals-outbound plus DCO 1.1, without a CLA unless a concrete need emerges.
- Evidence: The read-only Builder audit found zero blocker candidates, the full-history Gitleaks scan was clean, and the only production dependency is separately installed `yaml@2.9.0` under ISC.

## 2026-07-24 - TASK-0069 public namespace recovery

### Superseding namespace decision

- Status: Accepted
- Decision: Preserve the product name **Rulden**, hosted-product name
  **Rulden Cloud**, and public binary `rulden`.
- Decision: Supersede the unavailable `rulden/rulden`, `@rulden`, and
  `@rulden/cli` namespace tuple with the operator-reserved
  `ruldenhq/rulden`, `@ruldenhq`, and `@ruldenhq/cli` tuple.
- Decision: Preserve version `0.7.0-beta.1`, Apache-2.0, Node.js
  `>=24 <25`, `yaml@2.9.0`, public npm access, and the approved package
  inventory and runtime behavior.
- Context: The first TASK-0069 build failed closed because the original public
  namespaces were unavailable. Its plan and blocked build report remain
  immutable historical evidence.

### Mutation boundary

- Status: Accepted
- Decision: TASK-0069 corrects local package, workflow, test, and current
  documentation references only.
- Decision: Repository transfer and public-readiness are deferred to a
  separate future task.
- Decision: npm trusted-publisher configuration and the first npm publication
  are deferred to another separate future task.
- Consequence: This decision does not claim that the repository has moved or
  become public, that trusted publishing is configured, or that
  `@ruldenhq/cli` has been published.

## 2026-07-25 - TASK-0071 repository publication strategy

### History and repository decision

- Status: Accepted by Builder, pending independent Tester and Reviewer
  evaluation.
- Decision: Preserve and later transfer the existing repository to
  `ruldenhq/rulden`.
- Decision: Do not rewrite history under the evidence currently available.
- Decision: Preserve historical commits, task evidence, pull requests, tags,
  Releases, and Forge naming.
- Context: The reachable history is compact, commit identities use GitHub
  noreply addresses, and the repository-owned Gitleaks 8.30.1 full-history scan
  returned `CLEAN` with zero findings.

### Privacy decision

- Decision: Preserve the historical personal-email reference in TASK-0070
  review evidence.
- Context: The address is not a credential or current security contact. It
  records removal of an unverified contact from `SECURITY.md`.
- Exception: An explicit non-disclosure request from the address owner would
  require a separate controlled sanitation plan before public visibility.

### Ownership and mutation boundary

- Decision: GitHub organization control is confirmed for `ruldenhq`.
- Decision: npm administration is not freshly confirmed because local
  authentication returned `E401`.
- Decision: Valid authenticated control of `@ruldenhq` is a mandatory
  publication prerequisite.
- Decision: Keep `.forge` as the version-1 compatibility namespace and defer
  the `tools/forge-validator` rename.
- Decision: TASK-0071 performs no repository transfer, visibility change, npm
  publication, trusted-publisher configuration, release mutation, tag
  mutation, or history rewrite.
- Canonical runbook:
  `docs/REPOSITORY_PUBLICATION_STRATEGY.md`.

### TASK-0085 roadmap and public-governance boundary

- Decision: TASK-0085 owns the previously skipped public repository
  governance stage because TASK-0084 was completed as the public CLI help and
  beta exit-code baseline.
- Decision: unreleased roadmap identifiers are shifted through TASK-0093
  without rewriting completed task history.
- Decision: the canonical repository description is
  `Contract-driven CLI and workflow for evidence-based AI-assisted software delivery.`
- Decision: the homepage remains unset until control and public reachability
  of a Rulden-owned destination are independently verified.
- Decision: local preparation does not authorize remote GitHub mutation.
- Decision: visibility and security-setting changes require separate explicit
  operator approval naming the intended mutation categories.
- Decision: public visibility must be followed by verified private
  vulnerability reporting, main governance, Actions restrictions,
  SHA-pinning read-back, and an `npm-release` environment.
- Decision: no automatic visibility rollback, npm publication, tag, Release,
  force push, history rewrite, branch deletion, billing change, or token-scope
  expansion is authorized by this decision.

### TASK-0085 applied remote governance result

- `ruldenhq/rulden` is the public canonical repository.
- Private vulnerability reporting is the verified security intake.
- Ruleset `19858669` governs the default branch.
- Actions are restricted to the reviewed SHA-pinned surface.
- `npm-release` is the dedicated publication environment.
- The homepage remains unset until a Rulden-owned destination is verified.
- TASK-0085 performed no npm publication, tag, Release, branch deletion,
  history rewrite, or organization billing mutation.
