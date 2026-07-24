# Public Product Strategy

Status: TASK-0066 identity decision; not public-launch authorization
Audit date: 2026-07-21
Identity decision date: 2026-07-22
Tasks: TASK-0064 and TASK-0066
Audit evidence baseline: `5935461f3f514c1d085e111bbee770c9f947066b`
Identity Planner baseline: `4521a79841330133d8a9d0e4dbe304224128e00b`

## Executive decision

Rulden is the selected public identity recommendation for the open-source core.
Rulden Cloud is the selected future hosted-product name.

This identity decision is complete for documentation and implementation
planning. It does not authorize public launch, namespace reservation, domain
registration, repository renaming, package publication, or trademark filing.

The recommended product model is:

1. the self-contained Rulden open-source core distributed through
   `@ruldenhq/cli`;
2. the optional Rulden Cloud control plane consuming stable public contracts;
3. a project-local exact-version CLI installation with the `rulden` binary.

`Project Forge`, `Forge`, and `ForgePilot` remain internal or historical names
until later implementation tasks perform approved migrations. They are not
approved permanent public identities.
## Confirmed core capability

The verified open-source core currently includes:

- the `forge` command-line dispatcher;
- repository contract validation;
- task and artifact lifecycle contracts;
- Planner, Builder, Tester, and Reviewer role contracts;
- task scaffolding and lifecycle transitions;
- artifact scaffolding and finalization;
- local status and next-action diagnostics;
- prompt generation;
- workflow smoke testing;
- safe implementation and completion PR operators;
- PR status and bounded check watching;
- release status verification;
- compatibility wrappers for existing repository workflows.

The canonical suite passed 549 tests with zero failures on the audit baseline.

## Open-source core boundary

The public core should contain the functionality required to operate against a
local Git repository and ordinary GitHub CI without a hosted service.

### Settled open-core surfaces

- CLI runtime and validation engine;
- task, artifact, workflow, and role schemas;
- local project templates;
- local lifecycle state and diagnostics;
- prompt generation;
- package-safe PR and release operators;
- CI integration examples;
- migration and bootstrap documentation;
- reproducible tests and release verification.

### Required properties

The core must:

- work without an account on a future hosted product;
- work without a personal access token for package installation;
- work without private repository access;
- work without source checkout, package linking, or `NODE_PATH`;
- use exact package versions;
- remain scriptable and deterministic;
- expose versioned contracts that a hosted service may consume;
- retain a complete local workflow even when hosted services are unavailable.

## Hosted control-plane boundary

A future hosted or commercial product may provide:

- GitHub App installation and repository synchronization;
- centralized project and organization views;
- team policy enforcement;
- approval routing;
- hosted execution;
- notifications;
- audit retention and reporting;
- token, cost, and model analytics;
- role-based access control;
- single sign-on;
- billing;
- enterprise support.

The hosted product must not own the only copy of lifecycle state or make the
open-source CLI dependent on a proprietary API for normal operation.

Integration should occur through published contracts and explicit APIs rather
than private source coupling.

## Distribution strategy

### Primary channel

The npm registry must be the primary installation channel.

The target public package must provide:

- a distinctive public scoped name;
- a distinctive CLI binary that does not claim the generic `forge` command;
- an exact prerelease version;
- `private: false` or an omitted private flag;
- complete repository, homepage, bugs, license, and author metadata;
- an explicit supported Node.js range;
- an intentional `files` inventory;
- public scoped access;
- automated provenance;
- clean npm and pnpm installation;
- installation without any PAT or GitHub repository permission.

### Secondary channel

GitHub Release tarballs may remain secondary immutable verification artifacts.

They are useful for:

- checksum comparison;
- release forensics;
- archive retention;
- independent package-content verification.

They must not be the required dependency URL for consumer repositories.

## DF-C008 distribution conclusion

Private GitHub Release assets are not a normal public package-manager
distribution channel.

Authenticated GitHub-specific download mechanisms can retrieve them, but a
consumer package manager cannot rely on an ordinary private Release URL
without credentials. Requiring a PAT from each user or CI system is rejected.

This is a distribution architecture limitation, not a Forge CLI v0.6.1 runtime
defect.

## Naming strategy

### Selected identity

TASK-0066 historically selected the following identity system:

- open-source product: Rulden;
- hosted product: Rulden Cloud;
- proposed GitHub organization and repository: `rulden/rulden`;
- proposed npm scope: `@rulden`;
- proposed package: `@rulden/cli`;
- proposed binary: `rulden`;
- proposed primary domain: `rulden.dev`;
- proposed fallback domain: `getrulden.com`.

Those original public namespaces proved unavailable. TASK-0069 supersedes
their current local targets with:

- proposed GitHub organization and repository: `ruldenhq/rulden`;
- proposed npm scope: `@ruldenhq`;
- proposed package: `@ruldenhq/cli`.

The product remains Rulden, the hosted product remains Rulden Cloud, and the
binary remains `rulden`.

The exact `.com` is registered. TASK-0066's direct point-in-time checks returned
no exact public record for its proposed npm package, scoped CLI package, PyPI
project, crates.io crate, GitHub account, GitHub repository, or GitHub
organization search. TASK-0069 records operator control of the replacement
GitHub organization and npm scope only; it does not claim repository transfer,
public visibility, package publication, domain or handle reservation, or
formal legal clearance.

### Current-name retirement

Do not launch publicly under `Forge`, `Project Forge`, `ForgePilot`,
`@local/forge-validator`, `@forge`, or the generic `forge` binary.

Historical v0.6.0 and v0.6.1 evidence remains immutable under the original
names.

### Revalidation

Immediately before TASK-0068 or any public mutation, re-run npm, GitHub,
package-ecosystem, CLI, RDAP, social, company-name, and official trademark
checks. A material collision returns the identity decision for review.
## Licensing strategy

Apache License 2.0 remains the provisional recommendation for the open-source
core because it is permissive and includes an explicit patent grant.

Current package dependency evidence shows one production dependency,
`yaml@2.9.0`, with ISC metadata and no detected production vulnerabilities.

This audit does not add a license. Before adoption:

- confirm ownership of all repository content;
- review copied, generated, and third-party material;
- add required notices and attribution;
- perform an independent license review;
- add root `LICENSE` and any necessary `NOTICE` files;
- add consistent package and repository license metadata.

## Versioning and compatibility

The first public package candidate is:

- package: `@ruldenhq/cli`;
- version: `0.7.0-beta.1`;
- dist-tag: `beta`;
- binary: `rulden`;
- Node.js contract: `>=24 <25`;
- consumer policy: exact project-local installation.

The beta must not be published as `latest`.

The public package must not export `forge` as a compatibility binary. Internal
repository wrappers may remain only until the implementation migration is
complete.

Node.js support may widen only after a separate compatibility task proves
additional versions and platforms. Historical v0.6.x releases remain
unchanged.
## Launch sequence

1. Complete TASK-0067 ownership, attribution, and license review.
2. Revalidate Rulden namespaces, domains, handles, and preliminary trademark
   surfaces.
3. Complete the Rulden binary, metadata, and workflow preparation in TASK-0068.
4. Correct local package and repository references to `@ruldenhq/cli` and
   `ruldenhq/rulden` in TASK-0069.
5. Transfer the repository and complete public-readiness in a separate task.
6. Configure trusted publishing and publish an explicitly approved exact beta
   in another separate task.
7. Verify clean npm and pnpm consumers on Linux, macOS, and Windows.
8. Migrate ForgePilot from the copied runtime to the exact public package.
9. Complete public README, security, contribution, support, migration, and
   governance documentation.
10. Perform a final public-visibility audit.
11. Change visibility only through a separately approved launch task.
## Non-goals of this audit

TASK-0064 does not:

- rename the project;
- publish a package;
- modify npm organizations or trusted publishers;
- add or change workflows;
- add a license;
- change repository visibility;
- modify v0.6.0 or v0.6.1;
- implement the hosted control plane;
- resume ForgePilot TASK-0014.

## Open-source license decision

The Rulden open-source core uses Apache-2.0. This preserves permissive commercial and hosted-product use while adding an explicit patent grant and termination terms. Rulden Cloud may remain a separately operated proprietary hosted product connected through published contracts.
