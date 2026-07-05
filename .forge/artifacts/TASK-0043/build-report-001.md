---
schema_version: 1
task_id: TASK-0043
artifact_type: build_report
attempt: 1
producing_role: builder
outcome: READY_FOR_TEST
input_artifacts:
  - .forge/artifacts/TASK-0043/plan-001.md
---

# TASK-0043 Build Report — Add Forge PR checks watch command

## Summary

Implemented the read-only Forge PR checks watch command.

New command:

    node tools/forge-validator/src/cli.mjs pr watch -- --pr <number>

Help command:

    node tools/forge-validator/src/cli.mjs pr watch --help

## Files changed

- tools/forge-validator/src/pr-watch.mjs
- tools/forge-validator/src/cli.mjs
- tools/forge-validator/test/pr-watch.test.mjs
- tools/forge-validator/test/cli.test.mjs
- tools/forge-validator/package.json

## Implementation details

Added a new pr-watch.mjs module with argument parsing, help rendering, read-only GitHub CLI collection, final check JSON inspection, check normalization, check summary classification, Forge-style report rendering, and safe next recommended action rendering.

The command uses read-only GitHub CLI calls:

    gh pr view <pr> --json number,title,state,isDraft,mergeable,headRefName,baseRefName,url
    gh pr checks <pr> --watch
    gh pr checks <pr> --json name,state,bucket,link

No local files, branches, PRs, releases, or remote state are mutated by the command.

## Test coverage

Added unit coverage for parser, classifier, renderer, simulated GitHub CLI failures, CLI routing, and help dispatch.

## Validation run

Builder validation commands:

    node --check tools/forge-validator/src/cli.mjs
    node --check tools/forge-validator/src/pr-watch.mjs
    node tools/forge-validator/src/cli.mjs pr watch --help
    node --test ./test/pr-watch.test.mjs ./test/cli.test.mjs
    pnpm -C tools/forge-validator test
    pnpm -C tools/forge-validator verify

All passed before this report was produced.

## Notes for Tester

A live smoke against a real open PR may be useful if one exists during Tester phase, but deterministic unit tests do not depend on GitHub network behavior.
