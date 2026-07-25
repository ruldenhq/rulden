import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  artifactPathFor,
  finalizeArtifact,
  parseArgs,
  renderFinalizeResult,
  splitArtifactSource,
  validateAttempt,
  validateBodyText,
  validateFinalizeType,
} from '../src/finalize-artifact.mjs';
import {
  artifactScaffoldPlaceholder,
} from '../src/scaffold-artifact.mjs';

const taskId = 'TASK-9999';
const artifactRelativePath =
  '.forge/artifacts/TASK-9999/plan-001.md';

const artifactFixtureMetadata = {
  plan: {
    artifactType: 'plan',
    producingRole: 'planner',
    outcome: 'READY_FOR_APPROVAL',
  },
  'build-report': {
    artifactType: 'build_report',
    producingRole: 'builder',
    outcome: 'READY_FOR_TEST',
  },
  'test-report': {
    artifactType: 'test_report',
    producingRole: 'tester',
    outcome: 'PASS',
  },
  'review-report': {
    artifactType: 'review_report',
    producingRole: 'reviewer',
    outcome: 'ACCEPT',
  },
};

function artifactSource({
  taskId: artifactTaskId = taskId,
  type = 'plan',
  attempt = 1,
  body = '# Final plan\n\nUseful evidence.\n',
} = {}) {
  const metadata = artifactFixtureMetadata[type];

  if (!metadata) {
    throw new Error(`Unsupported fixture artifact type: ${type}`);
  }

  return [
    '---',
    'schema_version: 1',
    `task_id: ${artifactTaskId}`,
    `artifact_type: ${metadata.artifactType}`,
    `attempt: ${attempt}`,
    `producing_role: ${metadata.producingRole}`,
    `outcome: ${metadata.outcome}`,
    'input_artifacts:',
    '  []',
    '---',
    '',
    body.replace(/\n+$/g, ''),
    '',
  ].join('\n');
}

async function makeFixture({
  taskId: fixtureTaskId = taskId,
  type = 'plan',
  attempt = 1,
  body = '# Final plan\n\nUseful evidence.\n',
} = {}) {
  const repositoryRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), 'forge-finalize-artifact-'),
  );

  const relativeArtifactPath = artifactPathFor({
    taskId: fixtureTaskId,
    type,
    attempt,
  });

  const artifactPath = path.join(
    repositoryRoot,
    relativeArtifactPath,
  );

  await fs.mkdir(path.dirname(artifactPath), {
    recursive: true,
  });

  await fs.writeFile(
    artifactPath,
    artifactSource({
      taskId: fixtureTaskId,
      type,
      attempt,
      body,
    }),
    'utf8',
  );

  return {
    repositoryRoot,
    artifactPath,
  };
}

async function writeBody(
  repositoryRoot,
  body,
  fileName = 'body.md',
) {
  const bodyPath = path.join(repositoryRoot, fileName);

  await fs.writeFile(bodyPath, body, 'utf8');

  return fileName;
}

function passingValidation() {
  return {
    ok: true,
    errors: [],
  };
}

test('parseArgs accepts direct replacement arguments', () => {
  assert.deepEqual(
    parseArgs([
      '--id',
      'TASK-9999',
      '--type',
      'plan',
      '--attempt',
      '1',
      '--body-file',
      'body.md',
    ]),
    {
      help: false,
      taskId: 'TASK-9999',
      type: 'plan',
      attempt: '1',
      bodyFile: 'body.md',
    },
  );
});

test('parseArgs accepts the optional separator', () => {
  const result = parseArgs([
    '--',
    '--id',
    'TASK-9999',
    '--type',
    'build-report',
    '--attempt',
    '2',
  ]);

  assert.equal(result.taskId, 'TASK-9999');
  assert.equal(result.type, 'build-report');
  assert.equal(result.attempt, '2');
  assert.equal(result.bodyFile, undefined);
});

test('parseArgs supports help', () => {
  assert.deepEqual(parseArgs(['--help']), {
    help: true,
  });
});

test('parseArgs rejects unknown arguments', () => {
  assert.throws(
    () => parseArgs(['--wat']),
    /Unknown argument: --wat/,
  );
});

test('validateFinalizeType accepts the four supported types', () => {
  for (const type of [
    'plan',
    'build-report',
    'test-report',
    'review-report',
  ]) {
    assert.equal(validateFinalizeType(type), type);
  }
});

test('validateFinalizeType rejects unsupported types', () => {
  assert.throws(
    () => validateFinalizeType('release-notes'),
    /Artifact type must be one of/,
  );
});

test('validateAttempt accepts positive attempts', () => {
  assert.equal(validateAttempt('1'), 1);
  assert.equal(validateAttempt('27'), 27);
  assert.equal(validateAttempt(999), 999);
});

test('validateAttempt rejects invalid attempts', () => {
  for (const value of [
    undefined,
    '',
    '0',
    '-1',
    '1.5',
    'abc',
    '1000',
  ]) {
    assert.throws(
      () => validateAttempt(value),
      /Artifact attempt must/,
    );
  }
});

test('artifactPathFor resolves explicit type and attempt', () => {
  assert.equal(
    artifactPathFor({
      taskId: 'TASK-9999',
      type: 'review-report',
      attempt: 2,
    }),
    '.forge/artifacts/TASK-9999/review-report-002.md',
  );
});

test('splitArtifactSource preserves exact front matter bytes', () => {
  const source = artifactSource();
  const split = splitArtifactSource(source);

  assert.equal(
    split.frontMatter,
    source.slice(0, source.indexOf('\n\n# Final plan')),
  );

  assert.match(split.body, /^# Final plan/);
  assert.equal(split.newline, '\n');
});

test('validateBodyText rejects unsafe body input', () => {
  for (const body of [
    '',
    '   \n',
    '---\ntask_id: TASK-9999\n---\n',
    `# Plan\n\n${artifactScaffoldPlaceholder}\n`,
  ]) {
    assert.throws(
      () => validateBodyText(body),
      /body|front matter|placeholder/i,
    );
  }
});

test('finalizeArtifact replaces only the body', async () => {
  const fixture = await makeFixture();
  const before = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# Completed plan\n\nVerified implementation evidence.\n',
  );

  const result = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId,
    type: 'plan',
    attempt: 1,
    bodyFile,
    validateRepositoryFn: async () => passingValidation(),
  });

  const after = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const beforeSplit = splitArtifactSource(before);
  const afterSplit = splitArtifactSource(after);

  assert.equal(
    afterSplit.frontMatter,
    beforeSplit.frontMatter,
  );

  assert.equal(
    afterSplit.body,
    '# Completed plan\n\nVerified implementation evidence.\n',
  );

  assert.equal(result.state, 'changed');
  assert.equal(result.changed, true);
});

test('finalizeArtifact validates existing artifact without writing', async () => {
  const fixture = await makeFixture();
  const before = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  let writes = 0;

  const result = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId,
    type: 'plan',
    attempt: 1,
    writeFileFn: async () => {
      writes += 1;
    },
    validateRepositoryFn: async () => passingValidation(),
  });

  const after = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  assert.equal(writes, 0);
  assert.equal(after, before);
  assert.equal(result.state, 'validated');
  assert.equal(result.changed, false);
});

test('finalizeArtifact treats identical replacement as a no-op', async () => {
  const fixture = await makeFixture();
  const current = splitArtifactSource(
    await fs.readFile(fixture.artifactPath, 'utf8'),
  );

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    current.body,
  );

  let writes = 0;

  const result = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId,
    type: 'plan',
    attempt: 1,
    bodyFile,
    writeFileFn: async () => {
      writes += 1;
    },
    validateRepositoryFn: async () => passingValidation(),
  });

  assert.equal(writes, 0);
  assert.equal(result.state, 'unchanged');
  assert.equal(result.changed, false);
});

test('finalizeArtifact rejects a missing target artifact', async () => {
  const repositoryRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), 'forge-finalize-missing-'),
  );

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /Artifact does not exist/,
  );
});

test('finalizeArtifact rejects missing and non-file body paths', async () => {
  const fixture = await makeFixture();

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      bodyFile: 'missing.md',
      validateRepositoryFn: async () => passingValidation(),
    }),
    /Body file does not exist/,
  );

  await fs.mkdir(
    path.join(fixture.repositoryRoot, 'body-directory'),
  );

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      bodyFile: 'body-directory',
      validateRepositoryFn: async () => passingValidation(),
    }),
    /not a regular file/,
  );
});

test('finalizeArtifact rejects invalid body content before mutation', async () => {
  const fixture = await makeFixture();

  for (const [name, content] of [
    ['empty.md', '   \n'],
    ['complete-artifact.md', '---\ntask_id: TASK-9999\n---\n'],
    [
      'placeholder.md',
      `# Plan\n\n${artifactScaffoldPlaceholder}\n`,
    ],
  ]) {
    await writeBody(
      fixture.repositoryRoot,
      content,
      name,
    );

    const before = await fs.readFile(
      fixture.artifactPath,
      'utf8',
    );

    await assert.rejects(
      () => finalizeArtifact({
        repositoryRoot: fixture.repositoryRoot,
        taskId,
        type: 'plan',
        attempt: 1,
        bodyFile: name,
        validateRepositoryFn: async () => passingValidation(),
      }),
      /body|front matter|placeholder/i,
    );

    const after = await fs.readFile(
      fixture.artifactPath,
      'utf8',
    );

    assert.equal(after, before);
  }
});

test('pre-finalization validation failure causes zero writes', async () => {
  const fixture = await makeFixture();
  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# Replacement\n\nEvidence.\n',
  );

  let writes = 0;

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      bodyFile,
      writeFileFn: async () => {
        writes += 1;
      },
      validateRepositoryFn: async () => ({
        ok: false,
        errors: ['invalid current metadata'],
      }),
    }),
    /Pre-finalization repository validation failed/,
  );

  assert.equal(writes, 0);
});

test('post-finalization validation failure restores exact original bytes', async () => {
  const fixture = await makeFixture();
  const unrelatedPath = path.join(
    fixture.repositoryRoot,
    'unrelated.txt',
  );

  await fs.writeFile(
    unrelatedPath,
    'unchanged\n',
    'utf8',
  );

  const original = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# Replacement\n\nInvalid repository result.\n',
  );

  let validationCalls = 0;

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      bodyFile,
      validateRepositoryFn: async () => {
        validationCalls += 1;

        return validationCalls === 1
          ? passingValidation()
          : {
              ok: false,
              errors: ['simulated canonical failure'],
            };
      },
    }),
    /original artifact was restored/,
  );

  assert.equal(
    await fs.readFile(fixture.artifactPath, 'utf8'),
    original,
  );

  assert.equal(
    await fs.readFile(unrelatedPath, 'utf8'),
    'unchanged\n',
  );
});

test('rollback failure is reported as AggregateError', async () => {
  const fixture = await makeFixture();
  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# Replacement\n\nInvalid repository result.\n',
  );

  let validationCalls = 0;

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      bodyFile,
      validateRepositoryFn: async () => {
        validationCalls += 1;

        return validationCalls === 1
          ? passingValidation()
          : {
              ok: false,
              errors: ['simulated canonical failure'],
            };
      },
      rollbackWriteFileFn: async () => {
        throw new Error('simulated rollback failure');
      },
    }),
    (error) => {
      assert.equal(error instanceof AggregateError, true);
      assert.match(
        error.message,
        /rollback could not restore/,
      );
      assert.equal(error.errors.length, 2);
      return true;
    },
  );
});

test('renderFinalizeResult reports changed and validated states', () => {
  const changed = renderFinalizeResult({
    taskId,
    type: 'plan',
    attempt: 1,
    artifactPath: artifactRelativePath,
    mode: 'replacement',
    state: 'changed',
    changed: true,
  });

  const validated = renderFinalizeResult({
    taskId,
    type: 'plan',
    attempt: 1,
    artifactPath: artifactRelativePath,
    mode: 'validation',
    state: 'validated',
    changed: false,
  });

  assert.match(changed, /body finalized/);
  assert.match(changed, /State: changed/);
  assert.match(validated, /validation passed/);
  assert.match(validated, /Changed: no/);
});

test('TASK-0057 hardening rejects missing and invalid task IDs', async () => {
  const fixture = await makeFixture();

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      type: 'plan',
      attempt: 1,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /Task ID must match TASK-0000 format/,
  );

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId: '9999',
      type: 'plan',
      attempt: 1,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /Task ID must match TASK-0000 format/,
  );
});

test('TASK-0057 hardening rejects missing flag values', () => {
  for (const args of [
    ['--id'],
    ['--type'],
    ['--attempt'],
    ['--body-file'],
  ]) {
    assert.throws(
      () => parseArgs(args),
      /Missing value for/,
    );
  }
});

test('TASK-0057 hardening accepts an absolute body-file path', async () => {
  const fixture = await makeFixture();

  const absoluteBodyPath = path.join(
    fixture.repositoryRoot,
    'absolute-body.md',
  );

  await fs.writeFile(
    absoluteBodyPath,
    '# Absolute body\n\nVerified evidence.\n',
    'utf8',
  );

  const result = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId,
    type: 'plan',
    attempt: 1,
    bodyFile: absoluteBodyPath,
    validateRepositoryFn: async () => passingValidation(),
  });

  assert.equal(result.state, 'changed');

  const source = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  assert.match(source, /# Absolute body/);
});

test('TASK-0057 hardening preserves CRLF front matter bytes', async () => {
  const fixture = await makeFixture();

  const originalLf = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const originalCrLf = originalLf.replace(/\n/g, '\r\n');

  await fs.writeFile(
    fixture.artifactPath,
    originalCrLf,
    'utf8',
  );

  const before = splitArtifactSource(originalCrLf);

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# CRLF body\n\nVerified evidence.\n',
  );

  await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId,
    type: 'plan',
    attempt: 1,
    bodyFile,
    validateRepositoryFn: async () => passingValidation(),
  });

  const afterSource = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const after = splitArtifactSource(afterSource);

  assert.equal(after.frontMatter, before.frontMatter);
  assert.equal(after.newline, '\r\n');

  assert.equal(
    after.body,
    '# CRLF body\r\n\r\nVerified evidence.\r\n',
  );
});

test('TASK-0057 hardening restores the artifact after a partial write failure', async () => {
  const fixture = await makeFixture();

  const original = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# Replacement\n\nWrite failure evidence.\n',
  );

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      bodyFile,
      writeFileFn: async (
        artifactPath,
        candidate,
        encoding,
      ) => {
        await fs.writeFile(
          artifactPath,
          candidate.slice(0, 40),
          encoding,
        );

        throw new Error(
          'simulated partial write failure',
        );
      },
      rollbackWriteFileFn: fs.writeFile,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /original artifact was restored/,
  );

  assert.equal(
    await fs.readFile(fixture.artifactPath, 'utf8'),
    original,
  );
});

test('TASK-0057 hardening validation-only mode propagates canonical failure without writing', async () => {
  const fixture = await makeFixture();

  const original = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  let writes = 0;

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      writeFileFn: async () => {
        writes += 1;
      },
      validateRepositoryFn: async () => ({
        ok: false,
        errors: [
          'simulated validation-only failure',
        ],
      }),
    }),
    /Artifact finalization validation failed/,
  );

  assert.equal(writes, 0);

  assert.equal(
    await fs.readFile(fixture.artifactPath, 'utf8'),
    original,
  );
});

test('TASK-0057 hardening validation-only mode rejects scaffold residue', async () => {
  const fixture = await makeFixture({
    body: [
      '# Plan',
      '',
      artifactScaffoldPlaceholder,
      '',
    ].join('\n'),
  });

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId,
      type: 'plan',
      attempt: 1,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /canonical scaffold placeholder/,
  );
});


test('legacy underscored finalize selectors remain accepted', () => {
  assert.equal(
    validateFinalizeType('build_report'),
    'build-report',
  );

  assert.equal(
    validateFinalizeType('test_report'),
    'test-report',
  );

  assert.equal(
    validateFinalizeType('review_report'),
    'review-report',
  );
});

test('canonical and legacy finalize selectors resolve identical paths', () => {
  for (const [canonical, legacy] of [
    ['build-report', 'build_report'],
    ['test-report', 'test_report'],
    ['review-report', 'review_report'],
  ]) {
    assert.equal(
      artifactPathFor({
        taskId: 'TASK-9999',
        type: canonical,
        attempt: 2,
      }),
      artifactPathFor({
        taskId: 'TASK-9999',
        type: legacy,
        attempt: 2,
      }),
    );
  }
});

test('TASK-0079 finalization replaces a scaffold after bounded pre-validation', async () => {
  const fixture = await makeFixture({
    taskId: 'TASK-0079',
    type: 'test-report',
    body: [
      '# Test Report',
      '',
      '## Summary',
      '',
      'Scaffolded test report for TASK-0079.',
      '',
      '## Details',
      '',
      artifactScaffoldPlaceholder,
      '',
    ].join('\n'),
  });

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    [
      '# Test Report',
      '',
      'Verified artifact integrity behavior.',
      '',
    ].join('\n'),
    'final-body.md',
  );

  const expectedBodyError = [
    'Contract error in',
    '.forge/artifacts/TASK-0079/test-report-001.md:',
    'Artifact body still contains the canonical scaffold placeholder.',
  ].join(' ');

  let validationCalls = 0;

  const result = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId: 'TASK-0079',
    type: 'test-report',
    attempt: 1,
    bodyFile,
    validateRepositoryFn: async () => {
      validationCalls += 1;

      return validationCalls === 1
        ? {
            ok: false,
            errors: [expectedBodyError],
          }
        : passingValidation();
    },
  });

  const artifact = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  assert.equal(validationCalls, 2);
  assert.equal(result.state, 'changed');
  assert.match(
    artifact,
    /Verified artifact integrity behavior/,
  );
  assert.doesNotMatch(
    artifact,
    /canonical scaffold placeholder/,
  );
});

test('TASK-0079 bounded pre-validation does not hide unrelated repository errors', async () => {
  const fixture = await makeFixture({
    taskId: 'TASK-0079',
    type: 'test-report',
    body: [
      '# Test Report',
      '',
      artifactScaffoldPlaceholder,
      '',
    ].join('\n'),
  });

  const original = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    '# Test Report\n\nValid replacement evidence.\n',
    'valid-replacement.md',
  );

  const expectedBodyError = [
    'Contract error in',
    '.forge/artifacts/TASK-0079/test-report-001.md:',
    'Artifact body still contains the canonical scaffold placeholder.',
  ].join(' ');

  let writes = 0;

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId: 'TASK-0079',
      type: 'test-report',
      attempt: 1,
      bodyFile,
      writeFileFn: async () => {
        writes += 1;
      },
      validateRepositoryFn: async () => ({
        ok: false,
        errors: [
          expectedBodyError,
          'Contract error in docs/TASKS.md: unrelated repository failure.',
        ],
      }),
    }),
    /Pre-finalization repository validation failed/,
  );

  assert.equal(writes, 0);

  assert.equal(
    await fs.readFile(fixture.artifactPath, 'utf8'),
    original,
  );
});

test('TASK-0079 rejects canonical scaffold summary residue from body-file', async () => {
  const fixture = await makeFixture({
    taskId: 'TASK-0079',
    type: 'test-report',
    body: '# Test Report\n\nInitial content.\n',
  });

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    'Scaffolded test report for TASK-0079.\n',
    'bad-body.md',
  );

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId: 'TASK-0079',
      type: 'test-report',
      attempt: 1,
      bodyFile,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /canonical scaffold summary/,
  );
});

test('TASK-0079 validation-only mode rejects canonical scaffold summary residue', async () => {
  const fixture = await makeFixture({
    taskId: 'TASK-0079',
    type: 'test-report',
    body: 'Scaffolded test report for TASK-0079.\n',
  });

  await assert.rejects(
    () => finalizeArtifact({
      repositoryRoot: fixture.repositoryRoot,
      taskId: 'TASK-0079',
      type: 'test-report',
      attempt: 1,
      validateRepositoryFn: async () => passingValidation(),
    }),
    /canonical scaffold summary/,
  );
});

test('TASK-0079 accepts finalized artifact body content', async () => {
  const fixture = await makeFixture({
    taskId: 'TASK-0079',
    type: 'test-report',
    body: '# Test Report\n\nInitial content.\n',
  });

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    [
      '# Test Report',
      '',
      'Implemented artifact integrity validation.',
      '',
    ].join('\n'),
    'valid-body.md',
  );

  const finalizeResult = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId: 'TASK-0079',
    type: 'test-report',
    attempt: 1,
    bodyFile,
    validateRepositoryFn: async () => passingValidation(),
  });

  const artifact = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  assert.equal(finalizeResult.state, 'changed');

  assert.match(
    artifact,
    /Implemented artifact integrity validation/,
  );
});

test('TASK-0078 keeps historical artifact body compatibility', async () => {
  const fixture = await makeFixture({
    taskId: 'TASK-0078',
    type: 'test-report',
    body: '# Test Report\n\nHistorical evidence.\n',
  });

  const bodyFile = await writeBody(
    fixture.repositoryRoot,
    'Scaffolded test report for TASK-0078.\n',
    'legacy-body.md',
  );

  const finalizeResult = await finalizeArtifact({
    repositoryRoot: fixture.repositoryRoot,
    taskId: 'TASK-0078',
    type: 'test-report',
    attempt: 1,
    bodyFile,
    validateRepositoryFn: async () => passingValidation(),
  });

  const artifact = await fs.readFile(
    fixture.artifactPath,
    'utf8',
  );

  assert.equal(finalizeResult.state, 'changed');

  assert.match(
    artifact,
    /Scaffolded test report for TASK-0078/,
  );
});
