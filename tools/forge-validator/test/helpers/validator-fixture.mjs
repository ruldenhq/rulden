import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const PROJECT_YAML = `schema_version: 1

documents:
  product_spec: docs/PRODUCT_SPEC.md
  tasks: docs/TASKS.md
  decisions: docs/DECISIONS.md
  agent_instructions: AGENTS.md

commands:
  install: pnpm install
  build: null
  typecheck: null
  test: node --test
  verify: node --test
`;

const FEATURE_WORKFLOW_YAML = `schema_version: 1

id: feature

task_statuses:
  - proposed
  - approved
  - in_progress
  - blocked
  - ready_for_pr
  - completed

stages:
  - id: plan
    actor: agent
    role_contract: .forge/roles/planner.md
    allowed_statuses:
      - proposed
    produces_artifact: plan
    on_complete:
      next: approve_plan
    on_blocked:
      status: blocked

  - id: approve_plan
    actor: human
    requires_artifacts:
      - plan
    on_approve:
      status: approved
      next: build
    on_reject:
      status: proposed
      next: plan

  - id: build
    actor: agent
    role_contract: .forge/roles/builder.md
    allowed_statuses:
      - approved
      - in_progress
    requires_artifacts:
      - plan
    sets_status: in_progress
    produces_artifact: build_report
    on_complete:
      next: test
    on_blocked:
      status: blocked

  - id: test
    actor: agent
    role_contract: .forge/roles/tester.md
    allowed_statuses:
      - in_progress
    requires_artifacts:
      - plan
      - build_report
    produces_artifact: test_report
    outcomes:
      PASS:
        next: review
      FAIL:
        next: build
      BLOCKED:
        status: blocked

  - id: review
    actor: agent
    role_contract: .forge/roles/reviewer.md
    allowed_statuses:
      - in_progress
    requires_artifacts:
      - plan
      - build_report
      - test_report
    produces_artifact: review_report
    outcomes:
      ACCEPT:
        next: approve_delivery
      REJECT:
        next: build
      BLOCKED:
        status: blocked

  - id: approve_delivery
    actor: human
    requires_artifacts:
      - review_report
    on_approve:
      status: ready_for_pr
    on_reject:
      status: in_progress
      next: build
`;

const TASK_TEMPLATE_YAML = `schema_version: 1

id: TASK-XXX
title: Replace with a concrete task title
status: proposed
workflow: .forge/workflows/feature.yaml

goal: Replace with one bounded outcome.

in_scope: []
out_of_scope: []

allowed_files: []
protected_files: []

acceptance_criteria:
  - id: AC-1
    description: Replace with a measurable result.

required_checks: []
`;

const PRODUCT_SPEC = `# Product Spec

Self-contained Forge Validator fixture.
`;

const TASK_BOARD = `# Tasks

## Now

- [ ] No active task.

## Next

- [ ] Define the next task.

## Later

- [ ] No later tasks.

## Completed

- [x] \`TASK-0004\` — Legacy retry fixture (\`completed\`, 2026-06-18).
- [x] \`TASK-0003\` — Artifact fixture (\`completed\`, 2026-06-17).
- [x] \`TASK-0002\` — Legacy fixture two (\`completed\`, 2026-06-16).
- [x] \`TASK-0001\` — Legacy fixture one (\`completed\`, 2026-06-16).
`;

const DECISIONS = `# Decisions

Fixture decisions.
`;

const AGENT_INSTRUCTIONS = `# Agent Workflow

Fixture instructions.
`;

const ROLE_CONTRACTS = {
  planner: `# Planner Role

Fixture planner contract.
`,
  builder: `# Builder Role

Fixture builder contract.
`,
  tester: `# Tester Role

Fixture tester contract.
`,
  reviewer: `# Reviewer Role

Fixture reviewer contract.
`,
};

function taskContract(taskId, title) {
  return `schema_version: 1

id: ${taskId}
title: ${title}
status: completed
workflow: .forge/workflows/feature.yaml

goal: Exercise self-contained validator fixtures.

in_scope: []
out_of_scope: []

allowed_files: []
protected_files: []

acceptance_criteria:
  - id: AC-1
    description: Fixture remains structurally valid.

required_checks: []
`;
}

function artifactContent({
  taskId,
  artifactType,
  attempt,
  producingRole,
  outcome,
  inputArtifacts,
}) {
  const lines = [
    '---',
    'schema_version: 1',
    `task_id: ${taskId}`,
    `artifact_type: ${artifactType}`,
    `attempt: ${attempt}`,
    `producing_role: ${producingRole}`,
    `outcome: ${outcome}`,
  ];

  if (inputArtifacts.length === 0) {
    lines.push('input_artifacts: []');
  } else {
    lines.push('input_artifacts:');
    for (const inputArtifact of inputArtifacts) {
      lines.push(`  - ${inputArtifact}`);
    }
  }

  lines.push('---', '', '# Fixture artifact', '');

  return lines.join('\n');
}

async function writeFixtureFile(fixtureRoot, relativePath, content) {
  const target = path.join(fixtureRoot, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, 'utf8');
}

async function writeBaselineTask0003(fixtureRoot) {
  const taskId = 'TASK-0003';
  const planPath = `.forge/artifacts/${taskId}/plan-002.md`;
  const buildPath = `.forge/artifacts/${taskId}/build-report-001.md`;
  const testPath = `.forge/artifacts/${taskId}/test-report-001.md`;

  await writeFixtureFile(
    fixtureRoot,
    planPath,
    artifactContent({
      taskId,
      artifactType: 'plan',
      attempt: 2,
      producingRole: 'planner',
      outcome: 'READY_FOR_APPROVAL',
      inputArtifacts: [],
    }),
  );

  await writeFixtureFile(
    fixtureRoot,
    buildPath,
    artifactContent({
      taskId,
      artifactType: 'build_report',
      attempt: 1,
      producingRole: 'builder',
      outcome: 'READY_FOR_TEST',
      inputArtifacts: [planPath],
    }),
  );

  await writeFixtureFile(
    fixtureRoot,
    testPath,
    artifactContent({
      taskId,
      artifactType: 'test_report',
      attempt: 1,
      producingRole: 'tester',
      outcome: 'PASS',
      inputArtifacts: [planPath, buildPath],
    }),
  );

  await writeFixtureFile(
    fixtureRoot,
    `.forge/artifacts/${taskId}/review-report-001.md`,
    artifactContent({
      taskId,
      artifactType: 'review_report',
      attempt: 1,
      producingRole: 'reviewer',
      outcome: 'ACCEPT',
      inputArtifacts: [planPath, buildPath, testPath],
    }),
  );
}

async function writeBaselineTask0004(fixtureRoot) {
  const taskId = 'TASK-0004';
  const planPath = `.forge/artifacts/${taskId}/plan-001.md`;
  const buildPath = `.forge/artifacts/${taskId}/build-report-001.md`;
  const testPath = `.forge/artifacts/${taskId}/test-report-002.md`;

  await writeFixtureFile(
    fixtureRoot,
    planPath,
    artifactContent({
      taskId,
      artifactType: 'plan',
      attempt: 1,
      producingRole: 'planner',
      outcome: 'READY_FOR_APPROVAL',
      inputArtifacts: [],
    }),
  );

  await writeFixtureFile(
    fixtureRoot,
    buildPath,
    artifactContent({
      taskId,
      artifactType: 'build_report',
      attempt: 1,
      producingRole: 'builder',
      outcome: 'READY_FOR_TEST',
      inputArtifacts: [planPath],
    }),
  );

  await writeFixtureFile(
    fixtureRoot,
    testPath,
    artifactContent({
      taskId,
      artifactType: 'test_report',
      attempt: 2,
      producingRole: 'tester',
      outcome: 'PASS',
      inputArtifacts: [planPath, buildPath],
    }),
  );

  await writeFixtureFile(
    fixtureRoot,
    `.forge/artifacts/${taskId}/review-report-001.md`,
    artifactContent({
      taskId,
      artifactType: 'review_report',
      attempt: 1,
      producingRole: 'reviewer',
      outcome: 'ACCEPT',
      inputArtifacts: [planPath, buildPath, testPath],
    }),
  );
}

export async function createValidatorFixture() {
  const fixtureRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), 'forge-validator-'),
  );

  const files = new Map([
    ['.forge/project.yaml', PROJECT_YAML],
    ['.forge/workflows/feature.yaml', FEATURE_WORKFLOW_YAML],
    ['.forge/tasks/task.template.yaml', TASK_TEMPLATE_YAML],
    ['.forge/roles/planner.md', ROLE_CONTRACTS.planner],
    ['.forge/roles/builder.md', ROLE_CONTRACTS.builder],
    ['.forge/roles/tester.md', ROLE_CONTRACTS.tester],
    ['.forge/roles/reviewer.md', ROLE_CONTRACTS.reviewer],
    [
      '.forge/prompts/planner.md',
      '# Planner {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    [
      '.forge/prompts/builder.md',
      '# Builder {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    [
      '.forge/prompts/tester.md',
      '# Tester {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    [
      '.forge/prompts/reviewer.md',
      '# Reviewer {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    [
      '.forge/prompts/recovery.md',
      '# Recovery {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    [
      '.forge/prompts/implementation-pr.md',
      '# Implementation PR {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    [
      '.forge/prompts/completion-pr.md',
      '# Completion PR {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
    ],
    ['docs/PRODUCT_SPEC.md', PRODUCT_SPEC],
    ['docs/TASKS.md', TASK_BOARD],
    ['docs/DECISIONS.md', DECISIONS],
    ['AGENTS.md', AGENT_INSTRUCTIONS],
    [
      '.forge/tasks/TASK-0001.yaml',
      taskContract('TASK-0001', 'Legacy fixture one'),
    ],
    [
      '.forge/tasks/TASK-0002.yaml',
      taskContract('TASK-0002', 'Legacy fixture two'),
    ],
    [
      '.forge/tasks/TASK-0003.yaml',
      taskContract('TASK-0003', 'Artifact fixture'),
    ],
    [
      '.forge/tasks/TASK-0004.yaml',
      taskContract('TASK-0004', 'Legacy retry fixture'),
    ],
  ]);

  for (const [relativePath, content] of files) {
    await writeFixtureFile(fixtureRoot, relativePath, content);
  }

  await writeBaselineTask0003(fixtureRoot);
  await writeBaselineTask0004(fixtureRoot);

  return fixtureRoot;
}
