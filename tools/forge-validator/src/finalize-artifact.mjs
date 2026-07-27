import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  validateArtifactBody,
} from './artifact-body.mjs';

import {
  validateTaskId,
} from './scaffold-artifact.mjs';
import {
  canonicalArtifactTypeSelectors,
  legacyArtifactTypeAliases,
  resolveArtifactType,
} from './artifact-types.mjs';
import { validateRepository } from './validate.mjs';

import {
  CLI_EXIT_FAILURE,
  CLI_EXIT_SUCCESS,
  isExplicitHelp,
  missingRequiredArgument,
  writeHelp,
} from './cli-usage.mjs';

const srcDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRepositoryRoot = path.resolve(srcDir, '../../..');



function stripSeparator(argv) {
  return argv[0] === '--' ? argv.slice(1) : argv;
}

function readFlagValue(args, index, flag) {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for ${flag}.`);
  }

  return args[index + 1];
}

export function renderHelp() {
  return [
    'Rulden Artifact Finalize',
    '',
    'Usage:',
    '  rulden artifact finalize -- --id TASK-XXXX --type TYPE --attempt N',
    '  rulden artifact finalize -- --id TASK-XXXX --type TYPE --attempt N --body-file PATH',
    '',
    'Canonical types:',
    ...canonicalArtifactTypeSelectors.map(
      (type) => `  ${type}`,
    ),
    '',
    `Legacy aliases: ${legacyArtifactTypeAliases.join(', ')}`,
    '',
    'Behavior:',
    '  Without --body-file, validates the existing artifact without writing.',
    '  With --body-file, replaces only the Markdown body.',
    '  The YAML front matter bytes are preserved.',
    '  PATH is absolute or relative to the repository root.',
  ].join('\n');
}

export function parseArgs(argv = process.argv.slice(2)) {
  const args = stripSeparator(argv);

  if (isExplicitHelp(args)) {
    return {
      help: true,
    };
  }

  const result = {
    help: false,
    taskId: undefined,
    type: undefined,
    attempt: undefined,
    bodyFile: undefined,
  };

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === '--id') {
      result.taskId = readFlagValue(args, index, '--id');
      index += 1;
      continue;
    }

    if (argument === '--type') {
      result.type = readFlagValue(args, index, '--type');
      index += 1;
      continue;
    }

    if (argument === '--attempt') {
      result.attempt = readFlagValue(args, index, '--attempt');
      index += 1;
      continue;
    }

    if (argument === '--body-file') {
      result.bodyFile = readFlagValue(args, index, '--body-file');
      index += 1;
      continue;
    }

    throw new Error(`Unknown argument: ${argument}`);
  }

  if (!result.taskId) {
    throw new Error(
      missingRequiredArgument('--id'),
    );
  }

  if (!result.type) {
    throw new Error(
      missingRequiredArgument('--type'),
    );
  }

  if (!result.attempt) {
    throw new Error(
      missingRequiredArgument('--attempt'),
    );
  }

  return result;
}

export function validateFinalizeType(type) {
  return resolveArtifactType(type).canonicalSelector;
}

export function validateAttempt(attempt) {
  const text = String(attempt ?? '');

  if (!/^[1-9]\d*$/.test(text)) {
    throw new Error('Artifact attempt must be a positive integer.');
  }

  const numericAttempt = Number(text);

  if (!Number.isSafeInteger(numericAttempt) || numericAttempt > 999) {
    throw new Error('Artifact attempt must be an integer between 1 and 999.');
  }

  return numericAttempt;
}

export function artifactPathFor({
  taskId,
  type,
  attempt,
}) {
  validateTaskId(taskId);
  validateFinalizeType(type);

  const numericAttempt = validateAttempt(attempt);
  const config = resolveArtifactType(type);

  const attemptText = String(numericAttempt).padStart(3, '0');

  return path.posix.join(
    '.forge',
    'artifacts',
    taskId,
    config.fileName.replace(/001\.md$/, `${attemptText}.md`),
  );
}

export function splitArtifactSource(source) {
  if (typeof source !== 'string') {
    throw new Error('Artifact source must be UTF-8 text.');
  }

  let newline;

  if (source.startsWith('---\r\n')) {
    newline = '\r\n';
  } else if (source.startsWith('---\n')) {
    newline = '\n';
  } else {
    throw new Error("Artifact must begin with YAML front matter delimiter '---'.");
  }

  const closingMarker = `${newline}---`;
  const closingIndex = source.indexOf(
    closingMarker,
    3 + newline.length,
  );

  if (closingIndex === -1) {
    throw new Error("Artifact front matter is missing closing delimiter '---'.");
  }

  const closingEnd = closingIndex + closingMarker.length;
  const remainder = source.slice(closingEnd);

  let body;

  if (remainder.startsWith(`${newline}${newline}`)) {
    body = remainder.slice(newline.length * 2);
  } else if (remainder.startsWith(newline)) {
    body = remainder.slice(newline.length);
  } else if (remainder.length === 0) {
    body = '';
  } else {
    throw new Error('Artifact body must begin on a new line after front matter.');
  }

  return {
    frontMatter: source.slice(0, closingEnd),
    body,
    newline,
  };
}

export function validateBodyText(
  body,
  {
    taskId,
    artifactType,
  } = {},
) {
  return validateArtifactBody({
    body,
    taskId,
    artifactType,
  });
}

export function normalizeBody(
  body,
  newline = '\n',
  validationContext = {},
) {
  validateBodyText(body, validationContext);

  const normalizedNewlines = body.replace(/\r\n?/g, '\n');
  const withoutTrailingNewlines = normalizedNewlines.replace(/\n+$/g, '');

  return `${withoutTrailingNewlines.replace(/\n/g, newline)}${newline}`;
}

function artifactBodyContractError({
  artifactPath,
  body,
  taskId,
  artifactType,
}) {
  try {
    validateBodyText(body, {
      taskId,
      artifactType,
    });

    return null;
  } catch (error) {
    return `Contract error in ${artifactPath}: ${error.message}`;
  }
}

function validationError(phase, validation) {
  const errors = Array.isArray(validation?.errors)
    ? validation.errors
    : ['Canonical validator returned an invalid result.'];

  return new Error(
    [
      `${phase} failed with ${errors.length} error(s):`,
      ...errors.map((error) => `- ${error}`),
    ].join('\n'),
  );
}

async function requireValidRepository({
  repositoryRoot,
  validateRepositoryFn,
  phase,
  allowedErrors = [],
}) {
  const validation = await validateRepositoryFn(repositoryRoot);

  if (validation?.ok) {
    return;
  }

  const errors = Array.isArray(validation?.errors)
    ? validation.errors
    : null;

  const allowedErrorSet = new Set(allowedErrors);

  if (
    errors
    && errors.length > 0
    && errors.every((error) => allowedErrorSet.has(error))
  ) {
    return;
  }

  throw validationError(phase, validation);
}

async function readTargetArtifact({
  repositoryRoot,
  relativeArtifactPath,
  readFileFn,
}) {
  const absoluteArtifactPath = path.resolve(
    repositoryRoot,
    relativeArtifactPath,
  );

  let source;

  try {
    source = await readFileFn(absoluteArtifactPath, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT') {
      throw new Error(`Artifact does not exist: ${relativeArtifactPath}`);
    }

    throw error;
  }

  return {
    absoluteArtifactPath,
    source,
  };
}

async function readBodyFile({
  repositoryRoot,
  bodyFile,
  readFileFn,
  statFn,
}) {
  const absoluteBodyPath = path.isAbsolute(bodyFile)
    ? bodyFile
    : path.resolve(repositoryRoot, bodyFile);

  let bodyStat;

  try {
    bodyStat = await statFn(absoluteBodyPath);
  } catch (error) {
    if (error?.code === 'ENOENT') {
      throw new Error(`Body file does not exist: ${bodyFile}`);
    }

    throw error;
  }

  if (!bodyStat.isFile()) {
    throw new Error(`Body path is not a regular file: ${bodyFile}`);
  }

  return readFileFn(absoluteBodyPath, 'utf8');
}

export async function finalizeArtifact({
  repositoryRoot = defaultRepositoryRoot,
  taskId,
  type,
  attempt,
  bodyFile,
  readFileFn = fs.readFile,
  writeFileFn = fs.writeFile,
  rollbackWriteFileFn = writeFileFn,
  statFn = fs.stat,
  validateRepositoryFn = validateRepository,
} = {}) {
  validateTaskId(taskId);
  validateFinalizeType(type);

  const numericAttempt = validateAttempt(attempt);
  const artifactType =
    resolveArtifactType(type).artifactType;

  const relativeArtifactPath = artifactPathFor({
    taskId,
    type,
    attempt: numericAttempt,
  });

  const {
    absoluteArtifactPath,
    source: originalSource,
  } = await readTargetArtifact({
    repositoryRoot,
    relativeArtifactPath,
    readFileFn,
  });

  const parsedArtifact = splitArtifactSource(originalSource);

  if (!bodyFile) {
    validateBodyText(parsedArtifact.body, {
      taskId,
      artifactType,
    });

    await requireValidRepository({
      repositoryRoot,
      validateRepositoryFn,
      phase: 'Artifact finalization validation',
    });

    return {
      taskId,
      type,
      attempt: numericAttempt,
      artifactPath: relativeArtifactPath,
      mode: 'validation',
      state: 'validated',
      changed: false,
    };
  }

  const body = await readBodyFile({
    repositoryRoot,
    bodyFile,
    readFileFn,
    statFn,
  });

  const normalizedBody = normalizeBody(
    body,
    parsedArtifact.newline,
    {
      taskId,
      artifactType,
    },
  );

  const candidateSource = [
    parsedArtifact.frontMatter,
    parsedArtifact.newline,
    parsedArtifact.newline,
    normalizedBody,
  ].join('');

  const allowedPreValidationError =
    artifactBodyContractError({
      artifactPath: relativeArtifactPath,
      body: parsedArtifact.body,
      taskId,
      artifactType,
    });

  await requireValidRepository({
    repositoryRoot,
    validateRepositoryFn,
    phase: 'Pre-finalization repository validation',
    allowedErrors: allowedPreValidationError
      ? [allowedPreValidationError]
      : [],
  });

  if (candidateSource === originalSource) {
    return {
      taskId,
      type,
      attempt: numericAttempt,
      artifactPath: relativeArtifactPath,
      mode: 'replacement',
      state: 'unchanged',
      changed: false,
    };
  }

  let writeAttempted = false;

  try {
    writeAttempted = true;

    await writeFileFn(
      absoluteArtifactPath,
      candidateSource,
      'utf8',
    );

    await requireValidRepository({
      repositoryRoot,
      validateRepositoryFn,
      phase: 'Post-finalization repository validation',
    });
  } catch (error) {
    if (!writeAttempted) {
      throw error;
    }

    try {
      await rollbackWriteFileFn(
        absoluteArtifactPath,
        originalSource,
        'utf8',
      );
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Artifact finalization failed and rollback could not restore the original artifact.',
      );
    }

    throw new Error(
      `Artifact finalization failed; original artifact was restored: ${error.message}`,
      {
        cause: error,
      },
    );
  }

  return {
    taskId,
    type,
    attempt: numericAttempt,
    artifactPath: relativeArtifactPath,
    mode: 'replacement',
    state: 'changed',
    changed: true,
  };
}

export function renderFinalizeResult(result) {
  const headline = result.state === 'changed'
    ? 'Rulden artifact body finalized.'
    : result.state === 'unchanged'
      ? 'Rulden artifact finalization already satisfied.'
      : 'Rulden artifact validation passed.';

  return [
    headline,
    '',
    `Task: ${result.taskId}`,
    `Type: ${result.type}`,
    `Attempt: ${result.attempt}`,
    `Artifact: ${result.artifactPath}`,
    `Mode: ${result.mode}`,
    `State: ${result.state}`,
    `Changed: ${result.changed ? 'yes' : 'no'}`,
  ].join('\n');
}

export async function main(
  argv = process.argv.slice(2),
) {
  const args = parseArgs(argv);

  if (args.help) {
    return writeHelp(renderHelp());
  }

  const result = await finalizeArtifact(args);
  console.log(renderFinalizeResult(result));

  return CLI_EXIT_SUCCESS;
}

function isDirectExecution() {
  if (!process.argv[1]) {
    return false;
  }

  return import.meta.url === pathToFileURL(
    path.resolve(process.argv[1]),
  ).href;
}

if (isDirectExecution()) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = CLI_EXIT_FAILURE;
  });
}
