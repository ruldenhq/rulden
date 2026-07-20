import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  packageJsonPath,
  readPackageMetadata,
  readPackageVersion,
} from '../src/version.mjs';

const testDir = path.dirname(
  fileURLToPath(import.meta.url),
);
const packageRoot = path.resolve(testDir, '..');
const cliPath = path.join(
  packageRoot,
  'src',
  'cli.mjs',
);

test('package metadata defines the 0.6.1 candidate contract', () => {
  const metadata = readPackageMetadata();

  assert.equal(metadata.name, '@local/forge-validator');
  assert.equal(metadata.version, '0.6.1');
  assert.equal(metadata.private, true);
  assert.equal(metadata.engines.node, '>=24');
  assert.deepEqual(metadata.files, [
    'src',
    'README.md',
  ]);

  assert.deepEqual(metadata.bin, {
    forge: './src/cli.mjs',
  });
});

test('readPackageVersion returns the authoritative package version', () => {
  assert.equal(packageJsonPath.endsWith('package.json'), true);
  assert.equal(readPackageVersion(), '0.6.1');
});

test('readPackageVersion rejects invalid package metadata versions', async () => {
  const fixtureRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), 'forge-version-'),
  );

  const metadataPath = path.join(
    fixtureRoot,
    'package.json',
  );

  await fs.writeFile(
    metadataPath,
    JSON.stringify({
      name: 'fixture',
      version: 'not-semver',
    }),
    'utf8',
  );

  assert.throws(
    () => readPackageVersion(metadataPath),
    /invalid version/,
  );
});

test('forge --version and -v print only the package version', () => {
  for (const flag of ['--version', '-v']) {
    const result = spawnSync(
      process.execPath,
      [cliPath, flag],
      {
        cwd: packageRoot,
        encoding: 'utf8',
      },
    );

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '0.6.1\n');
    assert.equal(result.stderr, '');
  }
});
