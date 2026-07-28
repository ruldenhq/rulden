# Rulden Product Evolution

## Document purpose

This document records the product conclusions established while developing and
self-dogfooding Rulden.

It separates:

- the engineering value demonstrated by the current repository;
- the limitations of the current user experience;
- the principles worth preserving;
- the direction of a separate future product experiment.

The future experiment described here is planned research. It is not implemented
in this repository and is not part of the current Rulden beta.

## Current product position

Rulden is a public research beta and repository-native reference implementation
for controlled AI-assisted software delivery.

It demonstrates that an AI-assisted change can be represented through durable
repository evidence rather than accepted solely from conversational claims.

The current implementation includes:

- bounded task contracts;
- plan, build, test, and review evidence;
- deterministic lifecycle validation;
- Git and pull-request identity checks;
- fail-closed remote operations;
- retry and ambiguous-state recovery;
- atomic transitions and rollback;
- bounded and sanitized diagnostics;
- extensive fixture and CLI verification.

These mechanisms are implemented and self-dogfooded.

Rulden does not claim external adoption, commercial validation, production
deployment, or product-market fit.

## What worked

The strongest result is the separation of delivery evidence from AI narration.

Repository state can establish whether:

- scope was defined;
- required lifecycle evidence exists;
- test and review outcomes are acceptable;
- task and board state agree;
- the expected branch and commit were delivered;
- the correct pull request reached the expected state.

This makes delivery state inspectable across separate sessions and by tools that
do not require an AI model.

The safety model also proved useful. Exact identity checks, bounded retries,
rollback behavior, redaction, and fail-closed remote operations reduce the risk
of converting uncertain state into destructive action.

## What did not work

The principal weakness was not the absence of engineering controls.

The weakness was exposing too many of those controls as mandatory user-facing
workflow.

A routine change could require users to understand and coordinate:

- task-contract authoring;
- explicit file boundaries;
- separate Planner, Builder, Tester, and Reviewer stages;
- artifact attempts and evidence references;
- implementation pull-request delivery;
- a separate completion pull request;
- task-board synchronization;
- recovery rules for delayed remote state.

Each mechanism has an engineering rationale, but their combined interaction
creates substantial process overhead.

The workflow asks users to manage the internal verification protocol instead of
primarily expressing the change they need and receiving understandable
evidence in return.

This makes the current abstraction unsuitable as the default experience for
ordinary development work.

The conclusion is not that verification should be removed. The conclusion is
that most verification machinery should operate beneath a simpler product
surface.

## Principles worth preserving

The following principles remain valuable independently of the current Rulden
lifecycle:

- repository state should outrank conversational claims;
- verification evidence should be inspectable and reproducible;
- Git branch, commit, and pull-request identity should be exact;
- uncertain remote state should fail closed;
- retries should have explicit ownership and bounded behavior;
- file transitions should be atomic or recoverable;
- diagnostic output should be sanitized and size-limited;
- tests should cover failure and recovery paths;
- historical evidence should not be rewritten to simplify presentation;
- product claims should remain narrower than the available evidence.

These principles describe the durable engineering contribution of the project.
They do not require preserving every current lifecycle stage or command.

## Separate next-product experiment

The next product direction is a separate experiment, not a new Rulden release
and not an extension of the current lifecycle.

The experiment will use a separate repository.

It will not use Rulden as its runtime framework.
It will not use the Rulden lifecycle as a mandatory development process.
It will not adopt the Rulden role model, artifact graph, completion-PR flow,
or `.forge` namespace.

Its intended product question is:

> Can useful verification evidence for a code change be produced automatically
> without requiring developers to manage a visible evidence protocol?

One early research direction is to compare test behavior on the base and head
commits of a pull request. The purpose would be to investigate whether the
available tests actually capture the behavior changed by the pull request.

This is a research direction, not an implemented capability or validated
correctness guarantee.

The separate experiment will:

- use its own repository and product identity;
- avoid dependency on the Rulden task lifecycle;
- avoid mandatory Planner, Builder, Tester, and Reviewer artifacts;
- avoid a separate completion pull request;
- avoid `.forge` as its product protocol;
- optimize for low-friction evidence presentation;
- define its own verification and security contracts.

Rulden will remain available as the research predecessor and engineering case
study that established the underlying product lessons.

## Code and primitive reuse policy

The next experiment must not inherit Rulden code automatically.

Any candidate primitive should first be reviewed independently for:

- relevance to the new product model;
- hidden assumptions about `.forge` or the Rulden lifecycle;
- process-execution and filesystem safety;
- diagnostic redaction and output limits;
- platform behavior;
- dependency and license implications;
- test coverage and failure semantics.

These primitives are audit candidates, not automatic dependencies.

Potentially reusable primitives include:

- safe subprocess execution;
- bounded diagnostics;
- token and credential redaction;
- Git identity checks for repository, branch, and commit;
- atomic operations, file replacement, and rollback;
- fixture testing and temporary repository helpers;
- release-security and provenance patterns.

Reuse may mean extracting a small implementation, adapting an idea, or writing
a new implementation from the established contract.

No compatibility guarantee, dependency relationship, shared release lifecycle,
or automatic code transfer is implied.

## What remains in Rulden

Rulden will remain a public research predecessor, reference implementation,
and engineering case study.

The repository should continue to preserve:

- the implemented CLI and validators;
- task and lifecycle contracts;
- historical task evidence;
- safety and recovery implementations;
- verification fixtures and regression tests;
- release and security documentation;
- the documented product limitations;
- the distinction between current facts and future plans.

Historical Forge terminology inside completed evidence remains part of the
authentic development record. It should not be rewritten merely to create a
cleaner retrospective narrative.

Future maintenance of Rulden should prioritize correctness, security,
documentation accuracy, and preservation of the research record rather than
expanding the current workflow into a larger product surface.

## Success criteria for the next experiment

The separate experiment should be evaluated against product outcomes rather
than the number of internal workflow mechanisms it implements.

Useful criteria include:

- a developer can understand the purpose without learning an evidence protocol;
- setup and routine use require substantially fewer explicit steps;
- produced evidence is understandable without inspecting internal metadata;
- results remain tied to exact repository, branch, commit, and pull-request
  identity;
- uncertainty and unsupported conclusions are reported explicitly;
- failure paths remain safe and recoverable;
- security controls remain effective without dominating the interface;
- the experiment can be tested against real pull-request changes;
- product claims remain limited to measured results.

The experiment should be considered unsuccessful if it recreates the same
visible lifecycle overhead under different terminology.

## Product evolution summary

Rulden established that rigorous repository-native delivery evidence is
technically achievable.

It also established that exposing the complete evidence lifecycle directly to
developers creates excessive process friction.

The next product direction therefore changes the abstraction rather than merely
renaming or shortening the existing workflow.

The intended evolution is:

1. preserve strict verification and safety principles;
2. remove mandatory user management of internal evidence stages;
3. produce verification evidence automatically where possible;
4. present conclusions and uncertainty in a compact developer-facing form;
5. validate usefulness through a separate implementation and independent
   evidence.

> Preserve the rigor. Replace the visible process.
