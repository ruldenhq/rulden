import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

function runScript(scriptPath, args = []) {
  const result = spawnSync('bash', [scriptPath, ...args], {
    cwd: repoRoot,
    encoding: 'utf8',
  });

  return `${result.stdout}${result.stderr}`;
}

const cases = [
  ['scripts/operator/create-implementation-pr.sh', [], 'rulden pr create-implementation'],
  ['scripts/operator/check-pr.sh', [], 'rulden pr watch'],
  ['scripts/operator/merge-implementation-pr.sh', [], 'rulden pr merge-implementation'],
  ['scripts/operator/create-completion-pr.sh', [], 'rulden pr create-completion'],
  ['scripts/operator/check-completion-pr.sh', [], 'rulden pr watch'],
  ['scripts/operator/merge-completion-pr.sh', [], 'rulden pr merge-completion'],
  ['scripts/operator/post-task-check.sh', [], 'rulden task check'],
  ['scripts/operator/prompt.sh', ['--help'], 'rulden prompt ROLE [TASK_ID] [PR_NUMBER]'],
];

for (const [scriptPath, args, forgeCommand] of cases) {
  test(`${scriptPath} help points to Rulden CLI and labels compatibility usage`, () => {
    const output = runScript(scriptPath, args);

    assert.ok(output.includes('Preferred Rulden command:'));
    assert.ok(output.includes('Compatibility script:'));
    assert.ok(output.includes(forgeCommand));
    assert.match(output, /bash scripts\/operator\//);
  });
}
