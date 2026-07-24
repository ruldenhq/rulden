# Rulden

Rulden is a local-first workflow toolkit for safe AI-assisted software delivery.

It helps humans and AI coding tools build software through small, reviewable, evidence-backed steps instead of chaotic prompt-to-code edits.

Rulden is not another autonomous coding agent. It is the repository-native workflow layer around AI-assisted development.

## Why Rulden Exists

AI coding tools are powerful, but raw AI-assisted development often turns into a mess:

- huge diffs with unclear intent;
- skipped planning;
- forgotten acceptance criteria;
- tests treated as optional;
- protected files changed by accident;
- review evidence scattered across chat history;
- task status living in someone's head instead of the repository.

Rulden solves this by making the delivery process explicit.

The model is simple:

1. Define a task.
2. Approve a plan.
3. Build inside a scoped contract.
4. Test with evidence.
5. Review with evidence.
6. Merge through a PR.
7. Complete the task only after the implementation is merged.

AI can still help write code. Rulden makes the process safe, visible, and verifiable.

## What Rulden Does

Rulden provides a repository-based workflow for AI-assisted software development.

It currently includes:

- task contracts in `.forge/tasks/`;
- persistent lifecycle artifacts in `.forge/artifacts/`;
- role contracts for planner, builder, tester, and reviewer;
- allowed files and protected files per task;
- task board tracking in `docs/TASKS.md`;
- lifecycle commands for task creation, stage transitions, artifact scaffolding, completion, status, smoke testing, and validation;
- a packaged `rulden` CLI entrypoint;
- a contract validator;
- a GitHub Actions verification workflow.

Rulden is designed to work alongside tools like ChatGPT, Cursor, Codex, Aider, OpenHands, or any other coding assistant.

Those tools can produce changes. Rulden controls the delivery workflow around those changes.

## The Core Idea

Chaotic AI coding usually looks like this:

- ask the model for changes;
- paste code;
- fix whatever breaks;
- forget why something changed;
- ship with weak review evidence.

Rulden pushes the process toward this:

- define the task;
- constrain the scope;
- write the plan;
- build only what was approved;
- test and record evidence;
- review the result;
- merge through GitHub;
- complete the task with a clean repository state.

This creates a useful audit trail for both humans and AI agents.

## Quickstart

Clone the repository:

    git clone https://github.com/puffynNeroun/ai-project-template.git
    cd ai-project-template

Install dependencies from the Rulden CLI package:

    pnpm -C tools/forge-validator install

Check the current lifecycle state:

    pnpm -C tools/forge-validator run status

Run the workflow smoke test:

    pnpm -C tools/forge-validator run workflow:smoke

Run full verification:

    pnpm -C tools/forge-validator verify

Expected baseline:

    tests 214
    pass 214
    fail 0
    Rulden contract validation passed

## Demo

Want to see the workflow end-to-end?

Read:

    docs/DEMO.md

The demo walks through a small documentation task from task definition through planning, build evidence, test evidence, review evidence, PR readiness, and completion.

## Rulden CLI

Rulden exposes the public CLI binary `rulden`.

The current repository can be operated directly from its source checkout:

    pnpm -C tools/forge-validator run status
    pnpm -C tools/forge-validator run workflow:smoke
    pnpm -C tools/forge-validator verify

The public CLI command surface includes:

    rulden --version
    rulden help
    rulden status
    rulden next
    rulden validate [REPOSITORY]
    rulden smoke
    rulden verify
    rulden task new -- --id TASK-XXXX --title "Task title"
    rulden task stage -- --id TASK-XXXX --stage planner
    rulden task complete -- --id TASK-XXXX
    rulden artifact new -- --id TASK-XXXX --type plan
    rulden artifact finalize -- --id TASK-XXXX --type plan --attempt 1
    rulden pr status

### Project-local beta installation

TASK-0069 corrects the unpublished beta candidate to `@ruldenhq/cli@0.7.0-beta.1`. It does not publish the package or transfer or expose the repository.

After the separately approved controlled publication, install the exact beta as a project-local dependency.

With npm:

    npm install --save-exact @ruldenhq/cli@0.7.0-beta.1
    npm exec -- rulden --version
    npm exec -- rulden --help

With pnpm:

    pnpm add --save-exact @ruldenhq/cli@0.7.0-beta.1
    pnpm exec rulden --version
    pnpm exec rulden --help

The supported public installation model is project-local. Global installation is not required. The beta requires Node.js `>=24 <25` and is intended for the `beta` dist-tag, not `latest`. These installation commands become usable only after a separate trusted-publishing task verifies the first npm publication.

### Safe artifact finalization

`rulden artifact new` creates the artifact path and canonical YAML front matter.

From a source checkout, prepare a Markdown body file and finalize the artifact with:

    node tools/forge-validator/src/cli.mjs artifact finalize -- --id TASK-XXXX --type plan --attempt 1 --body-file docs/plan-body.md

Supported type names are `plan`, `build-report`, `test-report`, and `review-report`.

The body file contains Markdown body content only. It must not contain another YAML front matter document. Relative paths resolve from the repository root; absolute paths are also accepted.

The finalizer preserves the existing front matter bytes, replaces only the Markdown body, rejects empty content and scaffold residue, and runs canonical repository validation. If replacement or validation fails, it attempts to restore the exact original artifact.

Omit `--body-file` to validate an already edited artifact without changing it:

    node tools/forge-validator/src/cli.mjs artifact finalize -- --id TASK-XXXX --type plan --attempt 1

Finalization is a bounded validation operation. It does not add persistent metadata or a new lifecycle status.

Historical v0.6.0 and v0.6.1 release evidence remains unchanged under the former Forge identity. Those releases do not define the public Rulden package installation contract. See `docs/DISTRIBUTION.md`, `docs/releases/v0.6.0.md`, and `docs/releases/v0.6.1.md`.

## Lifecycle

Rulden uses a staged lifecycle.

### 1. Define a task

A task starts as a contract in `.forge/tasks/TASK-XXXX.yaml`.

The contract defines:

- goal;
- scope;
- out-of-scope items;
- allowed files;
- protected files;
- acceptance criteria;
- required checks.

Example:

    pnpm -C tools/forge-validator run task:new -- --id TASK-0021 --title "Rewrite README for portfolio/open-source quality"

### 2. Plan

The planner creates a plan artifact:

    .forge/artifacts/TASK-XXXX/plan-001.md

Then the task moves from `proposed` to `approved`.

### 3. Build

The builder implements the approved scope and records a build report:

    .forge/artifacts/TASK-XXXX/build-report-001.md

The build report explains what changed and why.

### 4. Test

The tester verifies the implementation and records a test report:

    .forge/artifacts/TASK-XXXX/test-report-001.md

The test report must show what checks were run and whether they passed.

### 5. Review

The reviewer inspects the implementation and records a review report:

    .forge/artifacts/TASK-XXXX/review-report-001.md

A task becomes `ready_for_pr` only after the review gate is accepted.

### 6. Pull request and merge

The implementation is pushed as a PR.

CI runs Rulden verification before merge.

### 7. Completion

After the implementation PR is merged, the task is completed in a separate completion step.

This marks the task as `completed`, clears the active task board, and leaves the repository ready for the next task.

## Artifacts Are Evidence

Rulden artifacts are not decorative markdown.

They are persistent evidence that the work went through the required delivery gates.

Current artifact types:

- `plan-001.md` — what will be done and what will not be done;
- `build-report-001.md` — what was implemented;
- `test-report-001.md` — what was verified;
- `review-report-001.md` — what was accepted or rejected.

The validator checks artifact structure, metadata, outcomes, input chains, retry chains, and required artifact presence based on task status.

This matters because chat history is fragile. Repository evidence is durable.

## Safety Model

Rulden is built around boring but valuable safety controls.

### Allowed files

Each task declares files it is allowed to modify.

This keeps implementation scope narrow.

### Protected files

Each task also declares protected files.

These commonly include workflow contracts, role contracts, CI files, release notes, and completed task evidence.

### Required checks

Task contracts declare required verification keys.

The validator rejects unknown check keys and invalid task contracts.

### Artifacts and outcomes

Artifacts include structured frontmatter with:

- task id;
- artifact type;
- attempt number;
- producing role;
- outcome;
- input artifacts.

This lets Rulden validate the chain of evidence.

### Git and PR gates

Rulden is designed around clean working trees, small branches, PR checks, merge discipline, and completion commits.

The goal is not speed at any cost. The goal is controlled delivery.

## Example Workflow

A typical feature workflow looks like this:

    pnpm -C tools/forge-validator run task:new -- --id TASK-XXXX --title "Feature title"

    pnpm -C tools/forge-validator run artifact:new -- --id TASK-XXXX --type plan
    pnpm -C tools/forge-validator run task:stage -- --id TASK-XXXX --stage planner

    pnpm -C tools/forge-validator run task:stage -- --id TASK-XXXX --stage builder
    pnpm -C tools/forge-validator run artifact:new -- --id TASK-XXXX --type build-report

    pnpm -C tools/forge-validator run task:stage -- --id TASK-XXXX --stage tester
    pnpm -C tools/forge-validator run artifact:new -- --id TASK-XXXX --type test-report

    pnpm -C tools/forge-validator run task:stage -- --id TASK-XXXX --stage reviewer
    pnpm -C tools/forge-validator run artifact:new -- --id TASK-XXXX --type review-report

    pnpm -C tools/forge-validator verify

After the implementation PR is merged:

    pnpm -C tools/forge-validator run task:complete -- --id TASK-XXXX

## Bootstrap a Real Project

Rulden can be used as a template for real product repositories.

See:

    docs/BOOTSTRAP_PROJECT.md

That guide explains how to create a new project from this template, adapt the project identity, run baseline checks, and start the first real product task.

Pixardia is an example direction for applying Rulden to a real product workflow.

## Current Status

Rulden currently has:

- file-based task contracts;
- lifecycle artifacts;
- status command;
- task scaffold command;
- stage transition command;
- artifact scaffold command;
- completion command;
- workflow smoke command;
- validator and tests;
- GitHub Actions verification;
- project bootstrap documentation;
- packaged CLI entrypoint.

Current verification baseline:

    tests 214
    pass 214
    fail 0
    Rulden contract validation passed

## Roadmap

Near-term:

- improve README and open-source presentation;
- add a demo scenario or demo script;
- bootstrap a real Pixardia repository from the template.

Later:

- add an agent runner layer;
- add dry-run execution;
- add approval flows;
- add audit logs;
- add a TUI or web dashboard;
- consider Telegram or web approvals after the execution model is safe.

The later items are not implemented yet.

## What Rulden Is Not

Rulden is not:

- a replacement for ChatGPT, Cursor, Codex, Aider, or OpenHands;
- a fully autonomous coding agent;
- a magic website generator;
- a generally available stable npm package;
- a SaaS product;
- a substitute for engineering judgment.

Rulden is the workflow layer that keeps AI-assisted development structured.

## Development Commands

Show current lifecycle state:

    pnpm -C tools/forge-validator run status

Run workflow smoke test:

    pnpm -C tools/forge-validator run workflow:smoke

Run full verification:

    pnpm -C tools/forge-validator verify

Run the local CLI entrypoint directly:

    node tools/forge-validator/src/cli.mjs help
    node tools/forge-validator/src/cli.mjs status
    node tools/forge-validator/src/cli.mjs smoke
    node tools/forge-validator/src/cli.mjs verify

## Project Rule

Keep the scope tight.

Small tasks, explicit plans, persistent evidence, and verification before merge.

That is the point of Rulden.


## Visual Demo

- [Visual GitHub Pages demo](docs/GITHUB_PAGES_DEMO.md)

## License and contributions

Rulden is licensed under the Apache License 2.0. See [`LICENSE`](LICENSE) and
[`docs/OWNERSHIP_AND_LICENSING.md`](docs/OWNERSHIP_AND_LICENSING.md).

Unsolicited external code contributions are temporarily closed during initial
beta preparation. See [`CONTRIBUTING.md`](CONTRIBUTING.md).
