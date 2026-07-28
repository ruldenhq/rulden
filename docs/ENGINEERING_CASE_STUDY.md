# Rulden Engineering Case Study

## Status and scope

Rulden is a public, repository-native research beta and reference implementation
for controlled AI-assisted software delivery.

This case study describes the engineering system that was actually implemented,
the results established through self-dogfooding, and the product limitations
discovered during development.

The technical implementation is substantial, but the product model has not been
externally validated.

It does not claim external adoption, commercial validation, production usage,
or product-market fit.

The package candidate is `@ruldenhq/cli@0.7.0-beta.1`. It is not published to
npm. The current verified execution path is a source checkout.

## The original problem

AI-assisted development often produces an evidence gap.

An agent can state that it respected scope, completed implementation, ran tests,
reviewed the result, and delivered the change. Those statements may be useful
during a conversation, but they are not durable repository evidence.

They can disappear between sessions, become detached from the actual Git state,
or remain plausible even when the working tree, task scope, test results, or
pull-request state contradict them.

Rulden investigates whether software-delivery evidence can be represented as
repository state that is deterministic, reviewable, and independently
verifiable.

## Core hypothesis

The central hypothesis was:

> An AI-assisted change should be considered delivered only when the repository
> contains enough structured evidence to verify its scope, implementation,
> testing, review, Git identity, and pull-request outcome.

Rulden therefore treats chat output as guidance, not as authoritative delivery
state.

## Repository-native architecture

Rulden stores delivery state inside the repository instead of relying on an
agent conversation, local memory, or an external dashboard.

The principal repository elements are:

- project-level contracts;
- workflow definitions;
- role contracts;
- task contracts;
- plan, build, test, and review artifacts;
- the task board;
- Git branches and commit identity;
- pull-request metadata and required checks.

The public product is named Rulden. The `.forge` directory remains the
version-1 compatibility namespace for these repository contracts.

This architecture allows a new process or AI session to inspect the repository
and reconstruct the current delivery state without trusting previous chat
messages.

## Task and artifact contracts

Each task contract defines a bounded change through:

- a stable task identifier;
- an explicit goal;
- in-scope and out-of-scope work;
- allowed and protected files;
- acceptance criteria;
- required verification checks;
- the current lifecycle status.

Lifecycle artifacts record the output of separate delivery stages:

1. the Planner records the approved implementation strategy;
2. the Builder records what changed and why;
3. the Tester records executed verification and outcomes;
4. the Reviewer records acceptance or rejection evidence.

Artifacts reference their input artifacts. The validator checks that required
evidence exists, that references resolve, and that the latest delivery
outcomes are compatible with the task status.

A statement such as `tests passed` is therefore insufficient by itself. The
repository must contain a structurally valid test artifact with an acceptable
outcome and a valid evidence chain.

## Deterministic lifecycle validation

The validator checks repository state without requiring an AI model.

It detects conditions including:

- malformed task or artifact metadata;
- missing required lifecycle artifacts;
- invalid artifact references;
- incompatible test or review outcomes;
- invalid retry chains;
- disagreement between the task contract and task board;
- unsupported files inside the artifact graph;
- invalid workflow or role references.

This deterministic layer separates policy enforcement from probabilistic AI
output. AI may propose work, but repository state decides whether the delivery
contract is satisfied.

## Git and pull-request safety

Rulden does not infer delivery from the current branch name or from an agent
statement that a pull request was created or merged.

Before supported remote operations, the operator layer verifies:

- the repository root;
- the active branch;
- the working-tree state;
- local and remote commit identity;
- the expected task identifier;
- the exact pull-request head branch and commit;
- required check status;
- mergeability and lifecycle state.

A dirty working tree blocks remote-action guidance. A branch or commit mismatch
fails closed instead of being treated as an acceptable approximation.

Implementation delivery and task completion remain separate operations.
Merging implementation code does not automatically prove that the repository
contains the final completed task record.

This distinction allows Rulden to verify both the delivered change and the
durable lifecycle evidence.

## Retry ownership and ambiguous-state recovery

GitHub operations can fail after a remote mutation has already succeeded.

For example, a pull-request creation request may time out even though GitHub
created the pull request. Blindly repeating the mutation could create
duplicates or conceal an inconsistent state.

Rulden therefore separates:

- transient discovery failures;
- authentication and authorization failures;
- deterministic command failures;
- ambiguous post-mutation failures;
- delayed GitHub visibility.

Transient read operations may use bounded retries. Authentication and
deterministic failures are not retried as though they were network delays.

After an ambiguous mutation result, Rulden searches for the exact expected
remote state. It accepts recovery only when repository, branch, task, pull
request, and commit identity match.

If exact state cannot be established, the operation stops and reports the
uncertainty instead of guessing that delivery succeeded.

## Atomic transitions and rollback

Lifecycle transitions can modify more than one repository file.

For example, advancing a task may require updating both the task contract and
the task board. A partial write would leave the repository in a contradictory
state.

Rulden therefore performs bounded pre-validation, writes controlled state
changes, validates the resulting repository, and restores original bytes when
post-write validation fails.

The implementation also distinguishes:

- successful state changes;
- already-satisfied idempotent transitions;
- pre-validation failures with zero writes;
- post-write failures followed by successful rollback;
- rollback failures that require explicit operator attention.

Artifact finalization follows the same principle. Existing metadata is
preserved while the body is replaced, and failed validation restores the
original artifact content.

## Diagnostic security and output bounds

Operator diagnostics may include output from Git, GitHub CLI, package managers,
test commands, and remote services.

Unbounded or unsanitized output could expose secrets, terminal control
characters, credentials embedded in URLs, authorization data, or excessively
large logs.

Rulden applies repository-owned diagnostic controls that:

- normalize lines and remove terminal control sequences;
- redact authorization headers and token families;
- redact URL credentials and secret assignments;
- sanitize command arguments;
- apply field-specific size limits;
- apply a deterministic total-output bound;
- preserve actionable recovery information after truncation.

Clean diagnostic values remain readable. Potential credential material is
removed before it is rendered into operator output or lifecycle evidence.

## Verification strategy

Rulden is tested as both a library of validation rules and an executable CLI.

The repository verification surface includes:

- focused unit and contract tests;
- temporary fixture repositories;
- valid and intentionally invalid lifecycle graphs;
- Git and GitHub operator failure simulations;
- rollback and idempotency tests;
- diagnostic redaction and output-bound tests;
- CLI help, argument, and exit-code contracts;
- installed-package and packed-artifact checks;
- canonical repository validation.

Fixture repositories are important because many behaviors depend on real file
layout, Git state, task metadata, and artifact relationships. Testing only
isolated functions would not establish that the complete repository protocol
behaves correctly.

Failure paths are treated as first-class behavior. Tests verify not only that
valid operations succeed, but also that invalid or ambiguous operations stop
before unsafe mutation and produce bounded recovery guidance.

Repository governance and supply-chain security are part of the same
verification boundary. The current public repository uses selected immutable
GitHub Actions references, SHA-pinning enforcement, protected-main required
checks, verified private vulnerability reporting, and the dedicated
`npm-release` environment.

npm trusted publishing and provenance remain unverified because the package has
not been published.

The final test count and verification result for TASK-0086 will be recorded
after the complete documentation and presentation surface has been reviewed.

## What self-dogfooding established

Rulden has been developed through its own task and evidence lifecycle.

That process established that:

- repository evidence can survive separate AI sessions;
- lifecycle inconsistencies can be detected deterministically;
- remote operators can fail closed before mutation;
- retry ownership must be explicit;
- delayed GitHub state requires identity-based recovery;
- diagnostic output requires security and size controls;
- Git branch and commit identity are more reliable than conversational state.

Self-dogfooding also exposed the principal product limitation.

Presenting the complete internal evidence lifecycle directly to users creates
too much routine process overhead for ordinary development work.

The engineering mechanisms remain valuable, but the default product abstraction
is too process-heavy for broad adoption without substantial simplification.

This conclusion is a research result, not a claim that the current workflow has
been validated by external customers or production teams.

## Engineering trade-offs

Rulden intentionally optimizes for evidence integrity rather than workflow
minimalism.

That choice produced several trade-offs:

- explicit contracts improve auditability but increase authoring overhead;
- separate lifecycle stages improve evidence separation but add coordination;
- fail-closed remote operations reduce mutation risk but require more recovery
  handling;
- repository-owned state improves durability but increases protocol complexity;
- completion evidence improves historical accuracy but adds a second delivery
  boundary after implementation merge;
- strict validation improves determinism but makes malformed manual edits less
  forgiving.

These are not accidental implementation defects. They follow from the original
research objective: determine how much delivery state can be made explicit,
persistent, and independently verifiable.

The product mistake was exposing too much of that internal machinery as the
default user workflow.

## Product conclusion

Rulden demonstrates that repository-native evidence, deterministic lifecycle
validation, fail-closed GitHub operations, bounded diagnostics, and recovery
logic can be implemented as a coherent engineering system.

It also demonstrates that technical rigor alone does not produce an effective
general-purpose developer product.

A broadly usable product would need to preserve the strongest verification
mechanisms while hiding most lifecycle administration behind a substantially
simpler interface.

Publication of the current CLI API is intentionally paused. Publishing it
now would turn a process-first research interface into a public compatibility
commitment before external product validation, while trusted publishing and
npm provenance also remain unverified.

The source repository remains public for technical review. Registry
distribution requires a separate release decision after the product and
release assumptions are independently revalidated.

Rulden is therefore presented as:

- a working research beta;
- a reference implementation of repository-native delivery controls;
- an engineering case study;
- a predecessor whose assumptions can inform later experiments.

It is not presented as:

- a validated commercial platform;
- a mature autonomous development agent;
- proof that process volume produces software quality;
- proof of external adoption or product-market fit.

## Relationship to the next experiment

A separate product experiment is planned around lower-friction verification
evidence for code changes.

One early research direction is to determine whether tests actually capture a
pull-request change by comparing their behavior on base and head commits.

That future experiment is not implemented in this repository. It will not
inherit the Rulden lifecycle, require Planner, Builder, Tester, and Reviewer
artifacts, require a completion pull request, or use `.forge` as its product
protocol.

Individual Rulden primitives may be audited before independent reuse, including
safe process execution, bounded diagnostics, redaction, Git identity checks,
atomic file operations, fixture testing, and release-security patterns.

No dependency relationship or automatic code reuse is implied.

## Executive review summary

The principal engineering value of Rulden is not the number of lifecycle steps.

Its value is the demonstrated ability to:

- convert conversational delivery claims into inspectable repository evidence;
- enforce lifecycle invariants deterministically;
- bind delivery operations to exact Git and pull-request identity;
- recover safely from delayed or ambiguous remote state;
- protect diagnostic output from credential leakage and unbounded growth;
- preserve historical task evidence across separate AI sessions.

The principal product lesson is equally important:

> Verification infrastructure should be rigorous internally and low-friction
> externally.
