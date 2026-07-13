import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  parseArgs,
  stageTask,
  stageTaskBoard,
  stageTaskContract,
  stageTransitions,
  validateStage,
  validateTaskId,
} from '../src/stage-task.mjs';

async function makeFixture({
  taskId = 'TASK-9999',
  title = 'Fixture task',
  status = 'proposed',
  boardStatus = status,
  nextLine = '- [ ] Run Planner for `TASK-9999`.',
  reviewReport = false,
} = {}) {
  const repositoryRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'forge-stage-task-'));
  const taskDir = path.join(repositoryRoot, '.forge', 'tasks');
  const docsDir = path.join(repositoryRoot, 'docs');

  await fs.mkdir(taskDir, { recursive: true });
  await fs.mkdir(docsDir, { recursive: true });

  await fs.writeFile(
    path.join(taskDir, `${taskId}.yaml`),
    [
      'schema_version: 1',
      '',
      `id: ${taskId}`,
      `title: ${title}`,
      `status: ${status}`,
      'workflow: .forge/workflows/feature.yaml',
      '',
    ].join('\n'),
    'utf8',
  );

  await fs.writeFile(
    path.join(docsDir, 'TASKS.md'),
    [
      '# Tasks',
      '',
      '## Now',
      '',
      `- [ ] \`${taskId}\` — ${title} (\`${boardStatus}\`).`,
      '',
      '## Next',
      '',
      nextLine,
      '',
      '## Later',
      '',
      '- [ ] No later tasks.',
      '',
      '## Completed',
      '',
      '- [x] `TASK-0001` — Old task (`completed`, 2026-06-16).',
      '',
    ].join('\n'),
    'utf8',
  );

  if (reviewReport) {
    const artifactDir = path.join(
      repositoryRoot,
      '.forge',
      'artifacts',
      taskId,
    );

    await fs.mkdir(artifactDir, { recursive: true });
    await fs.writeFile(
      path.join(artifactDir, 'review-report-001.md'),
      'review fixture\n',
      'utf8',
    );
  }

  return repositoryRoot;
}

function nextLine(taskId, label) {
  if (label === 'Prepare PR') {
    return `- [ ] Prepare PR for \`${taskId}\`.`;
  }

  return `- [ ] ${label} for \`${taskId}\`.`;
}

test('parseArgs accepts direct arguments', () => {
  const args = parseArgs(['--id', 'TASK-0014', '--stage', 'planner']);

  assert.equal(args.taskId, 'TASK-0014');
  assert.equal(args.stage, 'planner');
});

test('parseArgs accepts pnpm separator arguments', () => {
  const args = parseArgs(['--', '--id', 'TASK-0014', '--stage', 'builder']);

  assert.equal(args.taskId, 'TASK-0014');
  assert.equal(args.stage, 'builder');
});

test('parseArgs rejects unknown arguments', () => {
  assert.throws(() => parseArgs(['--wat']), /Unknown argument: --wat/);
});

test('validateTaskId accepts TASK-0000 format', () => {
  assert.doesNotThrow(() => validateTaskId('TASK-0014'));
});

test('validateTaskId rejects invalid task ids', () => {
  assert.throws(() => validateTaskId('0014'), /Task ID must match TASK-0000 format/);
});

test('validateStage accepts known stages', () => {
  for (const stage of Object.keys(stageTransitions)) {
    assert.doesNotThrow(() => validateStage(stage));
  }
});

test('validateStage rejects unknown stages', () => {
  assert.throws(() => validateStage('deploy'), /Stage must be one of/);
});

test('stageTaskContract transitions planner status', () => {
  const source = [
    'schema_version: 1',
    '',
    'id: TASK-9999',
    'title: Fixture task',
    'status: proposed',
    '',
  ].join('\n');

  const result = stageTaskContract(source, {
    taskId: 'TASK-9999',
    stage: 'planner',
  });

  assert.equal(result.task.title, 'Fixture task');
  assert.match(result.contractText, /^status: approved$/m);
});

test('stageTaskContract keeps tester status in_progress', () => {
  const source = [
    'schema_version: 1',
    '',
    'id: TASK-9999',
    'title: Fixture task',
    'status: in_progress',
    '',
  ].join('\n');

  const result = stageTaskContract(source, {
    taskId: 'TASK-9999',
    stage: 'tester',
  });

  assert.match(result.contractText, /^status: in_progress$/m);
});

test('stageTaskContract rejects wrong current status', () => {
  const source = [
    'schema_version: 1',
    '',
    'id: TASK-9999',
    'title: Fixture task',
    'status: proposed',
    '',
  ].join('\n');

  assert.throws(
    () => stageTaskContract(source, { taskId: 'TASK-9999', stage: 'builder' }),
    /must be approved before builder transition/,
  );
});

test('stageTaskBoard transitions reviewer board to prepare PR', () => {
  const source = [
    '# Tasks',
    '',
    '## Now',
    '',
    '- [ ] `TASK-9999` — Fixture task (`in_progress`).',
    '',
    '## Next',
    '',
    '- [ ] Run Reviewer for `TASK-9999`.',
    '',
  ].join('\n');

  const result = stageTaskBoard(source, {
    taskId: 'TASK-9999',
    title: 'Fixture task',
    stage: 'reviewer',
  });

  assert.match(result, /- \[ \] `TASK-9999` — Fixture task \(`ready_for_pr`\)\./);
  assert.match(result, /- \[ \] Prepare PR for `TASK-9999`\./);
});

test('stageTaskBoard rejects board mismatch', () => {
  assert.throws(
    () =>
      stageTaskBoard('# Tasks\n', {
        taskId: 'TASK-9999',
        title: 'Fixture task',
        stage: 'planner',
      }),
    /does not show TASK-9999 as the active proposed task/,
  );
});

for (const [stage, transition] of Object.entries(stageTransitions)) {
  test(`stageTask applies ${stage} transition`, async () => {
    const repositoryRoot = await makeFixture({
      status: transition.fromStatus,
      boardStatus: transition.fromStatus,
      nextLine: nextLine('TASK-9999', transition.fromNext),
      reviewReport: stage === 'reviewer',
    });

    const result = await stageTask({
      repositoryRoot,
      taskId: "TASK-9999",
      stage,
      validateRepositoryFn: async () => ({
        ok: true,
        errors: [],
      }),
    });

    const contract = await fs.readFile(
      path.join(repositoryRoot, '.forge', 'tasks', 'TASK-9999.yaml'),
      'utf8',
    );

    const board = await fs.readFile(path.join(repositoryRoot, 'docs', 'TASKS.md'), 'utf8');

    assert.equal(result.stage, stage);
    assert.match(contract, new RegExp(`^status:\\s*${transition.toStatus}$`, 'm'));
    assert.match(
      board,
      new RegExp(
        `- \\[ \\] \`TASK-9999\` — Fixture task \\(\`${transition.toStatus}\`\\)\\.`,
      ),
    );
    assert.match(board, new RegExp(nextLine('TASK-9999', transition.toNext).replaceAll('[', '\\[').replaceAll(']', '\\]')));
  });
}

test('stageTask rejects missing task contract', async () => {
  const repositoryRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'forge-stage-task-missing-'));

  await fs.mkdir(path.join(repositoryRoot, 'docs'), { recursive: true });
  await fs.writeFile(path.join(repositoryRoot, 'docs', 'TASKS.md'), '# Tasks\n', 'utf8');

  await assert.rejects(
    () => stageTask({ repositoryRoot, taskId: 'TASK-9999', stage: 'planner' }),
    /Task contract does not exist/,
  );
});

test('stageTask rejects board mismatch without updating contract', async () => {
  const repositoryRoot = await makeFixture({
    status: 'approved',
    boardStatus: 'proposed',
    nextLine: '- [ ] Run Builder for `TASK-9999`.',
  });

  await assert.rejects(
    () => stageTask({ repositoryRoot, taskId: 'TASK-9999', stage: 'builder' }),
    /partial builder transition state.*Recovery:/s,
  );

  const contract = await fs.readFile(
    path.join(repositoryRoot, '.forge', 'tasks', 'TASK-9999.yaml'),
    'utf8',
  );

  assert.match(contract, /^status: approved$/m);
});

test('stageTask rejects reviewer transition without review report and preserves repository state', async () => {
  const repositoryRoot = await makeFixture({
    status: 'in_progress',
    boardStatus: 'in_progress',
    nextLine: '- [ ] Run Reviewer for `TASK-9999`.',
  });

  const contractPath = path.join(
    repositoryRoot,
    '.forge',
    'tasks',
    'TASK-9999.yaml',
  );
  const boardPath = path.join(
    repositoryRoot,
    'docs',
    'TASKS.md',
  );

  const contractBefore = await fs.readFile(contractPath, 'utf8');
  const boardBefore = await fs.readFile(boardPath, 'utf8');

  await assert.rejects(
    () =>
      stageTask({
        repositoryRoot,
        taskId: 'TASK-9999',
        stage: 'reviewer',
      }),
    /review(?:-| )report-001\.md|review report/i,
  );

  const contractAfter = await fs.readFile(contractPath, 'utf8');
  const boardAfter = await fs.readFile(boardPath, 'utf8');

  assert.equal(
    contractAfter,
    contractBefore,
    'reviewer rejection must preserve task contract bytes',
  );
  assert.equal(
    boardAfter,
    boardBefore,
    'reviewer rejection must preserve task-board bytes',
  );
});

test('stageTask rolls back failed board write and succeeds on retry', async () => {
  const repositoryRoot = await makeFixture({
    status: 'approved',
    boardStatus: 'approved',
    nextLine: '- [ ] Run Builder for `TASK-9999`.',
  });

  const contractPath = path.join(
    repositoryRoot,
    '.forge',
    'tasks',
    'TASK-9999.yaml',
  );

  const boardPath = path.join(
    repositoryRoot,
    'docs',
    'TASKS.md',
  );

  const contractBefore = await fs.readFile(
    contractPath,
    'utf8',
  );

  const boardBefore = await fs.readFile(
    boardPath,
    'utf8',
  );

  let failBoardWrite = true;

  const writeFile = async (
    targetPath,
    text,
    encoding,
  ) => {
    if (
      targetPath === boardPath
      && failBoardWrite
    ) {
      failBoardWrite = false;
      throw new Error(
        'simulated board write failure',
      );
    }

    return fs.writeFile(
      targetPath,
      text,
      encoding,
    );
  };

  await assert.rejects(
    () =>
      stageTask({
        repositoryRoot,
        taskId: 'TASK-9999',
        stage: 'builder',
        writeFile,
      }),
    /original repository state was restored: simulated board write failure/,
  );

  assert.equal(
    await fs.readFile(contractPath, 'utf8'),
    contractBefore,
  );

  assert.equal(
    await fs.readFile(boardPath, 'utf8'),
    boardBefore,
  );

  const result = await stageTask({
    repositoryRoot,
    taskId: 'TASK-9999',
    stage: 'builder',
    writeFile,
  });

  assert.equal(result.fromStatus, 'approved');
  assert.equal(result.toStatus, 'in_progress');

  assert.match(
    await fs.readFile(contractPath, 'utf8'),
    /^status: in_progress$/m,
  );

  assert.match(
    await fs.readFile(boardPath, 'utf8'),
    /Run Tester for `TASK-9999`/,
  );
});

test("stageTask treats an already satisfied reviewer transition as an idempotent no-op", async () => {
  const repositoryRoot = await makeFixture({
    status: "ready_for_pr",
    boardStatus: "ready_for_pr",
    nextLine: "- [ ] Prepare PR for `TASK-9999`.",
    reviewReport: true,
  });

  const contractPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    "TASK-9999.yaml",
  );

  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  const contractBefore = await fs.readFile(
    contractPath,
    "utf8",
  );

  const boardBefore = await fs.readFile(
    boardPath,
    "utf8",
  );

  let writeCount = 0;

  const result = await stageTask({
    repositoryRoot,
    taskId: "TASK-9999",
    stage: "reviewer",
    writeFile: async () => {
      writeCount += 1;
      throw new Error(
        "idempotent retry must not write",
      );
    },
    validateRepositoryFn: async () => ({
      ok: true,
      errors: [],
    }),
  });

  assert.equal(result.changed, false);
  assert.equal(result.alreadySatisfied, true);
  assert.equal(result.fromStatus, "ready_for_pr");
  assert.equal(result.toStatus, "ready_for_pr");
  assert.equal(writeCount, 0);

  assert.equal(
    await fs.readFile(contractPath, "utf8"),
    contractBefore,
  );

  assert.equal(
    await fs.readFile(boardPath, "utf8"),
    boardBefore,
  );
});

test("stageTask diagnoses the historical target state without required review evidence", async () => {
  const repositoryRoot = await makeFixture({
    status: "ready_for_pr",
    boardStatus: "ready_for_pr",
    nextLine: "- [ ] Prepare PR for `TASK-9999`.",
  });

  const contractPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    "TASK-9999.yaml",
  );

  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  const contractBefore = await fs.readFile(
    contractPath,
    "utf8",
  );

  const boardBefore = await fs.readFile(
    boardPath,
    "utf8",
  );

  await assert.rejects(
    () =>
      stageTask({
        repositoryRoot,
        taskId: "TASK-9999",
        stage: "reviewer",
      }),
    /already records the reviewer target state.*Recovery:.*review-report-001\.md/s,
  );

  assert.equal(
    await fs.readFile(contractPath, "utf8"),
    contractBefore,
  );

  assert.equal(
    await fs.readFile(boardPath, "utf8"),
    boardBefore,
  );
});

test("stageTask diagnoses contract and board partial-transition disagreement", async () => {
  const repositoryRoot = await makeFixture({
    status: "ready_for_pr",
    boardStatus: "in_progress",
    nextLine: "- [ ] Run Reviewer for `TASK-9999`.",
    reviewReport: true,
  });

  const contractPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    "TASK-9999.yaml",
  );

  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  const contractBefore = await fs.readFile(
    contractPath,
    "utf8",
  );

  const boardBefore = await fs.readFile(
    boardPath,
    "utf8",
  );

  await assert.rejects(
    () =>
      stageTask({
        repositoryRoot,
        taskId: "TASK-9999",
        stage: "reviewer",
        validateRepositoryFn: async () => ({
          ok: true,
          errors: [],
        }),
      }),
    /partial reviewer transition state.*Recovery:/s,
  );

  assert.equal(
    await fs.readFile(contractPath, "utf8"),
    contractBefore,
  );

  assert.equal(
    await fs.readFile(boardPath, "utf8"),
    boardBefore,
  );
});

test("stageTask rejects a structurally invalid review report before mutation", async () => {
  const repositoryRoot = await makeFixture({
    status: "in_progress",
    boardStatus: "in_progress",
    nextLine: "- [ ] Run Reviewer for `TASK-9999`.",
    reviewReport: true,
  });

  const contractPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    "TASK-9999.yaml",
  );

  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  const contractBefore = await fs.readFile(
    contractPath,
    "utf8",
  );

  const boardBefore = await fs.readFile(
    boardPath,
    "utf8",
  );

  await assert.rejects(
    () =>
      stageTask({
        repositoryRoot,
        taskId: "TASK-9999",
        stage: "reviewer",
        validateRepositoryFn: async () => ({
          ok: false,
          errors: [
            "Contract error in .forge/artifacts/TASK-9999/review-report-001.md: artifact must start with YAML front matter.",
          ],
        }),
      }),
    /structurally valid review report.*front matter/s,
  );

  assert.equal(
    await fs.readFile(contractPath, "utf8"),
    contractBefore,
  );

  assert.equal(
    await fs.readFile(boardPath, "utf8"),
    boardBefore,
  );
});
