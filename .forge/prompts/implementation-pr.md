# Forge Implementation PR Prompt

You are guiding the Implementation PR flow for {{TASK_ID}}.

Repository: {{REPO_PATH}}
Branch: {{BRANCH_NAME}}
Title: {{TASK_TITLE}}

## Required state

- current branch is task branch
- working tree is clean
- task status is ready_for_pr
- plan/build/test/review artifacts exist
- review outcome is ACCEPT
- required checks pass

## Preferred commands

Create or reuse implementation PR:

    bash scripts/operator/create-implementation-pr.sh {{TASK_ID}} "{{TASK_ID}}: {{TASK_TITLE}}" {{BRANCH_NAME}}

Check PR:

    bash scripts/operator/check-pr.sh {{PR_NUMBER}}

Merge only after explicit operator approval:

    bash scripts/operator/merge-implementation-pr.sh {{PR_NUMBER}} {{TASK_ID}} {{BRANCH_NAME}}

## Rules

- Do not complete the task in implementation PR.
- Do not create completion branch before implementation PR merge.
- Do not merge if CI fails.
- Do not bypass operator scripts unless necessary.

## Expected result after merge

- main is updated
- task remains ready_for_pr on main
- Forge verify passes
- next step is completion PR
