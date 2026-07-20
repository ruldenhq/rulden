# Forge Distribution Contract

## Status

TASK-0059 defines the supported Forge Validator distribution model.

The package candidate version is `0.6.1`. Version `0.6.0` is the latest published and independently verified release. TASK-0063 must publish and independently verify the v0.6.1 GitHub Release assets before v0.6.1 is considered released. It is implemented and verified but is not released. TASK-0060 must independently verify the release commit, create the tag and GitHub Release, and attach the approved tarball.

TASK-0059 does not create a tag, GitHub Release, release asset, registry publication, or deployment.

## Supported operating modes

### Source-checkout development mode

Use a Project Forge checkout for development and complete repository operations:

    pnpm -C tools/forge-validator install --frozen-lockfile
    pnpm -C tools/forge-validator verify
    node tools/forge-validator/src/cli.mjs --version
    node tools/forge-validator/src/cli.mjs status
    node tools/forge-validator/src/cli.mjs next

### Release-consumer mode

The supported consumer artifact is a versioned npm-compatible tarball produced from `tools/forge-validator` and later attached to a verified GitHub Release.

Consumers install the tarball as a project-local dependency and invoke `forge` through npm or pnpm.

The contract does not require:

- public or private npm registry publication;
- a globally installed `forge`;
- system `PATH` mutation;
- package linking;
- access to the Project Forge checkout;
- access to source-checkout `node_modules`.

## Runtime requirement

Forge Validator 0.6.1 requires `Node.js >= 24`.

    node --version

## Produce candidate tarballs

Use separate temporary directories because npm and pnpm produce the same filename:

    rm -rf /tmp/forge-dist
    mkdir -p /tmp/forge-dist/npm /tmp/forge-dist/pnpm

    (
      cd tools/forge-validator
      npm pack --pack-destination /tmp/forge-dist/npm
      pnpm pack --pack-destination /tmp/forge-dist/pnpm
    )

Expected filename:

`local-forge-validator-0.6.1.tgz`

## Packed inventory

The tarball contains package metadata, `README.md`, the `forge` bin entrypoint, and runtime modules under `src`.

It excludes tests, lifecycle evidence, task contracts, Git metadata, repository-level documentation, lockfiles, `node_modules`, temporary files, and unrelated content.

## Install with npm

    npm install --save-exact ./local-forge-validator-0.6.1.tgz
    npm exec -- forge --version
    npm exec -- forge --help
    npm exec -- forge validate "$(pwd)"
    npm exec -- forge smoke

## Install with pnpm

    pnpm add --save-exact ./local-forge-validator-0.6.1.tgz
    pnpm exec forge --version
    pnpm exec forge --help
    pnpm exec forge validate "$(pwd)"
    pnpm exec forge smoke

The supported invocation is project-local. Global installation is not guaranteed.

## Installed-package verification

TASK-0059 verifies a clean offline consumer installation that:

- invokes its own `node_modules/.bin/forge`;
- has no `NODE_PATH`;
- does not use package links;
- does not resolve runtime modules from the source checkout;
- runs installed help and version output;
- validates a consumer Forge repository;
- runs a bounded workflow smoke scenario.

Repository-specific PR, release, prompt, and development operations remain source-checkout workflows unless a later task expands the consumer contract.

## Canonical artifact selectors

Canonical external selectors:

- `plan`;
- `build-report`;
- `test-report`;
- `review-report`.

Example:

    pnpm -C tools/forge-validator run artifact:new --       --id TASK-XXXX       --type build-report

Legacy compatibility aliases remain accepted:

- `build_report`;
- `test_report`;
- `review_report`.

New commands and documentation use hyphenated selectors. Internal artifact metadata remains underscored to preserve the existing schema and historical evidence.

## Upgrade

Install the newer verified tarball and confirm its version:

    npm install --save-exact ./local-forge-validator-NEW_VERSION.tgz
    npm exec -- forge --version

or:

    pnpm add --save-exact ./local-forge-validator-NEW_VERSION.tgz
    pnpm exec forge --version

## Downgrade

Install the selected older verified tarball and confirm its version:

    npm install --save-exact ./local-forge-validator-OLD_VERSION.tgz
    npm exec -- forge --version

or:

    pnpm add --save-exact ./local-forge-validator-OLD_VERSION.tgz
    pnpm exec forge --version

## Uninstall

With npm:

    npm uninstall @local/forge-validator

With pnpm:

    pnpm remove @local/forge-validator

No global executable is managed by this contract.

## Troubleshooting

### `forge: command not found`

Use the project-local binary:

    npm exec -- forge --version

or:

    pnpm exec forge --version

### Unsupported Node.js version

Confirm Node.js 24 or newer:

    node --version

### Public registry lookup fails

Forge Validator is not published to the public npm registry. Install a verified GitHub Release tarball by local path.

### Installed version is unexpected

Run `forge --version`, then reinstall the intended tarball using `--save-exact`.

## Obtain the release asset

Consumers obtain these assets from the published GitHub Release v0.6.0:

- `local-forge-validator-0.6.0.tgz`;
- `local-forge-validator-0.6.0.tgz.sha256`.

Verify the downloaded tarball before installation:

    sha256sum --check local-forge-validator-0.6.0.tgz.sha256

TASK-0060 independently downloaded and verified both published assets. A locally generated candidate tarball is not interchangeable with the published release asset.

## Release notes

The published v0.6.0 scope is documented in `docs/releases/v0.6.0.md`. The prepared v0.6.1 patch scope is documented in `docs/releases/v0.6.1.md`.

Tracked release notes do not replace verification of the exact tag, GitHub Release, assets, checksum, downloaded installation, and installed CLI behavior.

## Release boundary

A package version, tracked release notes, and a locally generated tarball do not constitute a release.

Version 0.6.0 is released. TASK-0060 independently downloaded and validated the GitHub Release asset before recording task completion.
