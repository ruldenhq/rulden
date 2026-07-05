---
schema_version: 1
task_id: TASK-0045
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0045 Plan — Add Forge PR operator commands

## Decision

Proceed with a thin Forge CLI routing layer around the existing PR operator scripts.

The task should not reimplement GitHub PR behavior. The current shell scripts already encode the safety checks, preconditions, verify runs, push/merge behavior, and operator guardrails. TASK-0045 should expose those scripts through the same Forge CLI entrypoint that now handles `status`, `next`, `verify`, `pr status`, `pr watch`, `task stage`, `task complete`, and `task check`.

## Target command surface

Add explicit commands under `forge pr`:

    forge pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"
    forge pr merge-implementation -- --pr 123 --id TASK-XXXX --branch task/TASK-XXXX-example
    forge pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX
    forge pr merge-completion -- --pr 124 --id TASK-XXXX --branch chore/complete-TASK-XXXX

These names are intentionally verbose. They are operator commands that perform remote actions, so being explicit is more important than being short.

## Delegation mapping

The Forge CLI should delegate to the existing scripts:

- `forge pr create-implementation` -> `scripts/operator/create-implementation-pr.sh`
- `forge pr merge-implementation` -> `scripts/operator/merge-implementation-pr.sh`
- `forge pr create-completion` -> `scripts/operator/create-completion-pr.sh`
- `forge pr merge-completion` -> `scripts/operator/merge-completion-pr.sh`

The CLI should only parse and forward arguments. It should not duplicate the script internals.

## Argument contract

### create-implementation

Input:

- `--id TASK-XXXX`
- `--title "..."`

Delegated shape:

    bash scripts/operator/create-implementation-pr.sh TASK-XXXX "TASK-XXXX: Implementation"

### merge-implementation

Input:

- `--pr 123`
- `--id TASK-XXXX`
- `--branch task/TASK-XXXX-example`

Delegated shape:

    bash scripts/operator/merge-implementation-pr.sh 123 TASK-XXXX task/TASK-XXXX-example

### create-completion

Input:

- `--id TASK-XXXX`
- `--branch chore/complete-TASK-XXXX`

Delegated shape:

    bash scripts/operator/create-completion-pr.sh TASK-XXXX chore/complete-TASK-XXXX

### merge-completion

Input:

- `--pr 124`
- `--id TASK-XXXX`
- `--branch chore/complete-TASK-XXXX`

Delegated shape:

    bash scripts/operator/merge-completion-pr.sh 124 TASK-XXXX chore/complete-TASK-XXXX

## Implementation approach

1. Extend `tools/forge-validator/src/cli.mjs`.
2. Add route mappings for the four new PR operator commands.
3. Keep the current `resolveCommand` model if possible.
4. Add any small argument normalization only if needed to produce the script-compatible argument order.
5. Update help output with the new command examples.
6. Add tests in `tools/forge-validator/test/cli.test.mjs`.
7. Preserve existing behavior for:
   - `forge pr status`;
   - `forge pr watch`;
   - `forge next`;
   - `forge task check`;
   - direct existing script usage.

## Test plan

Focused tests:

    pnpm -C tools/forge-validator exec node --test ./test/cli.test.mjs

Full verification:

    pnpm -C tools/forge-validator verify

Test coverage should include:

- command resolution for all four new commands;
- optional pnpm-style separator handling;
- argument forwarding in script-compatible order;
- help output includes the new commands;
- existing `pr status` and `pr watch` tests still pass.

## Safety rules

The task must not modify the operator scripts. The scripts are protected files for this task because they already contain the remote-action safety behavior.

The CLI layer must not silently create, merge, or mutate anything through status/watch/read-only commands. Remote operations should happen only when the operator invokes one of the explicit create/merge commands.

## Risks

The main risk is argument-order mismatch between the new Forge commands and the existing shell scripts. Tests should assert the delegated script path and exact forwarded argument order.

The second risk is making command names too clever or compact. This should be avoided; explicit command names are safer for remote operations.

## Acceptance mapping

- AC-01 through AC-04 are satisfied by route/delegation support.
- AC-05 is satisfied by help updates.
- AC-06 and AC-07 are satisfied by CLI tests.
- AC-08 is satisfied by keeping protected operator scripts untouched.
- AC-09 is satisfied by existing tests remaining green.
- AC-10 is satisfied by full Forge verification passing.

## Outcome

Plan approved for Builder implementation.
