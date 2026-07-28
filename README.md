# Rulden

Rulden is a strict, repository-native research beta for controlled AI-assisted software delivery.

It explores how task scope, implementation evidence, testing, review, Git history, and pull-request delivery can remain durable and independently verifiable instead of existing only inside an AI conversation.

## Project status

| Property | Current state |
| --- | --- |
| Repository | Public at `ruldenhq/rulden` |
| Product stage | Research beta and reference implementation |
| Package candidate | `@ruldenhq/cli@0.7.0-beta.1` |
| npm distribution | Not published |
| Current execution path | Source checkout |
| Runtime | Node.js `>=24 <25` |
| License | Apache-2.0 |
| External adoption | Not claimed |
| Hosted service | Not provided |

The current beta is technically implemented and extensively self-dogfooded, but it is not presented as a validated mass-market or commercial product.

Its workflow intentionally prioritizes traceability, explicit evidence, and fail-closed delivery over minimal user friction.

## Why Rulden exists

AI-assisted development can create a gap between what an agent says happened and what the repository can actually prove.

A conversation may claim that:

- the requested scope was respected;
- implementation is complete;
- tests passed;
- review accepted the change;
- a pull request was merged;
- the task is finished.

Rulden does not treat those statements as delivery evidence.

Instead, it uses repository contracts, lifecycle artifacts, validation, Git state, checks, and pull-request identity as the durable record.

## What the implementation demonstrates

Rulden includes working implementations of:

- repository-persisted task contracts;
- explicit allowed and protected file boundaries;
- lifecycle artifact schemas and referenced evidence chains;
- deterministic task and artifact validation;
- retry-chain and delivery-outcome integrity checks;
- atomic lifecycle transitions with rollback handling;
- Git branch, commit, and working-tree verification;
- fail-closed pull-request creation and merge operators;
- delayed and ambiguous GitHub-state recovery;
- bounded and sanitized diagnostic output;
- token, credential, URL, and control-character redaction;
- fixture-repository and installed-package verification;
- immutable GitHub Actions references;
- full-history secret scanning;
- repository governance and release-pipeline preparation.

The project is a real CLI and validation system, not a UI-only concept or a static workflow diagram.

## Quick start from source

The npm package is not published. The verified current path is a source checkout.

### Requirements

- Git
- Node.js `>=24 <25`
- Corepack
- pnpm

### Install and verify

```bash
git clone https://github.com/ruldenhq/rulden.git
cd rulden
pnpm -C tools/forge-validator install --frozen-lockfile
pnpm -C tools/forge-validator verify
```

### Run the CLI

```bash
node tools/forge-validator/src/cli.mjs --version
node tools/forge-validator/src/cli.mjs --help
node tools/forge-validator/src/cli.mjs status
node tools/forge-validator/src/cli.mjs next
```

Expected version: `0.7.0-beta.1`

## How the strict workflow operates

Rulden version 1 stores its repository protocol under `.forge`.

A complete task can pass through:

1. task scope;
2. approved plan;
3. bounded implementation;
4. test evidence;
5. review evidence;
6. implementation pull request;
7. completion pull request;
8. completed repository record.

The lifecycle is deliberately strict. Its purpose is to investigate maximum
traceability and reliable state recovery, not to claim that every development
team should expose all eight stages as its default experience.

## Core command surface

```text
rulden --help
rulden --version
rulden validate [REPOSITORY]
rulden verify
rulden smoke
rulden status
rulden next
rulden task new --id TASK-XXXX --title "Title"
rulden task stage --id TASK-XXXX --stage ROLE
rulden task complete --id TASK-XXXX
rulden task check --id TASK-XXXX
rulden artifact new --id TASK-XXXX --type TYPE
rulden artifact finalize --id TASK-XXXX --type TYPE --attempt N --body-file PATH
rulden prompt ROLE [TASK_ID] [PR_NUMBER]
rulden pr status
rulden pr watch --pr PR_NUMBER
rulden pr create-implementation --id TASK-XXXX --title "Title" --branch BRANCH
rulden pr merge-implementation --pr PR_NUMBER --id TASK-XXXX --branch BRANCH
rulden pr create-completion --id TASK-XXXX
rulden pr merge-completion --pr PR_NUMBER --id TASK-XXXX
```

Use `rulden --help` as the authoritative command reference.

## Safety model

Rulden follows several fail-closed rules:

- an AI message is not accepted as delivery proof;
- a dirty working tree blocks remote-action guidance;
- branch and commit identity must match the expected delivery state;
- contract validation runs before supported remote mutations;
- uncertain GitHub state is reported instead of guessed;
- retryable failures are bounded;
- authentication and deterministic failures are not blindly retried;
- diagnostics are sanitized and size-limited;
- completed historical evidence is not rewritten.

Rulden does not autonomously publish packages, create credentials, rewrite Git
history, bypass repository governance, or replace human engineering review.

## What self-dogfooding established

Developing Rulden through its own workflow validated several engineering
assumptions:

- repository evidence can survive separate AI sessions;
- lifecycle inconsistencies can be detected deterministically;
- remote operations can fail closed before mutation;
- retries and delayed GitHub state require explicit ownership;
- diagnostics need security and output bounds;
- Git identity is more reliable than conversational state.

Self-dogfooding also exposed the primary product limitation:

> Presenting the full internal evidence lifecycle directly to users creates too
> much routine process overhead for ordinary development work.

The technical mechanisms remain useful. The default user experience requires a
simpler product abstraction.

## Product evolution

Rulden is being preserved as a research predecessor and engineering case study.

A separate next-product experiment is planned around lower-friction,
automatically produced verification evidence for code changes.

Early research includes determining whether tests actually capture a
pull-request change by comparing their behavior on base and head commits.

That experiment:

- is not implemented in this repository;
- will use a separate repository;
- will not depend on the Rulden lifecycle;
- will not require Planner, Builder, Tester, and Reviewer artifacts;
- will not require a completion pull request;
- will not use `.forge` as its product protocol.

Selected Rulden primitives may be audited independently before reuse,
including safe process execution, bounded diagnostics, redaction, Git
identity checks, atomic file operations, fixture testing, and release-security
patterns.

No automatic code reuse or dependency relationship is implied.

## Current limitations

The current research beta:

- requires Node.js `>=24 <25`;
- is not published to npm;
- uses the `.forge` compatibility namespace;
- exposes a high-overhead strict lifecycle;
- is not a hosted SaaS product;
- is not an autonomous coding agent;
- does not prove application correctness;
- does not claim external adoption or product-market fit;
- does not replace engineering review or repository governance.

## npm distribution status

The package metadata and publication workflow remain in the repository as a
reviewed candidate release surface.

Registry installation commands are intentionally not presented as the current
Quick Start because `@ruldenhq/cli` has not been published.

Any future npm publication requires a separate release decision and fresh
verification of package identity, provenance, credentials, documentation,
and release state.

### Future registry installation

The following command is not currently available. It applies only after a
separately approved npm publication succeeds:

```bash
npm install -g @ruldenhq/cli@0.7.0-beta.1
```

Until then, use the verified source-checkout path documented above.

## The `.forge` compatibility namespace

The public product and executable are named Rulden.

`.forge` remains the established version-1 repository protocol namespace to
avoid breaking historical task contracts, artifacts, workflow references,
and existing evidence.

It is a compatibility namespace, not the current product name.

## Documentation

- [Engineering case study](docs/ENGINEERING_CASE_STUDY.md)
- [Product evolution](docs/PRODUCT_EVOLUTION.md)
- [Executive demonstration guide](docs/EXECUTIVE_DEMO.md)
- [Security policy](SECURITY.md)
- [CLI package documentation](tools/forge-validator/README.md)
- [Text demonstration](docs/DEMO.md)
- [GitHub Pages walkthrough](docs/GITHUB_PAGES_DEMO.md)
- [Distribution contract](docs/DISTRIBUTION.md)
- [Contributing](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)

## Historical context

Rulden was previously developed under the Forge identity.

Historical Forge names, versions, tags, release notes, task contracts, and
artifacts remain unchanged as evidence of the actual development history.
They do not redefine the current Rulden package identity.

## License

Rulden is licensed under Apache-2.0. See [LICENSE](LICENSE).
