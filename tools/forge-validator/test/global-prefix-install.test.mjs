import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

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

const packageMetadata = JSON.parse(
  await readFile(
    path.join(packageRoot, 'package.json'),
    'utf8',
  ),
);

const exactGlobalInstallCommand = [
  'npm install -g',
  `${packageMetadata.name}@${packageMetadata.version}`,
].join(' ');

function npmExecutable() {
  return process.platform === 'win32'
    ? 'npm.cmd'
    : 'npm';
}

function sanitizedEnvironment({
  home,
  cache,
  prefix,
}) {
  const globalBinDirectory = process.platform === 'win32'
    ? prefix
    : path.join(prefix, 'bin');

  return {
    ...process.env,
    HOME: home,
    USERPROFILE: home,
    NODE_PATH: '',
    PATH: [
      globalBinDirectory,
      path.dirname(process.execPath),
      process.env.PATH ?? '',
    ]
      .filter(Boolean)
      .join(path.delimiter),
    npm_config_audit: 'false',
    npm_config_cache: cache,
    npm_config_fund: 'false',
    npm_config_ignore_scripts: 'true',
    npm_config_offline: 'true',
    npm_config_prefix: prefix,
    npm_config_update_notifier: 'false',
    npm_config_userconfig: path.join(
      home,
      '.npmrc',
    ),
  };
}

function runCommand(
  command,
  args,
  {
    cwd,
    env,
  },
) {
  const result = spawnSync(
    command,
    args,
    {
      cwd,
      env,
      encoding: 'utf8',
      shell: false,
    },
  );

  return {
    command,
    args,
    cwd,
    status: result.status ?? 1,
    signal: result.signal,
    error: result.error,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  };
}

function requireSuccessfulCommand(
  label,
  result,
) {
  if (result.error || result.status !== 0) {
    throw new Error(
      [
        `${label} failed.`,
        `Command: ${result.command} ${result.args.join(' ')}`,
        `Working directory: ${result.cwd}`,
        `Exit code: ${result.status}`,
        `Signal: ${result.signal ?? 'none'}`,
        result.error
          ? `Spawn error: ${result.error.message}`
          : 'Spawn error: none',
        'STDOUT:',
        result.stdout,
        'STDERR:',
        result.stderr,
      ].join('\n'),
    );
  }

  return result;
}

async function packLocalPackage({
  source,
  destination,
  cwd,
  env,
  label,
}) {
  await mkdir(
    destination,
    {
      recursive: true,
    },
  );

  const result = requireSuccessfulCommand(
    label,
    runCommand(
      npmExecutable(),
      [
        'pack',
        source,
        '--json',
        '--pack-destination',
        destination,
      ],
      {
        cwd,
        env,
      },
    ),
  );

  const parsed = JSON.parse(result.stdout);

  assert.equal(
    parsed.length,
    1,
    `${label} must produce exactly one result`,
  );

  const tarball = path.join(
    destination,
    parsed[0].filename,
  );

  await access(tarball);

  return tarball;
}

function installedBinaryPath(prefix) {
  return process.platform === 'win32'
    ? path.join(prefix, 'rulden.cmd')
    : path.join(prefix, 'bin', 'rulden');
}

function runInstalledBinary({
  binary,
  args,
  cwd,
  env,
}) {
  if (process.platform !== 'win32') {
    return runCommand(
      binary,
      args,
      {
        cwd,
        env,
      },
    );
  }

  const commandLine = [
    `"${binary.replaceAll('"', '""')}"`,
    ...args,
  ].join(' ');

  return runCommand(
    process.env.ComSpec ?? 'cmd.exe',
    [
      '/d',
      '/s',
      '/c',
      commandLine,
    ],
    {
      cwd,
      env,
    },
  );
}

test(
  'the exact global install command is documented and the tarball installs into an isolated npm prefix',
  {
    timeout: 30_000,
  },
  async () => {
    assert.equal(
      exactGlobalInstallCommand,
      'npm install -g @ruldenhq/cli@0.7.0-beta.1',
    );

    const [
      rootReadme,
      packageReadme,
    ] = await Promise.all([
      readFile(
        path.join(repositoryRoot, 'README.md'),
        'utf8',
      ),
      readFile(
        path.join(packageRoot, 'README.md'),
        'utf8',
      ),
    ]);

    assert.match(
      rootReadme,
      /npm install -g @ruldenhq\/cli@0\.7\.0-beta\.1/,
    );
    assert.match(
      packageReadme,
      /npm install -g @ruldenhq\/cli@0\.7\.0-beta\.1/,
    );

    const workspaceRoot = await mkdtemp(
      path.join(
        os.tmpdir(),
        'rulden-global-prefix-',
      ),
    );

    try {
      const home = path.join(
        workspaceRoot,
        'home',
      );
      const cache = path.join(
        workspaceRoot,
        'cache',
      );
      const prefix = path.join(
        workspaceRoot,
        'prefix',
      );

      await Promise.all([
        mkdir(home, { recursive: true }),
        mkdir(cache, { recursive: true }),
        mkdir(prefix, { recursive: true }),
      ]);

      const env = sanitizedEnvironment({
        home,
        cache,
        prefix,
      });

      const yamlTarball = await packLocalPackage({
        source: path.join(
          packageRoot,
          'node_modules',
          'yaml',
        ),
        destination: path.join(
          workspaceRoot,
          'yaml-pack',
        ),
        cwd: workspaceRoot,
        env,
        label: 'yaml dependency pack',
      });

      const ruldenTarball = await packLocalPackage({
        source: packageRoot,
        destination: path.join(
          workspaceRoot,
          'rulden-pack',
        ),
        cwd: workspaceRoot,
        env,
        label: 'Rulden package pack',
      });

      requireSuccessfulCommand(
        'isolated global-prefix install',
        runCommand(
          npmExecutable(),
          [
            'install',
            '--global',
            '--prefix',
            prefix,
            '--offline',
            '--ignore-scripts',
            '--no-audit',
            '--no-fund',
            yamlTarball,
            ruldenTarball,
          ],
          {
            cwd: workspaceRoot,
            env,
          },
        ),
      );

      const npmRootResult = requireSuccessfulCommand(
        'isolated npm global root',
        runCommand(
          npmExecutable(),
          [
            'root',
            '--global',
          ],
          {
            cwd: workspaceRoot,
            env,
          },
        ),
      );

      const installedPackageRoot = path.join(
        npmRootResult.stdout.trim(),
        '@ruldenhq',
        'cli',
      );
      const installedMetadata = JSON.parse(
        await readFile(
          path.join(
            installedPackageRoot,
            'package.json',
          ),
          'utf8',
        ),
      );

      assert.equal(
        installedMetadata.name,
        '@ruldenhq/cli',
      );
      assert.equal(
        installedMetadata.version,
        '0.7.0-beta.1',
      );
      assert.deepEqual(
        installedMetadata.bin,
        {
          rulden: './src/cli.mjs',
        },
      );

      const binary = installedBinaryPath(prefix);
      await access(binary);

      const versionResult = requireSuccessfulCommand(
        'isolated rulden --version',
        runInstalledBinary({
          binary,
          args: ['--version'],
          cwd: workspaceRoot,
          env,
        }),
      );

      assert.equal(
        versionResult.stdout.trim(),
        '0.7.0-beta.1',
      );

      const helpResult = requireSuccessfulCommand(
        'isolated rulden --help',
        runInstalledBinary({
          binary,
          args: ['--help'],
          cwd: workspaceRoot,
          env,
        }),
      );

      assert.match(
        helpResult.stdout,
        /Rulden/,
      );
      assert.match(
        helpResult.stdout,
        /rulden validate/,
      );
    } finally {
      await rm(
        workspaceRoot,
        {
          recursive: true,
          force: true,
        },
      );
    }
  },
);

test(
  'public workflows pin every external action to the audited immutable commit',
  async () => {
    const expectedPins = new Map([
      [
        '.github/workflows/forge-contracts.yml',
        [
          'actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6',
          'pnpm/action-setup@0ebf47130e4866e96fce0953f49152a61190b271 # v6',
          'actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38 # v6',
        ],
      ],
      [
        '.github/workflows/pages.yml',
        [
          'actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09 # v5',
          'actions/configure-pages@983d7736d9b0ae728b81ab479565c72886d7745b # v5',
          'actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5',
          'actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4',
        ],
      ],
    ]);

    for (const [
      relativePath,
      pins,
    ] of expectedPins) {
      const text = await readFile(
        path.join(
          repositoryRoot,
          relativePath,
        ),
        'utf8',
      );

      for (const pin of pins) {
        assert.ok(
          text.includes(`uses: ${pin}`),
          `${relativePath} is missing ${pin}`,
        );
      }

      const externalUses = [
        ...text.matchAll(
          /^\s*uses:\s*([^#\s]+)(?:\s+#.*)?$/gm,
        ),
      ]
        .map((match) => match[1])
        .filter((value) => !value.startsWith('./'));

      for (const value of externalUses) {
        assert.match(
          value,
          /^[^@\s]+@[0-9a-f]{40}$/,
          `${relativePath} contains a mutable action ref: ${value}`,
        );
      }
    }

    const contractWorkflow = await readFile(
      path.join(
        repositoryRoot,
        '.github/workflows/forge-contracts.yml',
      ),
      'utf8',
    );

    assert.match(
      contractWorkflow,
      /^name: Rulden Contracts$/m,
    );
    assert.doesNotMatch(
      contractWorkflow,
      /Forge Contracts|Verify Forge contracts/,
    );
  },
);
