# Rulden CLI

Rulden is a strict, repository-native research beta and reference implementation
for controlled AI-assisted software delivery.

It uses persistent task contracts, lifecycle artifacts, deterministic
validation, review evidence, and fail-closed pull-request operations.

## Candidate contract

- package: `@ruldenhq/cli`
- version: `0.7.0-beta.1`
- executable: `rulden`
- repository: public at `ruldenhq/rulden`
- npm distribution: not published
- current execution path: source checkout
- Node.js: `>=24 <25`
- dependency: `yaml@2.9.0`
- license: Apache-2.0

The package candidate is implemented and verified in the public source
repository. It is not published to npm.

## Current source-checkout path

From the repository root:

    pnpm -C tools/forge-validator install --frozen-lockfile
    pnpm -C tools/forge-validator verify
    node tools/forge-validator/src/cli.mjs --version
    node tools/forge-validator/src/cli.mjs --help

Expected version:

    0.7.0-beta.1

## Future registry installation

The following commands are not currently available. They apply only after a
separately approved npm publication succeeds.

Global installation:

    npm install -g @ruldenhq/cli@0.7.0-beta.1
    rulden --version
    rulden --help

Project-local installation with npm:

    npm install --save-exact @ruldenhq/cli@0.7.0-beta.1
    npm exec -- rulden --version
    npm exec -- rulden --help

Project-local installation with pnpm:

    pnpm add --save-exact @ruldenhq/cli@0.7.0-beta.1
    pnpm exec rulden --version
    pnpm exec rulden --help

## Repository requirements

A Rulden repository uses the version-1 `.forge` compatibility namespace and normally contains:

- `.forge/project.yaml`
- `.forge/workflows/`
- `.forge/roles/`
- `.forge/prompts/`
- `.forge/tasks/`
- `.forge/artifacts/`
- `docs/TASKS.md`

The product and executable are Rulden. `.forge` remains the version-1 on-disk protocol namespace to avoid breaking existing repositories and historical evidence.

## Quick start

Create a bounded task:

    rulden task new -- --id TASK-0001 --title "Define the first change"

Generate the Planner prompt:

    rulden prompt planner TASK-0001

Inspect lifecycle state:

    rulden status
    rulden next

Run repository validation:

    rulden validate .

Run the packaged verification route:

    rulden verify

Run the workflow smoke test:

    rulden smoke

## Command overview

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
    rulden task check -- --id TASK-XXXX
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

The PR operator surface uses one shared argument contract across packaged routing, direct runtime parsing, generated help, documentation, and lifecycle command rendering. The `--` separator is optional, and value options accept `--flag value` or `--flag=value`.

`--branch` is optional for implementation creation and completion creation. When omitted for completion creation, Rulden derives `chore/complete-TASK-XXXX`. Merge commands require the exact PR number, task ID, and head branch.

For a `ready_for_pr` task on `main`, use `rulden pr status` to establish implementation delivery. Rulden fails closed when implementation evidence is unavailable, missing, ambiguous, still open, failing, or stale. Completion is recommended only for an identified merged implementation PR with synchronized local and remote `main`.

## Lifecycle artifact requirements

| Task status | Required artifact types |
| --- | --- |
| `proposed` | none |
| `blocked` | none based only on status |
| `approved` | `plan` |
| `in_progress` | `plan` |
| `ready_for_pr` | `plan`, `build_report`, `test_report`, `review_report` |
| `completed` | `plan`, `build_report`, `test_report`, `review_report` |

For delivery-ready states, the latest structurally valid test report must have outcome `PASS` and the latest structurally valid review report must have outcome `ACCEPT`.

`TASK-0001` and `TASK-0002` remain narrow legacy completed-task exemptions because they predate persistent live artifacts.

## Artifact selectors

Canonical external selectors:

- `plan`
- `build-report`
- `test-report`
- `review-report`

Legacy underscored selectors remain accepted as compatibility aliases. Internal metadata remains underscored.

## Safety properties

The validator is read-only.

Lifecycle mutation commands use strict state checks. PR operator routes validate repository, branch, task, check, and pull-request identity before mutation.

The package does not publish itself, create credentials, transfer repositories, or bypass human approval.

## Source-checkout development

From the Rulden repository:

    pnpm -C tools/forge-validator install --frozen-lockfile
    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator validate
    pnpm -C tools/forge-validator verify

Run the source entry point directly:

    node tools/forge-validator/src/cli.mjs --version
    node tools/forge-validator/src/cli.mjs --help

## CLI help and exit behavior

Every public command form accepts both `--help` and `-h`.

Explicit help exits with code `0`, writes help to stdout, leaves stderr empty,
does not depend on repository discovery, and does not execute the requested
operation. In particular, `rulden verify --help` does not run tests or
validation.

The beta exit contract is:

- `0` for successful commands, version output, and explicit help;
- `1` for usage, validation, operational, verification, and safety failures.

No public exit code `2` is introduced by TASK-0084.

Missing required lifecycle arguments are classified before value-format
validation. An empty `rulden artifact finalize` invocation therefore exits
with code `1` and reports the missing `--id` argument instead of displaying
help or reporting a malformed task ID.

Unknown PR subcommands name every public PR command rather than showing the
former partial `status, watch` list.

## Beta limitations

- Node.js support is currently `>=24 <25`.
- Public npm availability is not claimed until the publication task succeeds.
- The canonical repository is public. npm publication and future release operations remain separately controlled.
- `.forge` remains the version-1 compatibility namespace.
- Cross-platform public-registry consumer validation is a later release gate.

## License

Apache-2.0. The package tarball includes `LICENSE`.

## Additional documentation

- Repository contribution guide: `../../CONTRIBUTING.md`
- Security policy: `../../SECURITY.md`
- Support: `../../SUPPORT.md`
