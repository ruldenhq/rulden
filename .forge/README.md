# Rulden v1 Repository Contract

`.forge` contains the machine-facing version-1 repository contract used by Rulden.

The product and CLI are named Rulden. The `.forge` directory name remains as an intentional compatibility namespace so existing repositories, workflow references, task contracts, artifact paths, and historical evidence continue to work unchanged.

Do not interpret `.forge` as the current public product name. Any future namespace migration requires a separate compatibility design, migration path, and approved task.

## Contract layout

- `.forge/project.yaml` defines project document paths and reproducible commands.
- `.forge/workflows/` defines lifecycle stage order and approval gates.
- `.forge/roles/` defines role-specific responsibilities and handoff boundaries.
- `.forge/prompts/` contains role prompt templates.
- `.forge/tasks/` contains task contracts and the inactive task template.
- `.forge/artifacts/` contains repository-tracked Planner, Builder, Tester, and Reviewer evidence.

`docs/TASKS.md` is the human-readable task board. Task YAML is the source of task status, scope, allowed files, protected files, acceptance criteria, and required checks. Artifact files are stage handoffs. Git history and pull requests form delivery history.

A `null` command in `.forge/project.yaml` means that command is not configured. Agents must not guess or invent a replacement.

The local validator lives in `tools/forge-validator`. It checks the current v1 project, workflow, role, task, artifact, outcome-chain, and supported retry-chain contracts.

`.github/workflows/forge-contracts.yml` runs repository verification for pull requests targeting `main` and pushes to `main`.

Formal external schemas, autonomous orchestration, broader retry policies, automatic lifecycle transitions, and namespace migration remain outside the v1 contract unless introduced by separate approved tasks.
