import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdtempSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  CLI_EXIT_FAILURE,
  CLI_EXIT_SUCCESS,
  ensureTrailingNewline,
  isExplicitHelp,
  missingRequiredArgument,
  stripOptionalSeparator,
} from '../src/cli-usage.mjs';

const testDirectory = path.dirname(
  fileURLToPath(import.meta.url),
);

const packageRoot = path.resolve(
  testDirectory,
  '..',
);

const repositoryRoot = path.resolve(
  packageRoot,
  '../..',
);

const cliPath = path.join(
  packageRoot,
  'src',
  'cli.mjs',
);

const helpCases = Object.freeze(
[
  {
    "label": "artifact-finalize-help-long",
    "args": [
      "artifact",
      "finalize",
      "--help"
    ]
  },
  {
    "label": "artifact-finalize-help-short",
    "args": [
      "artifact",
      "finalize",
      "-h"
    ]
  },
  {
    "label": "artifact-new-help-long",
    "args": [
      "artifact",
      "new",
      "--help"
    ]
  },
  {
    "label": "artifact-new-help-short",
    "args": [
      "artifact",
      "new",
      "-h"
    ]
  },
  {
    "label": "next-help-long",
    "args": [
      "next",
      "--help"
    ]
  },
  {
    "label": "next-help-short",
    "args": [
      "next",
      "-h"
    ]
  },
  {
    "label": "pr-create-completion-help-long",
    "args": [
      "pr",
      "create-completion",
      "--help"
    ]
  },
  {
    "label": "pr-create-completion-help-short",
    "args": [
      "pr",
      "create-completion",
      "-h"
    ]
  },
  {
    "label": "pr-create-implementation-help-long",
    "args": [
      "pr",
      "create-implementation",
      "--help"
    ]
  },
  {
    "label": "pr-create-implementation-help-short",
    "args": [
      "pr",
      "create-implementation",
      "-h"
    ]
  },
  {
    "label": "pr-merge-completion-help-long",
    "args": [
      "pr",
      "merge-completion",
      "--help"
    ]
  },
  {
    "label": "pr-merge-completion-help-short",
    "args": [
      "pr",
      "merge-completion",
      "-h"
    ]
  },
  {
    "label": "pr-merge-implementation-help-long",
    "args": [
      "pr",
      "merge-implementation",
      "--help"
    ]
  },
  {
    "label": "pr-merge-implementation-help-short",
    "args": [
      "pr",
      "merge-implementation",
      "-h"
    ]
  },
  {
    "label": "pr-status-help-long",
    "args": [
      "pr",
      "status",
      "--help"
    ]
  },
  {
    "label": "pr-status-help-short",
    "args": [
      "pr",
      "status",
      "-h"
    ]
  },
  {
    "label": "pr-watch-help-long",
    "args": [
      "pr",
      "watch",
      "--help"
    ]
  },
  {
    "label": "pr-watch-help-short",
    "args": [
      "pr",
      "watch",
      "-h"
    ]
  },
  {
    "label": "prompt-help-long",
    "args": [
      "prompt",
      "--help"
    ]
  },
  {
    "label": "prompt-help-short",
    "args": [
      "prompt",
      "-h"
    ]
  },
  {
    "label": "release-status-help-long",
    "args": [
      "release",
      "status",
      "--help"
    ]
  },
  {
    "label": "release-status-help-short",
    "args": [
      "release",
      "status",
      "-h"
    ]
  },
  {
    "label": "root-help-long",
    "args": [
      "--help"
    ]
  },
  {
    "label": "root-help-short",
    "args": [
      "-h"
    ]
  },
  {
    "label": "root-help-word",
    "args": [
      "help"
    ]
  },
  {
    "label": "root-version-long",
    "args": [
      "--version"
    ]
  },
  {
    "label": "root-version-short",
    "args": [
      "-v"
    ]
  },
  {
    "label": "run-inspect-help-long",
    "args": [
      "run",
      "inspect",
      "--help"
    ]
  },
  {
    "label": "run-inspect-help-short",
    "args": [
      "run",
      "inspect",
      "-h"
    ]
  },
  {
    "label": "run-verify-help-long",
    "args": [
      "run",
      "verify",
      "--help"
    ]
  },
  {
    "label": "run-verify-help-short",
    "args": [
      "run",
      "verify",
      "-h"
    ]
  },
  {
    "label": "smoke-help-long",
    "args": [
      "smoke",
      "--help"
    ]
  },
  {
    "label": "smoke-help-short",
    "args": [
      "smoke",
      "-h"
    ]
  },
  {
    "label": "status-help-long",
    "args": [
      "status",
      "--help"
    ]
  },
  {
    "label": "status-help-short",
    "args": [
      "status",
      "-h"
    ]
  },
  {
    "label": "task-check-help-long",
    "args": [
      "task",
      "check",
      "--help"
    ]
  },
  {
    "label": "task-check-help-short",
    "args": [
      "task",
      "check",
      "-h"
    ]
  },
  {
    "label": "task-complete-help-long",
    "args": [
      "task",
      "complete",
      "--help"
    ]
  },
  {
    "label": "task-complete-help-short",
    "args": [
      "task",
      "complete",
      "-h"
    ]
  },
  {
    "label": "task-new-help-long",
    "args": [
      "task",
      "new",
      "--help"
    ]
  },
  {
    "label": "task-new-help-short",
    "args": [
      "task",
      "new",
      "-h"
    ]
  },
  {
    "label": "task-stage-help-long",
    "args": [
      "task",
      "stage",
      "--help"
    ]
  },
  {
    "label": "task-stage-help-short",
    "args": [
      "task",
      "stage",
      "-h"
    ]
  },
  {
    "label": "validate-help-long",
    "args": [
      "validate",
      "--help"
    ]
  },
  {
    "label": "validate-help-short",
    "args": [
      "validate",
      "-h"
    ]
  },
  {
    "label": "verify-help-long",
    "args": [
      "verify",
      "--help"
    ]
  },
  {
    "label": "verify-help-short",
    "args": [
      "verify",
      "-h"
    ]
  }
]
);

const usageCases = Object.freeze(
[
  {
    "label": "artifact-finalize-missing",
    "args": [
      "artifact",
      "finalize"
    ]
  },
  {
    "label": "artifact-new-missing",
    "args": [
      "artifact",
      "new"
    ]
  },
  {
    "label": "create-completion-missing",
    "args": [
      "pr",
      "create-completion"
    ]
  },
  {
    "label": "create-implementation-missing",
    "args": [
      "pr",
      "create-implementation"
    ]
  },
  {
    "label": "merge-completion-missing",
    "args": [
      "pr",
      "merge-completion"
    ]
  },
  {
    "label": "merge-implementation-missing",
    "args": [
      "pr",
      "merge-implementation"
    ]
  },
  {
    "label": "prompt-unknown-role",
    "args": [
      "prompt",
      "unknown-role"
    ]
  },
  {
    "label": "release-status-missing",
    "args": [
      "release",
      "status"
    ]
  },
  {
    "label": "run-inspect-missing",
    "args": [
      "run",
      "inspect"
    ]
  },
  {
    "label": "run-verify-missing",
    "args": [
      "run",
      "verify"
    ]
  },
  {
    "label": "task-check-missing",
    "args": [
      "task",
      "check"
    ]
  },
  {
    "label": "task-complete-missing",
    "args": [
      "task",
      "complete"
    ]
  },
  {
    "label": "task-new-missing",
    "args": [
      "task",
      "new"
    ]
  },
  {
    "label": "task-stage-missing",
    "args": [
      "task",
      "stage"
    ]
  },
  {
    "label": "unknown-pr-command",
    "args": [
      "pr",
      "definitely-unknown"
    ]
  },
  {
    "label": "unknown-root-command",
    "args": [
      "definitely-unknown"
    ]
  }
]
);

function runNode(args, cwd) {
  return spawnSync(
    process.execPath,
    args,
    {
      cwd,
      encoding: 'utf8',
      env: {
        ...process.env,
        NO_COLOR: '1',
        FORCE_COLOR: '0',
      },
    },
  );
}

function runCli(args, cwd) {
  return runNode(
    [
      cliPath,
      ...args,
    ],
    cwd,
  );
}

function sourceGitStatus() {
  const result = spawnSync(
    'git',
    [
      'status',
      '--porcelain=v1',
      '--untracked-files=all',
    ],
    {
      cwd: repositoryRoot,
      encoding: 'utf8',
    },
  );

  assert.equal(
    result.status,
    0,
    result.stderr,
  );

  return result.stdout;
}

test('shared CLI usage contract preserves beta semantics', () => {
  assert.equal(CLI_EXIT_SUCCESS, 0);
  assert.equal(CLI_EXIT_FAILURE, 1);

  assert.equal(
    isExplicitHelp(['--help']),
    true,
  );

  assert.equal(
    isExplicitHelp(['-h']),
    true,
  );

  assert.equal(
    isExplicitHelp([
      '--',
      '--help',
    ]),
    true,
  );

  assert.equal(
    isExplicitHelp([]),
    false,
  );

  assert.equal(
    isExplicitHelp([
      '--help',
      'extra',
    ]),
    false,
  );

  assert.deepEqual(
    stripOptionalSeparator([
      '--',
      '--id',
      'TASK-0084',
    ]),
    [
      '--id',
      'TASK-0084',
    ],
  );

  assert.equal(
    ensureTrailingNewline('help'),
    'help\n',
  );

  assert.equal(
    missingRequiredArgument('--id'),
    'Missing required --id argument.',
  );
});

test(
  'all 94 discovery help rows succeed',
  {
    timeout: 240000,
  },
  () => {
    assert.equal(
      helpCases.length,
      47,
    );

    const outsideRepository = mkdtempSync(
      path.join(
        tmpdir(),
        'rulden-help-outside-',
      ),
    );

    const statusBefore = sourceGitStatus();

    try {
      for (const context of [
        {
          label: 'repository',
          cwd: repositoryRoot,
        },
        {
          label: 'outside-repository',
          cwd: outsideRepository,
        },
      ]) {
        for (const helpCase of helpCases) {
          const result = runCli(
            helpCase.args,
            context.cwd,
          );

          assert.equal(
            result.status,
            CLI_EXIT_SUCCESS,
            [
              context.label,
              helpCase.label,
              JSON.stringify(
                helpCase.args,
              ),
              result.stdout,
              result.stderr,
            ].join('\n'),
          );

          assert.notEqual(
            result.stdout.trim(),
            '',
            `${context.label}: ${helpCase.label}`,
          );

          assert.equal(
            result.stderr,
            '',
            `${context.label}: ${helpCase.label}`,
          );
        }
      }

      assert.equal(
        sourceGitStatus(),
        statusBefore,
      );
    } finally {
      rmSync(
        outsideRepository,
        {
          recursive: true,
          force: true,
        },
      );
    }
  },
);

test(
  'all 16 usage probes return beta failure code one',
  {
    timeout: 120000,
  },
  () => {
    assert.equal(
      usageCases.length,
      16,
    );

    const statusBefore = sourceGitStatus();

    for (const usageCase of usageCases) {
      const result = runCli(
        usageCase.args,
        repositoryRoot,
      );

      assert.equal(
        result.status,
        CLI_EXIT_FAILURE,
        [
          usageCase.label,
          JSON.stringify(
            usageCase.args,
          ),
          result.stdout,
          result.stderr,
        ].join('\n'),
      );

      assert.equal(
        result.stdout,
        '',
        usageCase.label,
      );

      assert.notEqual(
        result.stderr.trim(),
        '',
        usageCase.label,
      );
    }

    assert.equal(
      sourceGitStatus(),
      statusBefore,
    );
  },
);

test(
  'affected direct runtimes expose help outside a repository',
  {
    timeout: 120000,
  },
  () => {
    const outsideRepository = mkdtempSync(
      path.join(
        tmpdir(),
        'rulden-direct-help-',
      ),
    );

    const directCases = [
      {
        script: 'next.mjs',
        prefix: [],
        expected: /Rulden Next/,
      },
      {
        script: 'pr-status.mjs',
        prefix: [],
        expected: /Rulden PR Status/,
      },
      {
        script: 'status.mjs',
        prefix: [],
        expected: /Rulden Lifecycle Status/,
      },
      {
        script: 'validate.mjs',
        prefix: [],
        expected: /Rulden Contract Validation/,
      },
      {
        script: 'operator-runner.mjs',
        prefix: ['inspect'],
        expected: /Rulden Operator Runner/,
      },
      {
        script: 'operator-runner.mjs',
        prefix: ['verify'],
        expected: /Rulden Operator Runner/,
      },
      {
        script: 'scaffold-task.mjs',
        prefix: [],
        expected: /rulden task new --help/,
      },
      {
        script: 'stage-task.mjs',
        prefix: [],
        expected: /rulden task stage --help/,
      },
      {
        script: 'complete-task.mjs',
        prefix: [],
        expected: /rulden task complete --help/,
      },
      {
        script: 'scaffold-artifact.mjs',
        prefix: [],
        expected: /rulden artifact new --help/,
      },
      {
        script: 'finalize-artifact.mjs',
        prefix: [],
        expected: /Rulden Artifact Finalize/,
      },
    ];

    try {
      for (const directCase of directCases) {
        for (const flag of [
          '--help',
          '-h',
        ]) {
          const result = runNode(
            [
              path.join(
                packageRoot,
                'src',
                directCase.script,
              ),
              ...directCase.prefix,
              flag,
            ],
            outsideRepository,
          );

          assert.equal(
            result.status,
            CLI_EXIT_SUCCESS,
            [
              directCase.script,
              flag,
              result.stdout,
              result.stderr,
            ].join('\n'),
          );

          assert.match(
            result.stdout,
            directCase.expected,
          );

          assert.equal(
            result.stderr,
            '',
          );
        }
      }
    } finally {
      rmSync(
        outsideRepository,
        {
          recursive: true,
          force: true,
        },
      );
    }
  },
);

test('verify help never executes verification work', () => {
  for (const flag of [
    '--help',
    '-h',
  ]) {
    const result = runCli(
      [
        'verify',
        flag,
      ],
      repositoryRoot,
    );

    assert.equal(
      result.status,
      CLI_EXIT_SUCCESS,
      result.stderr,
    );

    assert.match(
      result.stdout,
      /Rulden Verify/,
    );

    assert.doesNotMatch(
      result.stdout,
      /Validator test inventory|Lockfile passes|ℹ tests|contract validation passed/,
    );

    assert.equal(
      result.stderr,
      '',
    );
  }
});

test('missing lifecycle IDs are classified before format errors', () => {
  for (const args of [
    ['task', 'new'],
    ['task', 'stage'],
    ['task', 'complete'],
    ['artifact', 'new'],
    ['artifact', 'finalize'],
  ]) {
    const result = runCli(
      args,
      repositoryRoot,
    );

    assert.equal(
      result.status,
      CLI_EXIT_FAILURE,
    );

    assert.equal(
      result.stdout,
      '',
    );

    assert.match(
      result.stderr,
      /Missing required --id argument\./,
    );

    assert.doesNotMatch(
      result.stderr,
      /Task ID must match TASK-0000 format/,
    );
  }
});

test('unknown PR diagnostics name every public subcommand', () => {
  const result = runCli(
    [
      'pr',
      'definitely-unknown',
    ],
    repositoryRoot,
  );

  assert.equal(
    result.status,
    CLI_EXIT_FAILURE,
  );

  assert.equal(
    result.stdout,
    '',
  );

  for (const command of [
    'status',
    'watch',
    'create-implementation',
    'merge-implementation',
    'create-completion',
    'merge-completion',
  ]) {
    assert.match(
      result.stderr,
      new RegExp(command),
    );
  }
});
