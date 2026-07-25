---
schema_version: 1
task_id: TASK-0079
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# Plan

## Summary

Harden artifact evidence validation so that new Rulden task artifacts cannot satisfy lifecycle gates while still containing generated scaffold residue or an empty body.

## Problem

The canonical repository validator currently validates artifact paths, front matter, metadata, input references, retry chains, required presence, and delivery outcomes. It does not inspect Markdown body content.

`artifact finalize` already rejects an empty body and the canonical scaffold placeholder, but that check is local to `finalize-artifact.mjs`.

As a result, an unfinished scaffold can be committed directly and still pass `rulden verify`, as demonstrated by the completed TASK-0078 review report.

## Implementation Design

1. Add `tools/forge-validator/src/artifact-body.mjs` as a dependency-neutral shared module.
2. Put the objective artifact-body rules in that module:
   - body must contain non-whitespace Markdown;
   - body must not contain the canonical scaffold placeholder;
   - body must not contain the canonical generated scaffold summary for its task and artifact type.
3. Update `finalize-artifact.mjs` to use the shared validator while preserving its public API.
4. Update `validate.mjs` so artifact parsing retains the Markdown body and applies the shared integrity gate to TASK-0079 and later artifacts.
5. Keep TASK-0001..TASK-0078 compatible and do not rewrite historical evidence.
6. Avoid subjective prose scoring and broad TODO, TBD, or FIXME bans.

## Validation Strategy

Add deterministic tests proving that:

- a TASK-0079 or later artifact with an empty body fails;
- an artifact containing the canonical placeholder fails;
- an artifact containing canonical scaffold summary residue fails;
- a valid finalized body passes;
- completed TASK-0001..TASK-0078 evidence remains compatible;
- delivery-ready tasks cannot bypass the new body gate;
- artifact finalization and canonical validation use the same rules.

Run:

- targeted validator tests during implementation;
- `node tools/forge-validator/src/cli.mjs verify`;
- final canonical repository validation from the repository root.

## Risks and Controls

- Circular imports: the shared module must not import `validate.mjs`.
- Historical breakage: enforcement begins with TASK-0079.
- False positives: reject only deterministic Rulden-generated residue and empty bodies.
- Divergent behavior: finalization and repository validation must call the same shared implementation.

## Non-Goals

This task does not determine whether evidence prose is persuasive, complete, or factually correct. It establishes an objective minimum integrity gate against unfinished generated artifacts.

## Success Criteria

- TASK-0079 and later scaffold artifacts fail canonical verification until finalized.
- Historical completed tasks continue to validate unchanged.
- Finalization and repository validation share one body validator.
- All existing and new tests pass.
- No npm, release, workflow, role-contract, or PR-operator changes are introduced.

## Outcome

READY_FOR_APPROVAL
