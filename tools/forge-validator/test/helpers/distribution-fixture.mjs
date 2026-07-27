import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createValidatorFixture,
} from './validator-fixture.mjs';

const helperDir = path.dirname(
  fileURLToPath(import.meta.url),
);

export const packageRoot = path.resolve(
  helperDir,
  '../..',
);

export const sourceRepositoryRoot = path.resolve(
  packageRoot,
  '../..',
);

export const expectedTarballEntries = Object.freeze([
  'package/LICENSE',
  'package/README.md',
  'package/package.json',
  'package/src/artifact-body.mjs',
  'package/src/artifact-types.mjs',
  'package/src/cli-usage.mjs',
  'package/src/cli.mjs',
  'package/src/complete-task.mjs',
  'package/src/completion-pr.mjs',
  'package/src/finalize-artifact.mjs',
  'package/src/implementation-pr.mjs',
  'package/src/merge-pr.mjs',
  'package/src/next.mjs',
  'package/src/operator-command.mjs',
  'package/src/operator-diagnostics.mjs',
  'package/src/operator-retry.mjs',
  'package/src/operator-runner.mjs',
  'package/src/post-task-check.mjs',
  'package/src/pr-command-contract.mjs',
  'package/src/pr-status.mjs',
  'package/src/pr-watch.mjs',
  'package/src/prompt.mjs',
  'package/src/release-status.mjs',
  'package/src/scaffold-artifact.mjs',
  'package/src/scaffold-task.mjs',
  'package/src/stage-task.mjs',
  'package/src/status.mjs',
  'package/src/test-runner.mjs',
  'package/src/validate.mjs',
  'package/src/version.mjs',
  'package/src/workflow-smoke.mjs',
]);

export function sanitizedEnvironment({
  home,
  cache,
  offline = false,
} = {}) {
  const {
    NODE_PATH: ignoredNodePath,
    PNPM_HOME: ignoredPnpmHome,
    ...baseEnvironment
  } = process.env;

  const nodeBinDirectory = path.dirname(
    process.execPath,
  );

  // Preserve externally installed package-manager binaries, including
  // CI-provided pnpm installations, while excluding source-checkout paths.
  const safePathEntries = (
    process.env.PATH ?? ''
  )
    .split(path.delimiter)
    .filter(Boolean)
    .filter(
      (entry) => !pathIsInside(
        sourceRepositoryRoot,
        path.resolve(entry),
      ),
    );

  const environment = {
    ...baseEnvironment,
    PATH: [
      nodeBinDirectory,
      ...safePathEntries,
      '/usr/local/bin',
      '/usr/bin',
      '/bin',
    ]
      .filter(
        (entry, index, entries) => (
          entries.indexOf(entry) === index
        ),
      )
      .join(path.delimiter),
    npm_config_audit: 'false',
    npm_config_fund: 'false',
    npm_config_update_notifier: 'false',
  };

  if (home) {
    environment.HOME = home;
  }

  if (cache) {
    environment.npm_config_cache = cache;
  }

  if (offline) {
    environment.npm_config_offline = 'true';
  }

  return environment;
}

export function runCommand(
  command,
  args,
  {
    cwd,
    env,
  } = {},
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

export function renderCommandFailure(
  label,
  result,
) {
  return [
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
  ].join('\n');
}

export function requireSuccessfulCommand(
  label,
  result,
) {
  if (result.error || result.status !== 0) {
    throw new Error(
      renderCommandFailure(label, result),
    );
  }

  return result;
}

async function discoverSingleTarball(
  directory,
  label,
) {
  const entries = await fs.readdir(
    directory,
    {
      withFileTypes: true,
    },
  );

  const tarballs = entries
    .filter(
      (entry) => (
        entry.isFile()
        && entry.name.endsWith('.tgz')
      ),
    )
    .map(
      (entry) => path.join(
        directory,
        entry.name,
      ),
    )
    .sort();

  if (tarballs.length !== 1) {
    throw new Error(
      `${label} produced ${tarballs.length} tarballs; expected exactly one.`,
    );
  }

  return tarballs[0];
}

async function packRulden(
  manager,
  workspaceRoot,
) {
  const destination = path.join(
    workspaceRoot,
    `${manager}-pack`,
  );

  await fs.mkdir(
    destination,
    {
      recursive: true,
    },
  );

  const args = manager === 'pnpm'
    ? [
        'pack',
        '--pack-destination',
        destination,
      ]
    : [
        'pack',
        '--json',
        '--pack-destination',
        destination,
      ];

  const result = requireSuccessfulCommand(
    `${manager} pack`,
    runCommand(
      manager,
      args,
      {
        cwd: packageRoot,
        env: sanitizedEnvironment({
          home: workspaceRoot,
        }),
      },
    ),
  );

  return {
    manager,
    destination,
    tarball: await discoverSingleTarball(
      destination,
      `${manager} pack`,
    ),
    result,
  };
}

async function packYamlDependency(
  workspaceRoot,
) {
  const yamlPackageRoot = path.join(
    packageRoot,
    'node_modules',
    'yaml',
  );

  const yamlMetadata = JSON.parse(
    await fs.readFile(
      path.join(
        yamlPackageRoot,
        'package.json',
      ),
      'utf8',
    ),
  );

  if (yamlMetadata.version !== '2.9.0') {
    throw new Error(
      `Unexpected local yaml version: ${yamlMetadata.version}`,
    );
  }

  const destination = path.join(
    workspaceRoot,
    'dependency-pack',
  );

  await fs.mkdir(
    destination,
    {
      recursive: true,
    },
  );

  const result = requireSuccessfulCommand(
    'npm pack local yaml dependency',
    runCommand(
      'npm',
      [
        'pack',
        yamlPackageRoot,
        '--json',
        '--pack-destination',
        destination,
      ],
      {
        cwd: workspaceRoot,
        env: sanitizedEnvironment({
          home: workspaceRoot,
        }),
      },
    ),
  );

  return {
    destination,
    tarball: await discoverSingleTarball(
      destination,
      'yaml dependency pack',
    ),
    result,
  };
}

export function listTarballEntries(
  tarball,
) {
  const result = requireSuccessfulCommand(
    'tarball inventory',
    runCommand(
      'tar',
      [
        '-tzf',
        tarball,
      ],
      {
        cwd: path.dirname(tarball),
        env: sanitizedEnvironment(),
      },
    ),
  );

  return result.stdout
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .sort();
}

export async function createDistributionFixture() {
  const workspaceRoot = await fs.mkdtemp(
    path.join(
      os.tmpdir(),
      'forge-distribution-',
    ),
  );

  try {
    const npmPack = await packRulden(
      'npm',
      workspaceRoot,
    );

    const pnpmPack = await packRulden(
      'pnpm',
      workspaceRoot,
    );

    const yamlPack = await packYamlDependency(
      workspaceRoot,
    );

    return {
      workspaceRoot,
      npmPack,
      pnpmPack,
      yamlPack,
    };
  } catch (error) {
    await fs.rm(
      workspaceRoot,
      {
        recursive: true,
        force: true,
      },
    );

    throw error;
  }
}

function pathIsInside(
  parent,
  candidate,
) {
  const relative = path.relative(
    parent,
    candidate,
  );

  return (
    relative === ''
    || (
      !relative.startsWith('..')
      && !path.isAbsolute(relative)
    )
  );
}

const CONSUMER_PROMPT_TEMPLATES = [
  [
    'planner',
    '# Planner {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
  [
    'builder',
    '# Builder {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
  [
    'tester',
    '# Tester {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
  [
    'reviewer',
    '# Reviewer {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
  [
    'recovery',
    '# Recovery {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
  [
    'implementation-pr',
    '# Implementation PR {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
  [
    'completion-pr',
    '# Completion PR {{TASK_ID}}\n{{TASK_TITLE}}\n{{REPO_PATH}}\n{{BRANCH_NAME}}\n{{PR_NUMBER}}\n',
  ],
];

async function writeConsumerPromptFixtures(
  consumerRoot,
) {
  const promptRoot = path.join(
    consumerRoot,
    '.forge',
    'prompts',
  );

  await fs.mkdir(
    promptRoot,
    {
      recursive: true,
    },
  );

  await Promise.all(
    CONSUMER_PROMPT_TEMPLATES.map(
      ([
        role,
        content,
      ]) => fs.writeFile(
        path.join(
          promptRoot,
          `${role}.md`,
        ),
        content,
        'utf8',
      ),
    ),
  );
}


export async function installConsumer({
  ruldenTarball,
  yamlTarball,
}) {
  const consumerRoot = await createValidatorFixture();

  try {
    await writeConsumerPromptFixtures(
      consumerRoot,
    );
    const vendorDirectory = path.join(
      consumerRoot,
      'vendor',
    );

    const cacheDirectory = path.join(
      consumerRoot,
      '.npm-cache',
    );

    await fs.mkdir(
      vendorDirectory,
      {
        recursive: true,
      },
    );

    const localRuldenTarball = path.join(
      vendorDirectory,
      path.basename(ruldenTarball),
    );

    const localYamlTarball = path.join(
      vendorDirectory,
      path.basename(yamlTarball),
    );

    await fs.copyFile(
      ruldenTarball,
      localRuldenTarball,
    );

    await fs.copyFile(
      yamlTarball,
      localYamlTarball,
    );

    await fs.writeFile(
      path.join(
        consumerRoot,
        'package.json',
      ),
      `${JSON.stringify(
        {
          name: 'forge-distribution-consumer',
          version: '1.0.0',
          private: true,
          type: 'module',
        },
        null,
        2,
      )}\n`,
      'utf8',
    );

    const installEnvironment =
      sanitizedEnvironment({
        home: consumerRoot,
        cache: cacheDirectory,
        offline: true,
      });

    const commonInstallArgs = [
      'install',
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--no-package-lock',
      '--save-exact',
    ];

    const yamlInstall = requireSuccessfulCommand(
      'offline yaml installation',
      runCommand(
        'npm',
        [
          ...commonInstallArgs,
          localYamlTarball,
        ],
        {
          cwd: consumerRoot,
          env: installEnvironment,
        },
      ),
    );

    const ruldenInstall = requireSuccessfulCommand(
      'offline Rulden installation',
      runCommand(
        'npm',
        [
          ...commonInstallArgs,
          localRuldenTarball,
        ],
        {
          cwd: consumerRoot,
          env: installEnvironment,
        },
      ),
    );

    const installedPackageRoot = path.join(
      consumerRoot,
      'node_modules',
      '@ruldenhq',
      'cli',
    );

    const installedYamlRoot = path.join(
      consumerRoot,
      'node_modules',
      'yaml',
    );

    const ruldenBinary = path.join(
      consumerRoot,
      'node_modules',
      '.bin',
      process.platform === 'win32'
        ? 'rulden.cmd'
        : 'rulden',
    );

    const installedPackageRealPath =
      await fs.realpath(installedPackageRoot);

    const installedYamlRealPath =
      await fs.realpath(installedYamlRoot);

    if (
      !pathIsInside(
        consumerRoot,
        installedPackageRealPath,
      )
    ) {
      throw new Error(
        `Installed Rulden package escaped the consumer root: ${installedPackageRealPath}`,
      );
    }

    if (
      !pathIsInside(
        consumerRoot,
        installedYamlRealPath,
      )
    ) {
      throw new Error(
        `Installed yaml package escaped the consumer root: ${installedYamlRealPath}`,
      );
    }

    if (
      pathIsInside(
        sourceRepositoryRoot,
        installedPackageRealPath,
      )
    ) {
      throw new Error(
        'Installed Rulden package resolves into the source repository.',
      );
    }

    const installedMetadata = JSON.parse(
      await fs.readFile(
        path.join(
          installedPackageRoot,
          'package.json',
        ),
        'utf8',
      ),
    );

    await fs.access(ruldenBinary);

    await fs.rm(
      vendorDirectory,
      {
        recursive: true,
        force: true,
      },
    );

    await fs.rm(
      cacheDirectory,
      {
        recursive: true,
        force: true,
      },
    );

    const commandEnvironment =
      sanitizedEnvironment({
        home: consumerRoot,
      });

    return {
      consumerRoot,
      installedPackageRoot,
      installedPackageRealPath,
      installedYamlRoot,
      installedYamlRealPath,
      installedMetadata,
      ruldenBinary,
      commandEnvironment,
      yamlInstall,
      ruldenInstall,
      vendorDirectory,
      cacheDirectory,
    };
  } catch (error) {
    await fs.rm(
      consumerRoot,
      {
        recursive: true,
        force: true,
      },
    );

    throw error;
  }
}

export function runInstalledRulden(
  consumer,
  args,
) {
  return runCommand(
    consumer.ruldenBinary,
    args,
    {
      cwd: consumer.consumerRoot,
      env: consumer.commandEnvironment,
    },
  );
}

export async function cleanupDistributionFixture({
  fixture,
  consumer,
}) {
  if (consumer?.consumerRoot) {
    await fs.rm(
      consumer.consumerRoot,
      {
        recursive: true,
        force: true,
      },
    );
  }

  if (fixture?.workspaceRoot) {
    await fs.rm(
      fixture.workspaceRoot,
      {
        recursive: true,
        force: true,
      },
    );
  }
}
