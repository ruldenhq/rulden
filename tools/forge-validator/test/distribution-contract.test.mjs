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
  runInstalledForge,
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
        'local-forge-validator-0.6.0.tgz',
      );

      assert.equal(
        path.basename(fixture.pnpmPack.tarball),
        'local-forge-validator-0.6.0.tgz',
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
        forgeTarball: fixture.npmPack.tarball,
        yamlTarball: fixture.yamlPack.tarball,
      });

      assert.equal(
        consumer.installedMetadata.name,
        '@local/forge-validator',
      );

      assert.equal(
        consumer.installedMetadata.version,
        '0.6.0',
      );

      assert.equal(
        consumer.installedMetadata.bin.forge,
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
        'installed forge help',
        runInstalledForge(
          consumer,
          [
            '--help',
          ],
        ),
      );

      assert.match(
        help.stdout,
        /Forge CLI/,
      );

      assert.match(
        help.stdout,
        /forge validate \[REPOSITORY\]/,
      );

      const version = requireSuccessfulCommand(
        'installed forge version',
        runInstalledForge(
          consumer,
          [
            '--version',
          ],
        ),
      );

      assert.equal(
        version.stdout,
        '0.6.0\n',
      );

      assert.equal(
        version.stderr,
        '',
      );

      const validation = requireSuccessfulCommand(
        'installed canonical validation',
        runInstalledForge(
          consumer,
          [
            'validate',
            consumer.consumerRoot,
          ],
        ),
      );

      assert.match(
        validation.stdout,
        /Forge contract validation passed\./,
      );

      const smoke = requireSuccessfulCommand(
        'installed workflow smoke',
        runInstalledForge(
          consumer,
          [
            'smoke',
          ],
        ),
      );

      assert.match(
        smoke.stdout,
        /Forge workflow smoke passed\./,
      );

      const completionHelp = requireSuccessfulCommand(
        'installed completion PR help',
        runInstalledForge(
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
        /Forge Completion PR/,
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
    } finally {
      await cleanupDistributionFixture({
        fixture,
        consumer,
      });
    }
  },
);
