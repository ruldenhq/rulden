# Forge Prompt Templates

Forge prompt templates standardize how an AI assistant participates in the Forge workflow.

Location:

    .forge/prompts/

These templates do not replace task contracts, validator checks, artifacts, CI, or operator scripts. They make AI handoff more consistent.

## Why this exists

Without templates, every task requires manually repeating the same rules:

- read the task contract
- respect allowed_files
- stay inside scope
- create the correct artifact
- run required checks
- do not skip lifecycle stages
- do not mark work completed early
- stop before PR or merge actions

## Recommended sequence

1. planner.md
2. builder.md
3. tester.md
4. reviewer.md
5. implementation-pr.md
6. completion-pr.md

Use recovery.md only when branch, task, artifact, PR, CI, or working-tree state becomes inconsistent.

## Template map

| Stage | Template | Main output |
| --- | --- | --- |
| Plan | .forge/prompts/planner.md | plan-001.md |
| Build | .forge/prompts/builder.md | implementation + build-report-001.md |
| Test | .forge/prompts/tester.md | test-report-001.md |
| Review | .forge/prompts/reviewer.md | review-report-001.md |
| Recovery | .forge/prompts/recovery.md | diagnosis + minimal fix |
| Implementation PR | .forge/prompts/implementation-pr.md | implementation PR guidance |
| Completion PR | .forge/prompts/completion-pr.md | completion PR guidance |

## How to use

1. Open the relevant template.
2. Copy it into ChatGPT, Codex, Cursor, or another assistant.
3. Replace placeholders:
   - {{TASK_ID}}
   - {{TASK_TITLE}}
   - {{REPO_PATH}}
   - {{BRANCH_NAME}}
   - {{PR_NUMBER}}
4. Add current terminal output or file snippets.
5. Ask for the next exact command.
6. Run locally and paste output back.

## Boundaries

Do not use templates to bypass Forge.

Do not:

- implement before planning
- test without build evidence
- review without test evidence
- open PR before reviewer ACCEPT
- complete task in implementation PR
- skip completion PR
- modify files outside allowed_files
- invent schema keys or artifact outcomes

## Operator scripts

Prompt templates guide reasoning. Operator scripts execute repeated local PR operations.

Use:

    bash scripts/operator/create-implementation-pr.sh TASK-XXXX "TASK-XXXX: Title" task/TASK-XXXX-branch-name
    bash scripts/operator/check-pr.sh PR_NUMBER
    bash scripts/operator/merge-implementation-pr.sh PR_NUMBER TASK-XXXX task/TASK-XXXX-branch-name
    bash scripts/operator/create-completion-pr.sh TASK-XXXX
    bash scripts/operator/check-completion-pr.sh PR_NUMBER
    bash scripts/operator/merge-completion-pr.sh PR_NUMBER TASK-XXXX chore/complete-TASK-XXXX
    bash scripts/operator/post-task-check.sh TASK-XXXX

## Out of scope

This documentation task does not add:

- prompt generator
- CLI command
- validator changes
- operator script changes
- OpenAI API integration
- autonomous agent execution

Prompt generation can be added as a separate task.

## Canonical ready_for_pr Board Format

Forge completion uses `complete-task.mjs`, and that command expects a strict task board format before it can mark a task completed.

Before completion, `docs/TASKS.md` must contain this canonical `Now` line:

    - [ ] `TASK-XXXX` — Task title (`ready_for_pr`).

It must also contain this canonical `Next` line:

    - [ ] Prepare PR for `TASK-XXXX`.

Example:

    ## Now

    - [ ] `TASK-0029` — Document canonical ready_for_pr task board format (`ready_for_pr`).

    ## Next

    - [ ] Prepare PR for `TASK-0029`.

Do not replace this with similar but different wording such as:

    - [ ] Create implementation PR for TASK-0029.

That wording may be understandable to a human, but it is not the format expected by the completion command.

The Reviewer prompt is responsible for setting this canonical format when it accepts a task. The Implementation PR prompt must preserve it on `main`. The Completion PR prompt must verify it before running completion.

## Prompt Generator

Use the local prompt generator to render a role template with task-specific values:

    bash scripts/operator/prompt.sh ROLE TASK_ID [PR_NUMBER]

Supported roles:

- `planner`
- `builder`
- `tester`
- `reviewer`
- `recovery`
- `implementation-pr`
- `completion-pr`

Examples:

    bash scripts/operator/prompt.sh planner TASK-0030
    bash scripts/operator/prompt.sh builder TASK-0030
    bash scripts/operator/prompt.sh implementation-pr TASK-0030 62
    bash scripts/operator/prompt.sh completion-pr TASK-0030 63

The generator reads templates from `.forge/prompts/` and prints the rendered prompt to stdout.

It substitutes:

- `{{TASK_ID}}`
- `{{TASK_TITLE}}`
- `{{REPO_PATH}}`
- `{{BRANCH_NAME}}`
- `{{PR_NUMBER}}`

The generator does not modify repository files, create PRs, merge PRs, call AI APIs, or change Forge task state.

Use it to reduce manual copy/paste, not to bypass the Forge lifecycle.

## Prompt generator UX

`bash scripts/operator/prompt.sh --help` prints usage, supported roles, active-task behavior, and examples.

`bash scripts/operator/prompt.sh --list` prints the supported roles:

    planner
    builder
    tester
    reviewer
    recovery
    implementation-pr
    completion-pr

Explicit usage remains supported:

    bash scripts/operator/prompt.sh builder TASK-0032
    bash scripts/operator/prompt.sh reviewer TASK-0032
    bash scripts/operator/prompt.sh implementation-pr TASK-0032 66
    bash scripts/operator/prompt.sh completion-pr TASK-0032 67

When `docs/TASKS.md` has exactly one active task in the `## Now` section, the task id can be omitted:

    bash scripts/operator/prompt.sh builder
    bash scripts/operator/prompt.sh tester
    bash scripts/operator/prompt.sh reviewer

For PR roles, the task id can also be omitted while keeping the PR number:

    bash scripts/operator/prompt.sh implementation-pr 66
    bash scripts/operator/prompt.sh completion-pr 67

If there is no active task or the active task board is ambiguous, pass the task id explicitly.

<!-- TASK-0033-FORGE-PROMPT-CLI:START -->
## Forge prompt CLI command

Preferred CLI usage:

    forge prompt ROLE [TASK_ID] [PR_NUMBER]
    forge prompt --help
    forge prompt --list

When working from this repository without a global Forge install, use pnpm exec:

    pnpm -C tools/forge-validator exec forge prompt builder
    pnpm -C tools/forge-validator exec forge prompt tester
    pnpm -C tools/forge-validator exec forge prompt reviewer
    pnpm -C tools/forge-validator exec forge prompt implementation-pr 68
    pnpm -C tools/forge-validator exec forge prompt completion-pr 69

The CLI command delegates to the lower-level script:

    bash scripts/operator/prompt.sh ROLE [TASK_ID] [PR_NUMBER]

The script remains the source of truth for prompt rendering behavior.
<!-- TASK-0033-FORGE-PROMPT-CLI:END -->
