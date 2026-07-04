import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(testDir, '../../..');
const promptScript = join(repoRoot, 'scripts/operator/prompt.sh');

const taskId = 'TASK-0030';
const taskTitle = 'Add prompt generator for Forge roles';
const prNumber = '777';

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    cwd: repoRoot,
    encoding: 'utf8',
    ...options,
  });
}

function runPrompt(args, options = {}) {
  return run('bash', ['scripts/operator/prompt.sh', ...args], options);
}

function gitStatus(cwd = repoRoot) {
  const result = spawnSync('git', ['status', '--porcelain'], {
    cwd,
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

function currentBranch() {
  const result = run('git', ['branch', '--show-current']);

  assert.equal(result.status, 0, result.stderr);

  return result.stdout.trim() || 'BRANCH_NAME';
}

test('prompt generator script has valid shell syntax', () => {
  const result = run('bash', ['-n', promptScript]);

  assert.equal(result.status, 0, result.stderr);
});

test('prompt generator renders every supported role without mutating the working tree', () => {
  const roles = [
    'planner',
    'builder',
    'tester',
    'reviewer',
    'recovery',
    'implementation-pr',
    'completion-pr',
  ];

  const before = gitStatus();
  const rendered = [];

  for (const role of roles) {
    const result = runPrompt([role, taskId, prNumber]);

    assert.equal(result.status, 0, result.stderr);
    assert.notEqual(result.stdout.trim(), '', `${role} rendered empty output`);

    rendered.push(result.stdout);
  }

  const after = gitStatus();

  assert.equal(after, before, 'prompt rendering must not modify the working tree');

  const combined = rendered.join('\n');
  const branchName = currentBranch();

  assert.match(combined, /TASK-0030/);
  assert.match(combined, new RegExp(taskTitle));
  assert.match(combined, new RegExp(repoRoot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(combined, new RegExp(branchName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(combined, new RegExp(prNumber));

  for (const placeholder of [
    '{{TASK_ID}}',
    '{{TASK_TITLE}}',
    '{{REPO_PATH}}',
    '{{BRANCH_NAME}}',
    '{{PR_NUMBER}}',
  ]) {
    assert.equal(
      combined.includes(placeholder),
      false,
      `rendered prompts must not contain unresolved ${placeholder}`,
    );
  }
});

test('prompt generator fails clearly for unknown roles', () => {
  const result = runPrompt(['unknown-role', taskId]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown role/);
});

test('prompt generator fails clearly for invalid task IDs', () => {
  const result = runPrompt(['builder', 'INVALID']);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Task ID must match TASK-0000 format/);
});

test('prompt generator fails clearly for missing task contracts', () => {
  const result = runPrompt(['builder', 'TASK-9999']);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Task contract not found/);
});

test('prompt generator fails clearly for missing templates', () => {
  const tempRoot = join(tmpdir(), `forge-prompt-missing-template-${process.pid}-${Date.now()}`);

  try {
    mkdirSync(join(tempRoot, 'scripts/operator'), { recursive: true });
    mkdirSync(join(tempRoot, '.forge/tasks'), { recursive: true });

    copyFileSync(promptScript, join(tempRoot, 'scripts/operator/prompt.sh'));

    writeFileSync(
      join(tempRoot, '.forge/tasks/TASK-0030.yaml'),
      [
        'schema_version: 1',
        'id: TASK-0030',
        'title: Add prompt generator for Forge roles',
        'status: completed',
        'workflow: .forge/workflows/feature.yaml',
        '',
      ].join('\n'),
    );

    const init = spawnSync('git', ['init'], {
      cwd: tempRoot,
      encoding: 'utf8',
    });

    assert.equal(init.status, 0, init.stderr);

    const result = spawnSync('bash', ['scripts/operator/prompt.sh', 'builder', taskId], {
      cwd: tempRoot,
      encoding: 'utf8',
    });

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Prompt template not found/);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
