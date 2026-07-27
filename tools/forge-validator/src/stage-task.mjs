import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRepository } from "./validate.mjs";

import {
  CLI_EXIT_FAILURE,
  CLI_EXIT_SUCCESS,
  isExplicitHelp,
  missingRequiredArgument,
  writeHelp,
} from './cli-usage.mjs';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultRepositoryRoot = path.resolve(packageDir, '../..');

export const stageTransitions = {
  planner: {
    fromStatus: 'proposed',
    toStatus: 'approved',
    fromNext: 'Run Planner',
    toNext: 'Run Builder',
  },
  builder: {
    fromStatus: 'approved',
    toStatus: 'in_progress',
    fromNext: 'Run Builder',
    toNext: 'Run Tester',
  },
  tester: {
    fromStatus: 'in_progress',
    toStatus: 'in_progress',
    fromNext: 'Run Tester',
    toNext: 'Run Reviewer',
  },
  reviewer: {
    fromStatus: 'in_progress',
    toStatus: 'ready_for_pr',
    fromNext: 'Run Reviewer',
    toNext: 'Prepare PR',
  },
};

export function renderHelp() {
  return [
    'Rulden Task Stage',
    '',
    'Usage:',
    '  rulden task stage --id TASK-XXXX --stage planner',
    '  rulden task stage --help',
    '',
    'Options:',
    '  --help, -h',
  ].join('\n');
}


export function parseArgs(argv = process.argv.slice(2)) {
  if (isExplicitHelp(argv)) {
    return {
      help: true,
    };
  }
  const args = {
    repositoryRoot: defaultRepositoryRoot,
    taskId: null,
    stage: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--') {
      continue;
    }

    if (arg === '--repo-root') {
      args.repositoryRoot = path.resolve(readValue(argv, index, arg));
      index += 1;
      continue;
    }

    if (arg.startsWith('--repo-root=')) {
      args.repositoryRoot = path.resolve(arg.slice('--repo-root='.length));
      continue;
    }

    if (arg === '--id') {
      args.taskId = readValue(argv, index, arg);
      index += 1;
      continue;
    }

    if (arg.startsWith('--id=')) {
      args.taskId = arg.slice('--id='.length);
      continue;
    }

    if (arg === '--stage') {
      args.stage = readValue(argv, index, arg);
      index += 1;
      continue;
    }

    if (arg.startsWith('--stage=')) {
      args.stage = arg.slice('--stage='.length);
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  if (!args.taskId) {
    throw new Error(
      missingRequiredArgument('--id'),
    );
  }

  return args;
}

function readValue(argv, index, flagName) {
  const value = argv[index + 1];

  if (!value || value.startsWith('--')) {
    throw new Error(`Missing value for ${flagName}`);
  }

  return value;
}

export function validateTaskId(taskId) {
  if (!/^TASK-\d{4}$/.test(taskId || '')) {
    throw new Error('Task ID must match TASK-0000 format.');
  }
}

export function validateStage(stage) {
  if (!Object.hasOwn(stageTransitions, stage || '')) {
    throw new Error(`Stage must be one of: ${Object.keys(stageTransitions).join(', ')}.`);
  }
}

function parseScalar(value) {
  const trimmed = value.trim();

  if (trimmed.startsWith('"')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1);
    }
  }

  return trimmed;
}

export function parseTaskContract(contractText) {
  const idMatch = contractText.match(/^id:\s*(.+)$/m);
  const titleMatch = contractText.match(/^title:\s*(.+)$/m);
  const statusMatch = contractText.match(/^status:\s*(.+)$/m);

  if (!idMatch) {
    throw new Error('Task contract is missing id.');
  }

  if (!titleMatch) {
    throw new Error('Task contract is missing title.');
  }

  if (!statusMatch) {
    throw new Error('Task contract is missing status.');
  }

  return {
    id: parseScalar(idMatch[1]),
    title: parseScalar(titleMatch[1]),
    status: parseScalar(statusMatch[1]),
  };
}


function countExactLine(markdown, expectedLine) {
  return markdown
    .split(/\r?\n/)
    .filter((line) => line === expectedLine)
    .length;
}

function stageTaskLine(taskId, title, status) {
  return `- [ ] \`${taskId}\` — ${title} (\`${status}\`).`;
}

function stageNextLine(taskId, label) {
  return label === "Prepare PR"
    ? `- [ ] Prepare PR for \`${taskId}\`.`
    : `- [ ] ${label} for \`${taskId}\`.`;
}

export function classifyStageRepositoryState(
  contractText,
  boardText,
  {
    taskId,
    stage,
  },
) {
  validateTaskId(taskId);
  validateStage(stage);

  const transition = stageTransitions[stage];
  const task = parseTaskContract(contractText);

  if (task.id !== taskId) {
    throw new Error(
      `Task contract id mismatch: expected ${taskId}, found ${task.id}.`,
    );
  }

  const sourceTaskLine = stageTaskLine(
    taskId,
    task.title,
    transition.fromStatus,
  );

  const targetTaskLine = stageTaskLine(
    taskId,
    task.title,
    transition.toStatus,
  );

  const sourceNextLine = stageNextLine(
    taskId,
    transition.fromNext,
  );

  const targetNextLine = stageNextLine(
    taskId,
    transition.toNext,
  );

  const expectedLines = [
    ...new Set([
      sourceTaskLine,
      targetTaskLine,
      sourceNextLine,
      targetNextLine,
    ]),
  ];

  const lineCounts = new Map(
    expectedLines.map((line) => [
      line,
      countExactLine(boardText, line),
    ]),
  );

  const duplicateLines = expectedLines.filter(
    (line) => lineCounts.get(line) > 1,
  );

  const sourceBoardMatches =
    lineCounts.get(sourceTaskLine) === 1
    && lineCounts.get(sourceNextLine) === 1
    && (
      targetTaskLine === sourceTaskLine
      || lineCounts.get(targetTaskLine) === 0
    )
    && lineCounts.get(targetNextLine) === 0;

  const targetBoardMatches =
    lineCounts.get(targetTaskLine) === 1
    && lineCounts.get(targetNextLine) === 1
    && (
      sourceTaskLine === targetTaskLine
      || lineCounts.get(sourceTaskLine) === 0
    )
    && lineCounts.get(sourceNextLine) === 0;

  const contractAtSource =
    task.status === transition.fromStatus;

  const contractAtTarget =
    task.status === transition.toStatus;

  if (!contractAtSource && !contractAtTarget) {
    throw new Error(
      `Task ${taskId} must be ${transition.fromStatus} before ${stage} transition.`,
    );
  }

  if (duplicateLines.length > 0) {
    throw new Error(
      [
        `Task ${taskId} is in a partial ${stage} transition state.`,
        `Duplicate lifecycle board entries were found: ${duplicateLines.join(" | ")}.`,
        `Recovery: reconcile .forge/tasks/${taskId}.yaml and docs/TASKS.md, remove duplicate lifecycle entries, preserve existing artifacts, run rulden verify, then rerun rulden task stage --id ${taskId} --stage ${stage}.`,
      ].join(" "),
    );
  }

  if (
    contractAtSource
    && sourceBoardMatches
    && !targetBoardMatches
  ) {
    return {
      mode: "apply",
      task,
      transition,
    };
  }

  if (
    contractAtTarget
    && targetBoardMatches
  ) {
    return {
      mode: "noop",
      task,
      transition,
    };
  }

  throw new Error(
    [
      `Task ${taskId} is in a partial ${stage} transition state.`,
      `Contract status is ${task.status}; source board match=${sourceBoardMatches}; target board match=${targetBoardMatches}.`,
      `Recovery: reconcile .forge/tasks/${taskId}.yaml and docs/TASKS.md so both represent either the ${transition.fromStatus}/${transition.fromNext} source state or the ${transition.toStatus}/${transition.toNext} target state, preserve existing artifacts, run rulden verify, then rerun rulden task stage --id ${taskId} --stage ${stage}.`,
    ].join(" "),
  );
}

export function stageTaskContract(contractText, { taskId, stage }) {
  validateTaskId(taskId);
  validateStage(stage);

  const transition = stageTransitions[stage];
  const task = parseTaskContract(contractText);

  if (task.id !== taskId) {
    throw new Error(`Task contract id mismatch: expected ${taskId}, found ${task.id}.`);
  }

  if (task.status !== transition.fromStatus) {
    throw new Error(
      `Task ${taskId} must be ${transition.fromStatus} before ${stage} transition.`,
    );
  }

  const nextContractText =
    transition.fromStatus === transition.toStatus
      ? contractText
      : contractText.replace(
          new RegExp(`^status:\\s*${transition.fromStatus}$`, 'm'),
          `status: ${transition.toStatus}`,
        );

  return {
    task,
    transition,
    contractText: nextContractText,
  };
}

export function stageTaskBoard(markdown, { taskId, title, stage }) {
  validateTaskId(taskId);
  validateStage(stage);

  const transition = stageTransitions[stage];

  const currentTaskLine = `- [ ] \`${taskId}\` — ${title} (\`${transition.fromStatus}\`).`;
  const nextTaskLine = `- [ ] \`${taskId}\` — ${title} (\`${transition.toStatus}\`).`;

  const currentNextLine =
    transition.fromNext === 'Prepare PR'
      ? `- [ ] Prepare PR for \`${taskId}\`.`
      : `- [ ] ${transition.fromNext} for \`${taskId}\`.`;

  const nextNextLine =
    transition.toNext === 'Prepare PR'
      ? `- [ ] Prepare PR for \`${taskId}\`.`
      : `- [ ] ${transition.toNext} for \`${taskId}\`.`;

  if (!markdown.includes(currentTaskLine)) {
    throw new Error(
      `docs/TASKS.md does not show ${taskId} as the active ${transition.fromStatus} task.`,
    );
  }

  if (!markdown.includes(currentNextLine)) {
    throw new Error(
      `docs/TASKS.md does not contain the expected ${transition.fromNext} next step for ${taskId}.`,
    );
  }

  return markdown.replace(currentTaskLine, nextTaskLine).replace(currentNextLine, nextNextLine);
}

export async function validateStageEvidence({
  repositoryRoot,
  taskId,
  stage,
  validateRepositoryFn = validateRepository,
} = {}) {
  if (stage !== "reviewer") {
    return null;
  }

  const relativeArtifactPath =
    `.forge/artifacts/${taskId}/review-report-001.md`;

  const artifactPath = path.join(
    repositoryRoot,
    relativeArtifactPath,
  );

  let artifactStat;

  try {
    artifactStat = await fs.stat(artifactPath);
  } catch (error) {
    if (error && error.code === "ENOENT") {
      throw new Error(
        `Reviewer transition requires review report: ${relativeArtifactPath}.`,
      );
    }

    throw error;
  }

  if (!artifactStat.isFile()) {
    throw new Error(
      `Reviewer transition requires a regular review report file: ${relativeArtifactPath}.`,
    );
  }

  const validation = await validateRepositoryFn(
    repositoryRoot,
  );

  if (
    !validation
    || typeof validation.ok !== "boolean"
    || !Array.isArray(validation.errors)
  ) {
    throw new Error(
      "Reviewer transition received an invalid repository-validation result.",
    );
  }

  if (!validation.ok) {
    const artifactErrors = validation.errors.filter(
      (error) =>
        String(error).includes(relativeArtifactPath),
    );

    const diagnostics =
      artifactErrors.length > 0
        ? artifactErrors
        : validation.errors;

    throw new Error(
      [
        `Reviewer transition requires a structurally valid review report: ${relativeArtifactPath}.`,
        diagnostics.join(" | "),
      ].join(" "),
    );
  }

  return {
    artifactPath: relativeArtifactPath,
  };
}


export async function applyStageTransition({
  taskPath,
  boardPath,
  contractBefore,
  boardBefore,
  contractAfter,
  boardAfter,
  writeFile = fs.writeFile,
  rollbackWriteFile = fs.writeFile,
} = {}) {
  try {
    await writeFile(taskPath, contractAfter, 'utf8');
    await writeFile(boardPath, boardAfter, 'utf8');
  } catch (error) {
    const rollbackErrors = [];

    for (
      const [targetPath, originalText]
      of [
        [taskPath, contractBefore],
        [boardPath, boardBefore],
      ]
    ) {
      try {
        await rollbackWriteFile(
          targetPath,
          originalText,
          'utf8',
        );
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError);
      }
    }

    if (rollbackErrors.length > 0) {
      throw new AggregateError(
        [error, ...rollbackErrors],
        'Task stage transition failed and rollback could not fully restore repository state.',
      );
    }

    throw new Error(
      `Task stage transition failed; original repository state was restored: ${error.message}`,
      { cause: error },
    );
  }
}

export async function stageTask({
  repositoryRoot = defaultRepositoryRoot,
  taskId,
  stage,
  writeFile = fs.writeFile,
  validateRepositoryFn = validateRepository,
} = {}) {
  validateTaskId(taskId);
  validateStage(stage);

  const taskPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    `${taskId}.yaml`,
  );

  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  let contractText;

  try {
    contractText = await fs.readFile(
      taskPath,
      "utf8",
    );
  } catch (error) {
    if (error && error.code === "ENOENT") {
      throw new Error(
        `Task contract does not exist: ${path.relative(repositoryRoot, taskPath)}`,
      );
    }

    throw error;
  }

  const boardText = await fs.readFile(
    boardPath,
    "utf8",
  );

  const repositoryState =
    classifyStageRepositoryState(
      contractText,
      boardText,
      {
        taskId,
        stage,
      },
    );

  try {
    await validateStageEvidence({
      repositoryRoot,
      taskId,
      stage,
      validateRepositoryFn,
    });
  } catch (error) {
    if (repositoryState.mode === "noop") {
      throw new Error(
        [
          `Task ${taskId} already records the ${stage} target state, but required evidence is incomplete or invalid.`,
          `Recovery: create or repair the required append-only evidence, run rulden verify, then rerun rulden task stage --id ${taskId} --stage ${stage}.`,
          `Original diagnostic: ${error.message}`,
        ].join(" "),
        { cause: error },
      );
    }

    throw error;
  }

  if (repositoryState.mode === "noop") {
    return {
      taskId,
      title: repositoryState.task.title,
      stage,
      fromStatus:
        repositoryState.transition.toStatus,
      toStatus:
        repositoryState.transition.toStatus,
      taskPath: path.relative(
        repositoryRoot,
        taskPath,
      ),
      boardPath: path.relative(
        repositoryRoot,
        boardPath,
      ),
      changed: false,
      alreadySatisfied: true,
    };
  }

  const stagedContract = stageTaskContract(
    contractText,
    {
      taskId,
      stage,
    },
  );

  const stagedBoard = stageTaskBoard(
    boardText,
    {
      taskId,
      title: stagedContract.task.title,
      stage,
    },
  );

  await applyStageTransition({
    taskPath,
    boardPath,
    contractBefore: contractText,
    boardBefore: boardText,
    contractAfter: stagedContract.contractText,
    boardAfter: stagedBoard,
    writeFile,
  });

  return {
    taskId,
    title: stagedContract.task.title,
    stage,
    fromStatus:
      stagedContract.transition.fromStatus,
    toStatus:
      stagedContract.transition.toStatus,
    taskPath: path.relative(
      repositoryRoot,
      taskPath,
    ),
    boardPath: path.relative(
      repositoryRoot,
      boardPath,
    ),
    changed: true,
    alreadySatisfied: false,
  };
}


export function renderStageResult(result) {
  if (result.alreadySatisfied) {
    return [
      "Rulden task stage already satisfied.",
      "",
      `Task: ${result.taskId}`,
      `Title: ${result.title}`,
      `Stage: ${result.stage}`,
      `Status: ${result.toStatus} (no changes)`,
      `Task contract: ${result.taskPath}`,
      `Task board: ${result.boardPath}`,
    ].join("\n");
  }

  return [
    "Rulden task stage transitioned.",
    "",
    `Task: ${result.taskId}`,
    `Title: ${result.title}`,
    `Stage: ${result.stage}`,
    `Status: ${result.fromStatus} -> ${result.toStatus}`,
    `Task contract: ${result.taskPath}`,
    `Task board: ${result.boardPath}`,
  ].join("\n");
}


export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);

  if (args.help) {
    return writeHelp(renderHelp());
  }

  const result = await stageTask(args);
  console.log(renderStageResult(result));

  return CLI_EXIT_SUCCESS;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = CLI_EXIT_FAILURE;
  });
}
