# Rulden Distribution Contract

## Status

Rulden is currently a public-source research beta and reference
implementation.

Current verified state:

- canonical repository: public at `ruldenhq/rulden`;
- package candidate: `@ruldenhq/cli@0.7.0-beta.1`;
- npm distribution: not published;
- current executable path: source checkout;
- dedicated GitHub release environment: `npm-release`;
- trusted-publisher configuration: unverified;
- npm provenance: unverified.

The original TASK-0069 distribution decision is preserved by this document,
but its repository-transfer deferral has been superseded by TASK-0085.

No npm publication, new Git tag, GitHub Release, trusted-publisher mutation,
or provenance claim is authorized by this document.

Registry installation instructions below apply only after a separately
approved publication succeeds and the exact package is independently verified.

## Public package identity

The approved package contract is:

- product: Rulden;
- package: `@ruldenhq/cli`;
- candidate version: `0.7.0-beta.1`;
- public binary: `rulden`;
- license: Apache-2.0;
- package access: public;
- release channel: npm `beta` dist-tag;
- Node.js engine: `>=24 <25`;
- production dependency: `yaml@2.9.0`;
- supported installation model: project-local.

The package does not expose:

- a `forge` compatibility binary;
- a supported JavaScript library API;
- `main` or `exports` fields;
- a global-installation requirement;
- bundled dependencies.

## Source-checkout development

Repository development continues to use the existing internal source layout:

    pnpm -C tools/forge-validator install --frozen-lockfile
    pnpm -C tools/forge-validator verify
    node tools/forge-validator/src/cli.mjs --version
    node tools/forge-validator/src/cli.mjs status
    node tools/forge-validator/src/cli.mjs next

The internal directory name `tools/forge-validator` and `.forge` contract paths
remain unchanged in TASK-0068. Their renaming is outside this task.

## Project-local beta installation

After a separately approved controlled publication, install the exact beta.

With npm:

    npm install --save-exact @ruldenhq/cli@0.7.0-beta.1
    npm exec -- rulden --version
    npm exec -- rulden --help
    npm exec -- rulden validate "$(pwd)"
    npm exec -- rulden status

With pnpm:

    pnpm add --save-exact @ruldenhq/cli@0.7.0-beta.1
    pnpm exec rulden --version
    pnpm exec rulden --help
    pnpm exec rulden validate "$(pwd)"
    pnpm exec rulden status

Global installation and system `PATH` mutation are not required.

## Candidate tarballs

TASK-0068 verifies npm and pnpm package creation independently.

Use separate destinations because both tools produce the same filename:

    rm -rf /tmp/rulden-dist
    mkdir -p /tmp/rulden-dist/npm /tmp/rulden-dist/pnpm

    (
      cd tools/forge-validator
      npm pack --pack-destination /tmp/rulden-dist/npm
      pnpm pack --pack-destination /tmp/rulden-dist/pnpm
    )

Expected filename:

    ruldenhq-cli-0.7.0-beta.1.tgz

A locally generated candidate is verification evidence. It is not a published
release and must not be presented as one.

## Packed inventory

The production tarball must contain:

- `package.json`;
- `README.md`;
- `LICENSE`;
- required runtime modules under `src/`.

It must exclude:

- tests and fixtures;
- repository task contracts and lifecycle artifacts;
- repository documentation outside the package;
- GitHub workflows;
- lockfiles;
- credentials and authentication files;
- caches and temporary files;
- unrelated source material.

The package inventory must not include a `forge` executable.

## Installed-consumer verification

Clean npm and pnpm consumers must prove that the packed candidate:

- installs as `@ruldenhq/cli@0.7.0-beta.1`;
- exposes `node_modules/.bin/rulden`;
- runs without `NODE_PATH`;
- uses no package linking;
- does not import runtime modules from the source checkout;
- requires no private GitHub access;
- requires no undeclared runtime dependencies;
- returns the exact version from `rulden --version`;
- provides help, validation, status, next, prompt, workflow, PR, and release
  routes applicable to the beta contract.

A separate future consumer-validation task owns independent Linux, macOS, and
Windows proof after publication.

## Trusted publishing

The repository contains a minimal npm trusted-publishing workflow at:

    .github/workflows/npm-publish.yml

The workflow:

- runs only through `workflow_dispatch`;
- requires repository `ruldenhq/rulden`;
- requires a public repository;
- requires `refs/heads/main`;
- uses least-privilege job permissions;
- grants `id-token: write` only to the publishing job;
- verifies the repository before publication;
- validates the exact package name, version, and binary;
- inspects the candidate tarball inventory;
- publishes with npm provenance;
- publishes under the `beta` dist-tag;
- does not use a long-lived npm publication token.

The workflow remains inert until the human-controlled external prerequisites
are completed.

## External prerequisites

Before the first publication, an authorized operator must:

1. Revalidate the Rulden npm scope, package name, GitHub identity, domain,
   company-name, social-handle, and trademark risks.
2. Confirm the `@ruldenhq` npm organization and owner policy.
3. Register the exact GitHub Actions trusted publisher for:
   - repository `ruldenhq/rulden`;
   - workflow `.github/workflows/npm-publish.yml`;
   - package `@ruldenhq/cli`.
4. Confirm that the repository is public.
5. Confirm that the publishing commit is merged into `main`.
6. Confirm that package version `0.7.0-beta.1` is not already present.
7. Obtain explicit approval for the external npm mutation.

These operations are outside TASK-0068.

## Publication command

The controlled workflow publishes the inspected tarball with:

    npm publish "./ruldenhq-cli-0.7.0-beta.1.tgz" \
      --provenance \
      --access public \
      --tag beta

Do not publish the beta under `latest`.

Do not run `npm publish` manually from an operator workstation as a substitute
for the reviewed trusted-publishing workflow.

## Upgrade

Upgrade to an explicitly selected exact version:

    npm install --save-exact @ruldenhq/cli@NEW_VERSION
    npm exec -- rulden --version

or:

    pnpm add --save-exact @ruldenhq/cli@NEW_VERSION
    pnpm exec rulden --version

Do not silently replace a beta with an unreviewed `latest` version.

## Downgrade and rollback

A package already published to npm is immutable.

If publication succeeds but the beta is defective:

1. Do not overwrite or reuse the published version.
2. Stop promotion and consumer adoption.
3. Document the failure.
4. Prepare a corrected new prerelease version.
5. Re-run verification and independent consumer tests.
6. Publish the corrected version only through a separately approved workflow.

Consumers can downgrade to another exact version:

    npm install --save-exact @ruldenhq/cli@OLDER_VERSION

or:

    pnpm add --save-exact @ruldenhq/cli@OLDER_VERSION

## Uninstall

With npm:

    npm uninstall @ruldenhq/cli

With pnpm:

    pnpm remove @ruldenhq/cli

No global executable is managed by this contract.

## Troubleshooting

### `rulden: command not found`

Use the project-local package runner:

    npm exec -- rulden --version

or:

    pnpm exec rulden --version

Confirm that `@ruldenhq/cli` is present in the current project's dependencies.

### Unsupported Node.js version

The beta contract requires Node.js `>=24 <25`:

    node --version

The supported range may widen only in a separate compatibility task backed by
independent evidence.

### Registry package is unavailable

TASK-0069 does not publish the package. Until a separate trusted-publishing
task completes a controlled first publication, public npm installation is
expected to fail.

Do not work around this by adding a long-lived npm token or publishing manually.

### Installed version is unexpected

Run:

    npm exec -- rulden --version

or:

    pnpm exec rulden --version

Then reinstall the intended exact version with `--save-exact`.

### Trusted publication fails

Treat failure as non-publication until npm confirms the exact version and
provenance.

Do not repeatedly rerun the workflow without diagnosing:

- repository, branch, or visibility mismatch;
- missing trusted-publisher registration;
- incompatible npm version;
- package-name or version mismatch;
- failed verification;
- unexpected tarball inventory;
- an already published version.

## Historical releases

The following evidence remains immutable:

- `docs/releases/v0.6.0.md`;
- `docs/releases/v0.6.1.md`;
- existing v0.6.x tags, releases, assets, and checksums;
- completed historical task contracts and artifacts.

Historical tarballs and the former `forge` identity are not the public
installation contract for Rulden.

## Release boundary

None of the following alone constitutes the Rulden public beta:

- package metadata in the repository;
- a local tarball;
- a successful local test run;
- a tracked publishing workflow;
- documentation claiming readiness.

The beta exists only after an explicitly approved trusted publication is
confirmed from npm and independently installed and verified.
