import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import {
  cleanupDistributionFixture,
  createDistributionFixture,
  expectedTarballEntries,
  installConsumer,
  listTarballEntries,
  packageRoot,
  requireSuccessfulCommand,
  runInstalledRulden,
  sourceRepositoryRoot,
} from './helpers/distribution-fixture.mjs';

function sourceGitStatus() {
  const result = spawnSync(
    'git',
    [
      'status',
      '--porcelain',
    ],
    {
      cwd: sourceRepositoryRoot,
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

test(
  'npm-compatible tarballs install and run independently of the source checkout',
  {
    timeout: 120_000,
  },
  async () => {
    const sourceStatusBefore = sourceGitStatus();

    let fixture;
    let consumer;

    try {
      fixture = await createDistributionFixture();

      assert.equal(
        path.basename(fixture.npmPack.tarball),
        'ruldenhq-cli-0.7.0-beta.1.tgz',
      );

      assert.equal(
        path.basename(fixture.pnpmPack.tarball),
        'ruldenhq-cli-0.7.0-beta.1.tgz',
      );

      const npmInventory = listTarballEntries(
        fixture.npmPack.tarball,
      );

      const pnpmInventory = listTarballEntries(
        fixture.pnpmPack.tarball,
      );

      assert.deepEqual(
        npmInventory,
        expectedTarballEntries,
      );

      assert.deepEqual(
        pnpmInventory,
        expectedTarballEntries,
      );

      assert.deepEqual(
        npmInventory,
        pnpmInventory,
      );

      for (const entry of npmInventory) {
        assert.doesNotMatch(
          entry,
          /^package\/(?:test|tests|docs|\.forge|node_modules)\//,
        );

        assert.doesNotMatch(
          entry,
          /(?:TASK-\d{4}|\.git|pnpm-lock|package-lock)/,
        );
      }

      consumer = await installConsumer({
        ruldenTarball: fixture.npmPack.tarball,
        yamlTarball: fixture.yamlPack.tarball,
      });

      assert.equal(
        consumer.installedMetadata.name,
        '@ruldenhq/cli',
      );

      assert.equal(
        consumer.installedMetadata.version,
        '0.7.0-beta.1',
      );

      assert.equal(
        consumer.installedMetadata.bin.rulden,
        './src/cli.mjs',
      );

      assert.equal(
        Object.hasOwn(
          consumer.commandEnvironment,
          'NODE_PATH',
        ),
        false,
      );

      assert.equal(
        consumer.commandEnvironment.PATH.includes(
          sourceRepositoryRoot,
        ),
        false,
      );

      assert.equal(
        consumer.installedPackageRealPath.startsWith(
          `${consumer.consumerRoot}${path.sep}`,
        ),
        true,
      );

      assert.equal(
        consumer.installedYamlRealPath.startsWith(
          `${consumer.consumerRoot}${path.sep}`,
        ),
        true,
      );

      await assert.rejects(
        fs.access(consumer.vendorDirectory),
      );

      await assert.rejects(
        fs.access(consumer.cacheDirectory),
      );

      const help = requireSuccessfulCommand(
        'installed rulden help',
        runInstalledRulden(
          consumer,
          [
            '--help',
          ],
        ),
      );

      assert.match(
        help.stdout,
        /Rulden CLI/,
      );

      assert.match(
        help.stdout,
        /rulden validate \[REPOSITORY\]/,
      );


      const standardizedHelpRoutes = [
        {
          label: 'next',
          args: ['next'],
          expected: /Rulden Next/,
        },
        {
          label: 'PR status',
          args: ['pr', 'status'],
          expected: /Rulden PR Status/,
        },
        {
          label: 'lifecycle status',
          args: ['status'],
          expected: /Rulden Lifecycle Status/,
        },
        {
          label: 'validation',
          args: ['validate'],
          expected: /Rulden Contract Validation/,
        },
        {
          label: 'verification',
          args: ['verify'],
          expected: /Rulden Verify/,
        },
        {
          label: 'inspect runner',
          args: ['run', 'inspect'],
          expected: /Rulden Operator Runner/,
        },
        {
          label: 'verify runner',
          args: ['run', 'verify'],
          expected: /Rulden Operator Runner/,
        },
        {
          label: 'task scaffold',
          args: ['task', 'new'],
          expected: /Rulden Task Scaffold/,
        },
        {
          label: 'task stage',
          args: ['task', 'stage'],
          expected: /Rulden Task Stage/,
        },
        {
          label: 'task completion',
          args: ['task', 'complete'],
          expected: /Rulden Task Completion/,
        },
        {
          label: 'artifact scaffold',
          args: ['artifact', 'new'],
          expected: /Rulden Artifact Scaffold/,
        },
        {
          label: 'artifact finalize',
          args: ['artifact', 'finalize'],
          expected: /Rulden Artifact Finalize/,
        },
      ];

      const standardizedHelpResults = [];

      for (const route of standardizedHelpRoutes) {
        for (const flag of [
          '--help',
          '-h',
        ]) {
          const result = requireSuccessfulCommand(
            `installed ${route.label} ${flag}`,
            runInstalledRulden(
              consumer,
              [
                ...route.args,
                flag,
              ],
            ),
          );

          assert.match(
            result.stdout,
            route.expected,
          );

          assert.equal(
            result.stderr,
            '',
          );

          if (route.label === 'verification') {
            assert.doesNotMatch(
              result.stdout,
              /Validator test inventory|Lockfile passes|ℹ tests|contract validation passed/,
            );
          }

          standardizedHelpResults.push(
            result,
          );
        }
      }

      const standardizedFailureRoutes = [
        {
          label: 'task scaffold',
          args: ['task', 'new'],
          expected: /Missing required --id argument\./,
        },
        {
          label: 'task stage',
          args: ['task', 'stage'],
          expected: /Missing required --id argument\./,
        },
        {
          label: 'task completion',
          args: ['task', 'complete'],
          expected: /Missing required --id argument\./,
        },
        {
          label: 'artifact scaffold',
          args: ['artifact', 'new'],
          expected: /Missing required --id argument\./,
        },
        {
          label: 'artifact finalize',
          args: ['artifact', 'finalize'],
          expected: /Missing required --id argument\./,
        },
      ];

      const standardizedFailureResults = [];

      for (const route of standardizedFailureRoutes) {
        const result = runInstalledRulden(
          consumer,
          route.args,
        );

        assert.equal(
          result.status,
          1,
          [
            route.label,
            result.stdout,
            result.stderr,
          ].join('\n'),
        );

        assert.equal(
          result.stdout,
          '',
        );

        assert.match(
          result.stderr,
          route.expected,
        );

        assert.doesNotMatch(
          result.stderr,
          /Task ID must match TASK-0000 format/,
        );

        standardizedFailureResults.push(
          result,
        );
      }

      const version = requireSuccessfulCommand(
        'installed rulden version',
        runInstalledRulden(
          consumer,
          [
            '--version',
          ],
        ),
      );

      assert.equal(
        version.stdout,
        '0.7.0-beta.1\n',
      );

      assert.equal(
        version.stderr,
        '',
      );

      const validation = requireSuccessfulCommand(
        'installed canonical validation',
        runInstalledRulden(
          consumer,
          [
            'validate',
            consumer.consumerRoot,
          ],
        ),
      );

      assert.match(
        validation.stdout,
        /Rulden contract validation passed\./,
      );

      const smoke = requireSuccessfulCommand(
        'installed workflow smoke',
        runInstalledRulden(
          consumer,
          [
            'smoke',
          ],
        ),
      );

      assert.match(
        smoke.stdout,
        /Rulden workflow smoke passed\./,
      );

      const completionHelp = requireSuccessfulCommand(
        'installed completion PR help',
        runInstalledRulden(
          consumer,
          [
            'pr',
            'create-completion',
            '--help',
          ],
        ),
      );

      assert.match(
        completionHelp.stdout,
        /Rulden Completion PR/,
      );

      assert.match(
        completionHelp.stdout,
        /--repo-root PATH/,
      );

      assert.equal(
        completionHelp.stderr,
        '',
      );

      for (const result of [
        help,
        ...standardizedHelpResults,
        ...standardizedFailureResults,
        version,
        validation,
        smoke,
        completionHelp,
      ]) {
        assert.equal(
          result.stdout.includes(
            packageRoot,
          ),
          false,
        );

        assert.equal(
          result.stderr.includes(
            packageRoot,
          ),
          false,
        );
      }

      assert.equal(
        sourceGitStatus(),
        sourceStatusBefore,
      );
      // corrected operator routes execute from installed package runtime
      const correctedRoutes = [
        {
          label:
            'installed implementation PR help',
          args: [
            'pr',
            'create-implementation',
            '--help',
          ],
          expected:
            /Rulden Implementation PR/,
        },
        {
          label:
            'installed implementation merge help',
          args: [
            'pr',
            'merge-implementation',
            '--help',
          ],
          expected:
            /Rulden PR Merge/,
        },
        {
          label:
            'installed completion merge help',
          args: [
            'pr',
            'merge-completion',
            '--help',
          ],
          expected:
            /Rulden PR Merge/,
        },
        {
          label:
            'installed prompt help',
          args: [
            'prompt',
            '--help',
          ],
          expected:
            /Rulden prompt generator/,
        },
      ];

      for (
        const route
        of correctedRoutes
      ) {
        const result =
          requireSuccessfulCommand(
            route.label,
            runInstalledRulden(
              consumer,
              route.args,
            ),
          );

        assert.match(
          result.stdout,
          route.expected,
        );

        assert.doesNotMatch(
          `${result.stdout}${result.stderr}`,
          /node_modules[\\/]scripts[\\/]operator/,
        );

        assert.doesNotMatch(
          `${result.stdout}${result.stderr}`,
          /Project Rulden source checkout/,
        );
      }

      // initialize the temporary installed consumer as its own Git repository
      const consumerGitInit = spawnSync(
        'git',
        [
          'init',
          '-b',
          'task/TASK-0001-installed-consumer',
        ],
        {
          cwd: consumer.consumerRoot,
          encoding: 'utf8',
        },
      );

      assert.equal(
        consumerGitInit.status,
        0,
        [
          consumerGitInit.stdout,
          consumerGitInit.stderr,
        ]
          .filter(Boolean)
          .join('\n'),
      );

      const consumerGitRoot = spawnSync(
        'git',
        [
          'rev-parse',
          '--show-toplevel',
        ],
        {
          cwd: consumer.consumerRoot,
          encoding: 'utf8',
        },
      );

      assert.equal(
        consumerGitRoot.status,
        0,
        consumerGitRoot.stderr,
      );

      assert.equal(
        consumerGitRoot.stdout.trim(),
        consumer.consumerRoot,
      );

      const consumerGitBranch = spawnSync(
        'git',
        [
          'branch',
          '--show-current',
        ],
        {
          cwd: consumer.consumerRoot,
          encoding: 'utf8',
        },
      );

      assert.equal(
        consumerGitBranch.status,
        0,
        consumerGitBranch.stderr,
      );

      assert.equal(
        consumerGitBranch.stdout.trim(),
        'task/TASK-0001-installed-consumer',
      );

      const installedLifecycleRoutes = [
        {
          label:
            'installed lifecycle status',
          args: [
            'status',
          ],
          expected:
            /Rulden Lifecycle Status/,
          requiresRepositoryLine: true,
        },
        {
          label:
            'installed lifecycle next',
          args: [
            'next',
          ],
          expected:
            /Rulden Next/,
          requiresRepositoryLine: false,
        },
        {
          label:
            'installed PR status',
          args: [
            'pr',
            'status',
          ],
          expected:
            /Rulden PR Status/,
          requiresRepositoryLine: false,
        },
      ];

      for (
        const route
        of installedLifecycleRoutes
      ) {
        const result =
          requireSuccessfulCommand(
            route.label,
            runInstalledRulden(
              consumer,
              route.args,
            ),
          );

        assert.match(
          result.stdout,
          route.expected,
        );

        assert.match(
          result.stdout,
          /task\/TASK-0001-installed-consumer/,
        );

        if (
          route.requiresRepositoryLine
        ) {
          assert.equal(
            result.stdout.includes(
              `Repository: ${consumer.consumerRoot}`,
            ),
            true,
          );
        }

        assert.equal(
          result.stdout.includes(
            consumer.installedPackageRoot,
          ),
          false,
        );

        assert.equal(
          result.stderr.includes(
            consumer.installedPackageRoot,
          ),
          false,
        );

        assert.equal(
          result.stdout.includes(
            sourceRepositoryRoot,
          ),
          false,
        );

        assert.equal(
          result.stderr.includes(
            sourceRepositoryRoot,
          ),
          false,
        );
      }

      const installedPrompt =
        requireSuccessfulCommand(
          'installed consumer prompt rendering',
          runInstalledRulden(
            consumer,
            [
              'prompt',
              'builder',
              'TASK-0001',
            ],
          ),
        );

      assert.match(
        installedPrompt.stdout,
        /TASK-0001/,
      );

      assert.equal(
        installedPrompt.stdout.includes(
          consumer.consumerRoot,
        ),
        true,
      );

      assert.equal(
        installedPrompt.stdout.includes(
          consumer.installedPackageRoot,
        ),
        false,
      );

      assert.doesNotMatch(
        `${installedPrompt.stdout}${installedPrompt.stderr}`,
        /node_modules[\\/]scripts[\\/]operator/,
      );


    } finally {
      await cleanupDistributionFixture({
        fixture,
        consumer,
      });
    }
  },
);
