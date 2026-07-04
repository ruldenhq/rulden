---
schema_version: 1
task_id: TASK-0030
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts: []
---

# TASK-0030 Plan — Prompt Generator for Forge Roles

## Summary

READY_FOR_APPROVAL.

TASK-0030 will add a local shell-based prompt generator that renders existing Forge prompt templates with task-specific values.

The goal is to reduce manual prompt copy/paste while preserving the current Forge workflow:

- task contracts stay authoritative
- prompt templates remain the source templates
- generated prompts print to stdout
- repository files are not modified by the generator
- PR creation, merges, task completion, and AI calls remain out of scope

## Planned Files

- `scripts/operator/prompt.sh`
- `docs/PROMPT_TEMPLATES.md`
- `docs/OPERATOR_SCRIPTS.md`

## Generator Design

The generator will be a local operator script:

    bash scripts/operator/prompt.sh ROLE TASK_ID [PR_NUMBER]

Supported roles:

- `planner`
- `builder`
- `tester`
- `reviewer`
- `recovery`
- `implementation-pr`
- `completion-pr`

The script will map each role to an existing template under:

    .forge/prompts/

For example:

- `builder` maps to `.forge/prompts/builder.md`
- `implementation-pr` maps to `.forge/prompts/implementation-pr.md`
- `completion-pr` maps to `.forge/prompts/completion-pr.md`

## Placeholder Substitution

The script will substitute:

- `{{TASK_ID}}`
- `{{TASK_TITLE}}`
- `{{REPO_PATH}}`
- `{{BRANCH_NAME}}`
- `{{PR_NUMBER}}`

`TASK_TITLE` will be read from:

    .forge/tasks/TASK_ID.yaml

`REPO_PATH` will be the repository root.

`BRANCH_NAME` will be the current Git branch.

`PR_NUMBER` will be optional. If omitted, the script can leave a readable placeholder such as `PR_NUMBER`.

## Behavior

The generator must:

- print the rendered prompt to stdout
- fail clearly for unknown roles
- fail clearly for invalid task IDs
- fail clearly when the selected template is missing
- fail clearly when the task contract is missing
- avoid modifying repository files
- avoid creating PRs
- avoid merging PRs
- avoid calling AI APIs
- avoid changing task state

## Documentation Plan

`docs/PROMPT_TEMPLATES.md` will explain:

- the generator purpose
- command syntax
- supported roles
- examples
- that output is copy-ready text
- that the generator does not mutate workflow state

`docs/OPERATOR_SCRIPTS.md` will list `scripts/operator/prompt.sh` as an operator helper and show usage examples.

## Testing Plan

Tester should verify:

- `scripts/operator/prompt.sh` exists
- `bash -n scripts/operator/prompt.sh` passes
- all supported roles render successfully
- rendered output substitutes `TASK_ID`
- rendered output substitutes `TASK_TITLE`
- rendered output substitutes `REPO_PATH`
- rendered output substitutes `BRANCH_NAME`
- optional `PR_NUMBER` substitution works
- unknown role fails clearly
- invalid task ID fails clearly
- missing template or task contract fails clearly where practical
- running the generator does not modify the working tree
- docs explain usage and supported roles
- Forge verify passes

## Out of Scope

This task does not:

- call OpenAI or ChatGPT APIs
- run an autonomous agent
- create PRs
- merge PRs
- complete tasks
- change validator behavior
- change GitHub Actions
- publish an npm package
- replace the existing `.forge/prompts` templates

## Expected Outcome

After TASK-0030, a user should be able to run:

    bash scripts/operator/prompt.sh builder TASK-0030

and receive a copy-ready Builder prompt with task-specific placeholders filled.

## Outcome

READY_FOR_APPROVAL
