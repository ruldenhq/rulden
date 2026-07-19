---
schema_version: 1
task_id: TASK-0062
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

Move the remaining advertised shell-backed operator commands into the
published Node.js runtime:

- `forge pr create-implementation`;
- `forge pr merge-implementation`;
- `forge pr merge-completion`;
- `forge prompt`.

The existing source-checkout shell entrypoints will remain available as thin
compatibility adapters.

The implementation must preserve current command syntax and safety behavior,
while resolving the consumer repository independently of the installed package
location.

## Problem

The published package contains only `src`, `README.md`, and package metadata.

The current CLI still routes three PR commands to files under
`scripts/operator` by deriving a repository root from the package location.
For a project-local installation, that derived location is beneath
`node_modules`, where the operator scripts do not exist.

The prompt route has the same defect: it attempts to execute
`scripts/operator/prompt.sh` relative to the incorrectly inferred package
checkout.

As a result, an installed Forge consumer cannot execute the complete advertised
PR lifecycle or prompt workflow independently of the Project Forge source
checkout.

## Design principles

1. The consumer repository and the installed package are separate roots.
2. Repository resolution must use an explicit `--repo-root` or the Git root
   discovered from the caller working directory.
3. No packaged command may derive the consumer root from `import.meta.url`.
4. Read-only discovery and validation must precede branch, push, PR, or merge
   mutation.
5. Tests must not mutate the real GitHub repository.
6. Existing command syntax, output intent, lifecycle guards, and merge
   boundaries must remain compatible.
7. Existing shell behavior is the compatibility baseline; port behavior before
   simplifying it.
8. Shell entrypoints must not retain duplicated Git, GitHub, verification, or
   prompt-rendering logic.
9. No force push, reset, automatic rebase, branch deletion, or history rewrite
   may be introduced.
10. TASK-0061 `create-completion` behavior must remain unchanged.

## Architecture

### Shared packaged operator runtime

Add:

`tools/forge-validator/src/operator-command.mjs`

This module will provide bounded, dependency-injected primitives shared by the
new packaged operators:

- optional `--` separator handling;
- strict flag and positional-value parsing helpers;
- task ID, PR number, branch, and non-empty text validation;
- explicit or Git-discovered consumer repository-root resolution;
- injected synchronous command execution with captured stdout, stderr, and exit
  code;
- deterministic command-failure objects and rendering;
- clean-worktree and current-branch discovery;
- local and remote ref discovery;
- task contract, task board, and project verification-command loading;
- packaged contract validation followed by consumer project verification;
- normalized GitHub PR metadata;
- exact PR head, branch, base, state, draft, mergeability, and check guards;
- deterministic result rendering helpers where behavior is shared.

The shared module must remain repository-agnostic and independently testable.

It must not contain command-specific lifecycle mutation.

### Create implementation PR runtime

Add:

`tools/forge-validator/src/implementation-pr.mjs`

Supported packaged arguments:

- `--repo-root PATH`;
- `--id TASK-XXXX`;
- `--title TEXT`;
- optional `--branch BRANCH` for the compatibility adapter;
- `--help`.

The CLI keeps its existing documented `--id` and `--title` contract.

The compatibility shell may map its optional positional branch argument to
`--branch`.

The runtime will preserve the existing implementation-PR workflow:

1. resolve the consumer repository;
2. validate task status `ready_for_pr`;
3. validate the complete Planner, Builder, Tester, and Reviewer artifact chain;
4. require a clean worktree;
5. identify and validate the implementation branch and exact local HEAD;
6. run canonical packaged and consumer-project verification;
7. inspect remote branch and matching PR state before mutation;
8. reject a differing remote branch without force push;
9. push only when the remote branch is absent;
10. reuse one matching valid open PR when present;
11. create one implementation PR when absent;
12. render the PR number, URL, exact head, branch, and base.

The implementation must not create a duplicate PR.

Broader recovery semantics beyond the current implementation workflow are not
required unless necessary to safely support retry after a successful push or
PR creation.

### Merge runtime

Add:

`tools/forge-validator/src/merge-pr.mjs`

The module will support two bounded modes:

- `implementation`;
- `completion`.

Arguments:

- `--repo-root PATH`;
- `--kind implementation|completion`;
- `--pr NUMBER`;
- `--id TASK-XXXX`;
- `--branch BRANCH`;
- `--help`.

Shared merge sequence:

1. resolve the consumer repository;
2. require a clean working tree;
3. query and normalize the requested PR;
4. validate exact head branch, target `main`, non-draft state, and current PR
   state;
5. validate current local branch and local HEAD against the expected PR head;
6. confirm required CI checks for the exact PR head;
7. run canonical packaged and consumer verification before merge;
8. re-read the PR and fail if its head changed;
9. merge using the repository's existing merge method;
10. safely handle a race only when the exact PR is already merged;
11. fetch and switch to `main`;
12. fast-forward local `main` to `origin/main`;
13. validate the reported merge commit and merged head;
14. run post-merge canonical verification;
15. render exact PR, head, merge commit, and final main state.

Implementation-specific postconditions:

- TASK remains `ready_for_pr` on merged `main`;
- the implementation head is contained in `origin/main`.

Completion-specific postconditions:

- TASK is `completed` on merged `main`;
- the task board has no active task;
- completion inventory and topology remain bounded;
- normal post-task validation can succeed.

The module must not delete branches or alter history.

### Prompt runtime

Add:

`tools/forge-validator/src/prompt.mjs`

Supported behavior must remain compatible with the current shell:

- `forge prompt --help`;
- `forge prompt --list`;
- `forge prompt ROLE`;
- `forge prompt ROLE TASK_ID`;
- implementation-PR and completion-PR shorthand forms with PR number;
- active-task resolution when TASK_ID is omitted;
- deterministic errors for unknown roles or malformed arguments.

The packaged prompt runtime will:

1. resolve the consumer repository explicitly or through its Git root;
2. read role templates from the consumer repository's `.forge/roles`;
3. read task contracts and lifecycle artifacts from the consumer repository;
4. resolve active-task shorthand from the task board;
5. include PR metadata only for PR-oriented roles;
6. render to stdout without mutating tracked files;
7. avoid referencing the Project Forge source checkout or package-root-relative
   operator scripts.

The prompt implementation should preserve current output semantics rather than
redesigning prompt content.

### CLI routing

Update `tools/forge-validator/src/cli.mjs`:

- remove `create-implementation`, `merge-implementation`, and
  `merge-completion` from shell operator resolution;
- remove the `prompt-script` execution path;
- route all four commands as packaged repository-aware Node scripts;
- continue routing `create-completion` to `completion-pr.mjs` unchanged;
- forward command arguments without changing documented separators or flags;
- keep top-level help text compatible.

After this change, no advertised CLI route may construct a path beneath
`node_modules/scripts/operator`.

### Compatibility adapters

Replace the implementation logic in these files with thin adapters:

- `scripts/operator/create-implementation-pr.sh`;
- `scripts/operator/merge-implementation-pr.sh`;
- `scripts/operator/merge-completion-pr.sh`;
- `scripts/operator/prompt.sh`.

Each adapter will:

1. preserve preferred-command and compatibility usage text;
2. validate only the minimum positional argument count needed to map legacy
   syntax;
3. locate the source-checkout repository root through the existing shell
   helper;
4. execute the corresponding packaged Node module;
5. pass `--repo-root "$PWD"` explicitly;
6. forward the legacy arguments;
7. contain no duplicated verification, Git switching, push, PR creation,
   merge, CI polling, or prompt-rendering implementation.

`scripts/operator/lib.sh` changes only if a genuinely shared compatibility
helper is still required.

## Verification strategy

### Shared runtime tests

Add `operator-command.test.mjs` for:

- explicit repository-root resolution;
- Git-root resolution from nested directories;
- failure outside a Git repository;
- strict argument handling;
- clean and dirty worktree classification;
- local and remote ref normalization;
- GitHub PR normalization;
- exact-head and base guards;
- packaged validation failure before consumer verification;
- consumer verification executed from the repository root;
- command-failure rendering;
- confirmation that fail-closed paths issue no mutation command.

### Create implementation tests

Add `implementation-pr.test.mjs` for:

- argument and help parsing;
- task and artifact preconditions;
- wrong task status;
- dirty worktree;
- branch and HEAD discovery;
- verification before push or PR creation;
- absent remote branch followed by one push;
- matching remote branch without another push;
- divergent remote branch rejection;
- matching open PR reuse;
- duplicate or invalid PR rejection;
- push-success/PR-failure retry;
- deterministic result rendering;
- no real GitHub mutation.

### Merge tests

Add `merge-pr.test.mjs` for both modes:

- argument and help parsing;
- wrong PR branch, base, draft, state, or head;
- missing or failing checks;
- local head mismatch;
- verification failure before merge;
- PR head movement after checks;
- successful implementation merge sequence;
- successful completion merge sequence;
- exact already-merged race handling;
- invalid closed state;
- post-merge lifecycle mismatch;
- post-merge verification failure;
- no forceful Git commands;
- no real GitHub mutation.

### Prompt tests

Add `prompt.test.mjs` for:

- help and role listing;
- explicit task rendering;
- active-task shorthand;
- implementation-PR and completion-PR forms;
- PR metadata injection;
- unknown role and malformed arguments;
- missing task or role template;
- execution from a nested consumer directory;
- unchanged working tree;
- no source-checkout path leakage.

### CLI tests

Update `cli.test.mjs` to prove:

- all four corrected routes resolve to packaged Node modules;
- separators and flags are forwarded unchanged;
- each packaged help route executes successfully;
- the obsolete shell resolver and `prompt-script` route are unused;
- unknown arguments are rejected by the target packaged runtime;
- `create-completion` routing remains unchanged.

### Distribution tests

Update the expected tarball inventory for every new `src` module.

Extend the isolated installed-consumer regression to run:

- `forge pr create-implementation --help`;
- `forge pr merge-implementation --help`;
- `forge pr merge-completion --help`;
- `forge prompt --help`;
- `forge prompt --list`;
- at least one real non-mutating prompt render against the consumer fixture.

Assertions:

- all commands resolve inside installed `node_modules/@local/forge-validator`;
- no output contains the Project Forge package or source-checkout path;
- no command attempts to access `node_modules/scripts/operator`;
- prompt rendering reads the consumer repository;
- source checkout Git status remains unchanged;
- no real PR, push, merge, or GitHub mutation occurs.

### Compatibility tests

Update operator help and compact-output tests so that:

- all four compatibility scripts retain preferred and compatibility usage;
- each script delegates to the corresponding Node module;
- each passes the explicit repository root;
- none contains duplicated high-noise operator logic;
- compact verification remains tested in the packaged runtime rather than
  required inside thin adapters;
- unrelated shell workflows and `lib.sh` behavior remain unchanged.

## Implementation sequence

1. Add the shared operator runtime and deterministic unit tests.
2. Port prompt rendering and add prompt tests.
3. Port create-implementation behavior and recovery tests.
4. Port shared implementation/completion merge behavior and tests.
5. Route the CLI to packaged modules.
6. Reduce legacy shell files to thin adapters.
7. Update compatibility and compact-output tests.
8. Update tarball inventory and isolated installed-consumer regression.
9. Run focused tests after every bounded slice.
10. Run canonical verification after every committed slice.
11. Update DF-C006 only after all corrected routes pass installed-consumer
    verification.
12. Produce the Builder, Tester, and Reviewer evidence chain.

## Commit strategy

Use bounded commits so regressions can be isolated:

1. shared operator execution and repository-root primitives;
2. packaged prompt runtime;
3. packaged implementation-PR runtime;
4. packaged merge runtime;
5. CLI package-safe routing;
6. thin compatibility adapters and distribution regressions;
7. DF-C006 and Builder evidence.

Every commit must preserve a clean tree and passing canonical verification.

## Dogfooding evidence

After implementation:

- change DF-C006 to `implemented_unreleased`;
- record all corrected routes;
- record installed-consumer regression coverage;
- record exact resolution commits;
- leave `Containing release: pending`.

The finding is not released merely because it is merged into `main`.

A later patch-release task must publish and independently verify the correction
from an immutable downloaded release asset.

## Explicit exclusions

TASK-0062 does not:

- change package version `0.6.0`;
- publish a patch release;
- alter immutable v0.6.0 materials;
- change TASK-0061 completion recovery behavior;
- alter GitHub Actions configuration;
- redesign lifecycle contracts;
- remove compatibility scripts;
- introduce forceful Git operations;
- execute real remote mutation from tests;
- resolve unrelated dogfooding findings.

## Completion conditions

The plan is complete when:

- all four remaining advertised operator routes execute through packaged Node
  runtime code;
- the shell files are thin adapters;
- installed-consumer regressions pass for all corrected routes;
- prompt renders from the consumer repository;
- focused tests pass;
- canonical verification passes;
- DF-C006 is `implemented_unreleased`;
- the lifecycle evidence chain is ready for review.
