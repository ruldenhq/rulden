# Public Product Strategy

Status: audit recommendation, not public-launch authorization
Audit date: 2026-07-21
Task: TASK-0064
Evidence baseline: `5935461f3f514c1d085e111bbee770c9f947066b`

## Executive decision

Project Forge has a credible, verified local core, but its current public
identity and distribution surface are not launch-ready.

The recommended product model is:

1. a self-contained open-source core distributed through a public npm package;
2. an optional hosted control plane that consumes stable public contracts;
3. a distinctive replacement brand, package name, scope, repository name, and
   CLI binary selected before public beta.

The words `Forge`, `Project Forge`, and `ForgePilot` remain internal working
names. They must not be treated as approved public identities.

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

### Current evidence

The current naming surface has strong collision risk:

- the unscoped npm package `forge` already exists and exports a `forge` binary;
- Atlassian actively owns the `@forge` npm namespace and `@forge/cli`, whose
  binary is also `forge`;
- other development and AI orchestration packages export `forge`;
- `project-forge` already exists on npm;
- GitHub contains many active repositories named `forge` and `project-forge`;
- GitHub contains several AI-development products named `ForgePilot`;
- the current internal package `@local/forge-validator` is unpublished but is
  not a suitable public identity.

### Decision

Do not launch publicly under `Forge`, `Project Forge`, `ForgePilot`,
`@local/forge-validator`, or the generic `forge` binary.

A dedicated naming task must select and verify:

- product name;
- repository name;
- npm scope;
- package name;
- CLI binary;
- hosted-product name;
- domains;
- social handles;
- preliminary trademark risk;
- pronunciation, spelling, and searchability.

TASK-0064 does not select the replacement name because domain, social, and
trademark surfaces were not fully verified.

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

The public package should begin with an exact beta version after naming and
package metadata are finalized.

The beta contract should define:

- semantic-versioning expectations;
- Node.js support policy;
- package and CLI naming stability;
- task and artifact schema compatibility;
- upgrade and migration behavior;
- deprecation policy;
- provenance and checksum verification.

The current `node >=24` constraint is a known adoption risk. It is not changed
by this audit and must be evaluated deliberately before public beta.

## Launch sequence

1. Select and verify the replacement identity.
2. Complete independent secret and history scanning.
3. Complete license and ownership review.
4. Prepare public package metadata and unique CLI binary.
5. Add trusted npm publication with OIDC and provenance.
6. Publish an exact beta package.
7. verify clean npm and pnpm consumers on Linux, macOS, and Windows;
8. migrate ForgePilot from the copied runtime to the exact public package;
9. complete public README, security, contribution, support, and migration docs;
10. perform a final public-visibility audit;
11. change visibility only through a separately approved launch task.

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
