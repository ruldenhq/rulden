# Rulden Executive Demonstration

## Purpose

This guide presents Rulden to a technical executive, engineering leader,
potential collaborator, or repository reviewer.

The demonstration is designed to show:

- the engineering problem Rulden investigates;
- the implemented repository-native evidence model;
- deterministic lifecycle validation;
- Git and pull-request safety controls;
- failure and recovery behavior;
- the product limitation discovered through self-dogfooding;
- the boundary between Rulden and the separate next-product experiment.

The target duration is approximately 3 to 5 minutes.

## Required positioning

Present Rulden as:

- a public research beta;
- a working CLI and validation system;
- a repository-native reference implementation;
- an extensively self-dogfooded engineering case study.

Do not present Rulden as:

- a validated commercial SaaS product;
- a mature autonomous coding agent;
- a platform with established external adoption;
- proof of product-market fit;
- a published npm package;
- a guarantee that application code is correct.

The package candidate is `@ruldenhq/cli@0.7.0-beta.1`, but it is not currently
published to npm. Demonstrate the CLI from a source checkout.

Rulden is not published to npm, is not a hosted SaaS, and is not an
autonomous coding agent.

## Core message

The central demonstration message is:

> Rulden converts conversational delivery claims into repository evidence that
> can be inspected and validated independently of the AI session.

The product lesson is:

> The verification mechanisms are valuable, but exposing the complete evidence
> lifecycle directly creates too much routine process overhead.

## Demonstration environment

Use a clean source checkout with:

- Git;
- Node.js `>=24 <25`;
- Corepack;
- pnpm;
- repository dependencies installed with the frozen lockfile.

Before the meeting, run:

```bash
pnpm -C tools/forge-validator install --frozen-lockfile
pnpm -C tools/forge-validator verify
node tools/forge-validator/src/cli.mjs --version
node tools/forge-validator/src/cli.mjs --help
```

Do not begin the presentation with dependency installation, package publication,
GitHub configuration, or repository setup.

The live demonstration should begin from a prepared, verified checkout.

## Demonstration sequence

### 1. Establish the current reality - 30 seconds

Begin with the repository and executable state:

```bash
git status --short --branch
node tools/forge-validator/src/cli.mjs --version
node tools/forge-validator/src/cli.mjs status
```

State explicitly:

- the repository is public;
- the demonstrated version is `0.7.0-beta.1`;
- the CLI is running from source;
- npm publication has not occurred;
- the repository is the implemented research system, not a product mock-up.

Do not spend time describing every command. Establish that the executable and
repository state are real, then move directly to the evidence model.

### 2. Show one completed evidence chain - 1 minute

Use a completed historical task rather than creating or mutating a task during
the meeting.

The default example is `TASK-0085`:

```bash
TASK_ID=TASK-0085

sed -n '1,240p' ".forge/tasks/${TASK_ID}.yaml"

find ".forge/artifacts/${TASK_ID}" \
  -maxdepth 1 -type f -printf '%f\n' | sort

node tools/forge-validator/src/cli.mjs task check --id "$TASK_ID"
```

Explain that the task contract defines bounded scope, protected surfaces,
acceptance criteria, required checks, and lifecycle state.

The artifact directory then records separate planning, implementation, testing,
and review evidence. The CLI verifies the structure and relationships instead
of trusting a statement that the task was completed.

Do not read every artifact line. Select one plan, one test result, and one review
result only when the reviewer asks for deeper evidence.

### 3. Run deterministic repository validation - 30 seconds

Run the canonical contract validator:

```bash
node tools/forge-validator/src/cli.mjs validate "$PWD"
```

Explain that this command does not use an AI model. It validates repository
contracts and lifecycle invariants deterministically.

The result demonstrates that the evidence graph is structurally consistent. It
does not prove that the application is defect-free or that every product claim
is correct.

The full test suite should already have been executed before the meeting. Avoid
using most of the presentation time for a complete test run unless the reviewer
specifically requests it.

### 4. Demonstrate fail-closed validation - 1 to 2 minutes

Use an isolated temporary copy. Do not mutate the live checkout.

```bash
CLI_ABS="$PWD/tools/forge-validator/src/cli.mjs"
TMP_DIR="$(mktemp -d /tmp/rulden-exec-demo.XXXXXX)"

git archive --format=tar HEAD | tar -xf - -C "$TMP_DIR"

node "$CLI_ABS" validate "$TMP_DIR"
BASELINE_RC=$?

REVIEW_FILE="$TMP_DIR/.forge/artifacts/TASK-0085/review-report-001.md"
mv -- "$REVIEW_FILE" "${REVIEW_FILE}.removed-for-demo"

node "$CLI_ABS" validate "$TMP_DIR"
FAILURE_RC=$?

mv -- "${REVIEW_FILE}.removed-for-demo" "$REVIEW_FILE"

node "$CLI_ABS" validate "$TMP_DIR"
RESTORED_RC=$?

printf "baseline_rc=%s failure_rc=%s restored_rc=%s\n" \
  "$BASELINE_RC" "$FAILURE_RC" "$RESTORED_RC"

rm -rf -- "$TMP_DIR"
```

The successful baseline and restored validations report:

```text
Rulden contract validation passed.
```

The inconsistent state reports:

```text
Rulden contract validation failed with 2 error(s):
- Contract error in .forge/artifacts/TASK-0085/review-report-001.md.removed-for-demo: artifact filename must match <artifact-slug>-NNN.md.
- Contract error in .forge/tasks/TASK-0085.yaml: task TASK-0085 has status 'completed' and requires at least one structurally valid review_report artifact.
```

The expected return-code sequence is:

```text
baseline_rc=0 failure_rc=1 restored_rc=0
```

Explain what this establishes:

- the valid historical evidence chain passes;
- removing required review evidence creates an inconsistent repository;
- validation rejects that state deterministically;
- restoring the exact evidence restores the valid state;
- the canonical checkout is never mutated.

This is the core fail-closed demonstration. Rulden does not accept a completed
task merely because an AI message claims that review occurred.


### 5. Present the product limitation - 45 seconds

Show the self-dogfooding conclusion directly from the public README:

```bash
sed -n \
  '/^## What self-dogfooding established/,/^## Product evolution/p' \
  README.md
```

Explain that the system successfully made delivery evidence durable and
deterministic, but exposed too much of the internal evidence protocol as
mandatory user workflow.

Do not defend every lifecycle step as necessary for every team.

The credible conclusion is that the engineering mechanisms are useful while the
default product abstraction is too process-heavy for broad routine use.

### 6. Separate the next experiment - 45 seconds

Show the documented product boundary:

```bash
sed -n \
  '/^## Separate next-product experiment/,/^## Code and primitive reuse policy/p' \
  docs/PRODUCT_EVOLUTION.md
```

Explain that the next direction is a separate experiment around automatically
produced, lower-friction verification evidence for code changes.

One early research direction is comparing test behavior on base and head commits
to investigate whether available tests capture the pull-request change.

State the boundary precisely:

- the experiment is not implemented in this repository;
- it will use a separate repository and product identity;
- it will not inherit the Rulden lifecycle;
- it will not require role artifacts or a completion pull request;
- it will not use `.forge` as its product protocol;
- any reused primitive requires an independent audit.

End the main demonstration with:

> Rulden established the value of rigorous verification infrastructure and the
> cost of exposing that infrastructure as visible process. The next experiment
> preserves the rigor while changing the product abstraction.

## Questions to expect

### Is Rulden a replacement for CI?

No. CI executes repository checks. Rulden adds task scope, lifecycle evidence,
Git identity, pull-request delivery state, and deterministic relationships
between those elements.

### Does Rulden prove that the code is correct?

No. It verifies that required evidence exists and that repository lifecycle
invariants are satisfied. Test quality, specification quality, and engineering
judgment remain separate concerns.

### Why is the repository protocol still named `.forge`?

`.forge` is the established version-1 compatibility namespace. Renaming
historical task contracts and evidence would damage the integrity of the
development record without improving the current product.

### Why are implementation and completion separate?

The implementation pull request delivers the code change. The completion pull
request records the final lifecycle evidence after implementation delivery.

This separation improves historical accuracy, but self-dogfooding showed that
it also contributes to excessive user-facing process.

### Is the project production-ready?

Rulden is a technically implemented research beta and reference implementation.
It has an extensive verification surface, but the npm package is unpublished,
external adoption is not claimed, and the current workflow has known product
friction.

### What happens next?

Rulden remains the public research predecessor. A separate experiment will
investigate lower-friction, automatically produced verification evidence.

That experiment is planned, not implemented.

## Pre-meeting checklist

Use a clean, prepared checkout after TASK-0086 has been reviewed and merged.

Run the following before the meeting:

```bash
git status --short --branch
node tools/forge-validator/src/cli.mjs --version
node tools/forge-validator/src/cli.mjs task check --id TASK-0085
node tools/forge-validator/src/cli.mjs validate "$PWD"
pnpm -C tools/forge-validator verify
```

Confirm that:

- the working tree is clean;
- the expected branch and commit are checked out;
- the CLI reports `0.7.0-beta.1`;
- `TASK-0085` validates successfully;
- canonical contract validation passes;
- the complete verification suite passes;
- the README and three executive documents render correctly;
- no terminal window contains credentials or unrelated private information.

Keep these files ready for direct navigation:

- `README.md`;
- `docs/ENGINEERING_CASE_STUDY.md`;
- `docs/PRODUCT_EVOLUTION.md`;
- `docs/EXECUTIVE_DEMO.md`;
- `.forge/tasks/TASK-0085.yaml`;
- `.forge/artifacts/TASK-0085/`.

## Live-demonstration stop conditions

Stop rather than improvise when:

- the checkout is dirty or on an unexpected branch;
- the demonstrated commit cannot be identified;
- canonical validation fails;
- the selected historical task does not validate;
- a command would require credentials, mutation, publication, or governance
  changes;
- remote state differs from the prepared demonstration baseline.

A failed read-only command should be explained as an observed state. It should
not be hidden through unplanned repository mutation during the meeting.

Do not:

- publish the npm package;
- create or merge a pull request;
- change repository settings;
- create credentials;
- rewrite historical evidence;
- claim that an unverified result succeeded.

## Closing statement

Use a conclusion that presents both sides of the work:

> Rulden is a working investigation into durable evidence for AI-assisted
> software delivery. It demonstrates deterministic lifecycle validation, exact
> delivery identity, safe failure handling, recovery, and diagnostic security.
> Self-dogfooding also showed that exposing the complete evidence protocol
> creates too much routine friction. The engineering result is worth preserving;
> the next product experiment must deliver the same rigor through a much simpler
> user experience.
