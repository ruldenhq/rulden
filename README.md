# Rulden

Rulden is a repository-native workflow and CLI for controlled AI-assisted software delivery.

It turns a development request into a persistent chain of task scope, planning, implementation evidence, testing, review, pull-request delivery, and recorded completion.

## Beta candidate status

The repository currently contains the local beta candidate:

- package: `@ruldenhq/cli`
- version: `0.7.0-beta.1`
- executable: `rulden`
- Node.js: `>=24 <25`
- license: Apache-2.0

The repository has completed the preparation stages for public release.

Remaining release actions such as npm publication and trusted publishing activation are controlled external release operations and are intentionally separate from repository implementation changes.

## Install

After the separately approved npm publication task succeeds, install the exact beta globally:

    npm install -g @ruldenhq/cli@0.7.0-beta.1

Confirm the installed executable:

    rulden --version
    rulden --help

The expected version output is:

    0.7.0-beta.1

### Exact project-local installation

A repository may instead install the same exact beta locally:

    npm install --save-exact @ruldenhq/cli@0.7.0-beta.1
    npm exec -- rulden --version
    npm exec -- rulden --help

With pnpm:

    pnpm add --save-exact @ruldenhq/cli@0.7.0-beta.1
    pnpm exec rulden --version
    pnpm exec rulden --help

These registry commands become usable only after the separate publication task succeeds.

## Source-checkout development

Install the repository dependencies:

    pnpm -C tools/forge-validator install --frozen-lockfile

Run full verification:

    pnpm -C tools/forge-validator verify

Run the local CLI directly:

    node tools/forge-validator/src/cli.mjs --version
    node tools/forge-validator/src/cli.mjs --help

## First repository workflow

Rulden stores its version-1 repository contracts under `.forge`.

Create a task:

    rulden task new -- --id TASK-0001 --title "Define the first bounded change"

Generate the Planner prompt:

    rulden prompt planner TASK-0001

Inspect the current lifecycle:

    rulden status
    rulden next

The normal lifecycle is:

1. proposed task contract
2. approved plan
3. bounded implementation
4. test evidence
5. review evidence
6. implementation pull request
7. completion pull request
8. completed task record

## Core commands

    rulden --help
    rulden --version
    rulden validate [REPOSITORY]
    rulden verify
    rulden smoke
    rulden status
    rulden next
    rulden task new -- --id TASK-XXXX --title "Title"
    rulden task stage -- --id TASK-XXXX --stage planner
    rulden task stage -- --id TASK-XXXX --stage builder
    rulden task stage -- --id TASK-XXXX --stage tester
    rulden task stage -- --id TASK-XXXX --stage reviewer
    rulden task complete -- --id TASK-XXXX
    rulden artifact new -- --id TASK-XXXX --type plan
    rulden artifact finalize -- --id TASK-XXXX --type plan --attempt 1 --body-file PATH
    rulden prompt ROLE [TASK_ID] [PR_NUMBER]
    rulden pr status
    rulden pr watch -- --pr PR_NUMBER
    rulden pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation" --branch task/TASK-XXXX-branch-name
    rulden pr merge-implementation -- --pr PR_NUMBER --id TASK-XXXX --branch task/TASK-XXXX-branch-name
    rulden pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX
    rulden pr merge-completion -- --pr PR_NUMBER --id TASK-XXXX --branch chore/complete-TASK-XXXX

Use `rulden --help` for the authoritative command surface.

For PR operator commands, the `--` separator is optional. Value options accept both `--flag value` and `--flag=value`. An implementation branch can be supplied explicitly. The completion branch is optional and defaults to `chore/complete-TASK-XXXX`.

For a `ready_for_pr` task, `rulden next` never treats being on `main` as proof that implementation delivery occurred. On `main`, it directs the operator to `rulden pr status`. Completion is recommended only after the implementation PR is positively identified as merged and local `main` is synchronized with `origin/main`. A dirty working tree blocks remote mutation guidance.

### CLI help and exit behavior

Every public command form accepts both `--help` and `-h`.

Explicit help:

- exits with code `0`;
- writes help to stdout;
- leaves stderr empty;
- does not require the current directory to be a Rulden repository;
- does not run validation, verification, smoke, network, or mutation work.

The beta exit contract intentionally remains coarse:

- `0` for successful commands, version output, and explicit help;
- `1` for usage, validation, operational, verification, and safety failures.

TASK-0084 does not introduce exit code `2` or a more granular public taxonomy.

Missing required lifecycle arguments are reported as missing arguments before
format validation. For example, an omitted task ID reports
`Missing required --id argument.`. Calling `rulden artifact finalize` without
its required arguments exits with code `1`.

An unknown `rulden pr` subcommand reports the complete public PR surface:
`status`, `watch`, `create-implementation`, `merge-implementation`,
`create-completion`, and `merge-completion`.

## The `.forge` compatibility namespace

The product and executable are named Rulden.

The `.forge` directory remains the established version-1 repository protocol namespace. Keeping it avoids breaking existing repositories, task contracts, artifact paths, workflow references, and historical evidence.

`.forge` is a compatibility namespace, not the current public product name. Renaming or migrating it requires a separate compatibility design and migration task.

## Repository contracts

The repository stores:

- project configuration in `.forge/project.yaml`;
- workflow definitions in `.forge/workflows/`;
- role contracts in `.forge/roles/`;
- prompt templates in `.forge/prompts/`;
- task contracts in `.forge/tasks/`;
- lifecycle evidence in `.forge/artifacts/`;
- the human task board in `docs/TASKS.md`.

The validator checks contract structure, artifact presence, delivery outcomes, referenced evidence chains, and supported retry chains.

## Safety model

Rulden is designed around explicit scope and fail-closed operations.

It does not treat an AI conversation as delivery evidence. Repository files, checks, review artifacts, Git history, and pull requests form the durable record.

Operator commands validate state before remote mutation. The local candidate does not autonomously publish packages, transfer repositories, create credentials, or bypass human approval.

## Current limitations

The beta candidate:

- requires Node.js `>=24 <25`;
- is not yet claimed as published to npm;
- is not yet claimed as transferred to a public `ruldenhq/rulden` repository;
- does not rename the `.forge` compatibility namespace;
- is not a hosted SaaS product;
- is not a fully autonomous coding agent;
- does not replace engineering review or repository governance.

## Documentation

- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Beta candidate notes](docs/releases/v0.7.0-beta.1.md)
- [Contributing](CONTRIBUTING.md)
- [Distribution contract](docs/DISTRIBUTION.md)
- [Public identity and package contract](docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md)
- [Visual walkthrough](docs/pages-demo/index.html)
- [Support](SUPPORT.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Public release checklist](docs/PUBLIC_RELEASE_CHECKLIST.md)

Historical v0.6.0 and v0.6.1 release evidence remains unchanged under the former Forge identity. Historical names describe past releases and do not define the current Rulden package contract.

## Repository identity

The intended public repository identity is:

    https://github.com/ruldenhq/rulden

TASK-0070 does not claim that the transfer or public exposure has already occurred.

## License

Rulden is licensed under Apache-2.0. See [LICENSE](LICENSE).
