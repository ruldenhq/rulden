import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(testDirectory, '../../..');

const read = (relativePath) =>
  fs.readFileSync(path.join(repositoryRoot, relativePath), 'utf8');

test('security workflow uses least privilege and complete history', () => {
  const workflow = read('.github/workflows/security-history-scan.yml');

  assert.match(workflow, /^permissions:\n  contents: read$/m);
  assert.match(workflow, /pull_request:\n    branches:\n      - main/);
  assert.match(workflow, /push:\n    branches:\n      - main/);
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /persist-credentials: false/);
});

test('security workflow pins every external action to an immutable SHA', () => {
  const workflow = read('.github/workflows/security-history-scan.yml');
  const usesLines = workflow
    .split('\n')
    .filter((line) => line.trim().startsWith('uses:'));

  assert.deepEqual(usesLines, [
    '        uses: actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5 # v4.3.1',
  ]);

  assert.match(usesLines[0], /@[0-9a-f]{40}(?:\s|$)/);
});

test('workflow and local operators share one repository-owned runner', () => {
  const workflow = read('.github/workflows/security-history-scan.yml');

  assert.match(
    workflow,
    /bash scripts\/security\/run-secret-history-scan\.sh --ci --repo/,
  );
});

test('runner pins Gitleaks and scans all reachable history with redaction', () => {
  const runner = read('scripts/security/run-secret-history-scan.sh');

  assert.match(runner, /GITLEAKS_VERSION=8\.30\.1/);
  assert.match(
    runner,
    /GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb/,
  );
  assert.match(runner, /--log-opts="--all"/);
  assert.match(runner, /--redact=100/);
  assert.match(runner, /--exit-code 42/);
  assert.doesNotMatch(runner, /set -x|set -o xtrace/);
});

test('runner fails closed and deletes raw scanner material', () => {
  const runner = read('scripts/security/run-secret-history-scan.sh');

  assert.match(runner, /fail_closed\(\)/);
  assert.match(runner, /trap cleanup EXIT/);
  assert.match(runner, /raw_report_persisted=no/);
  assert.match(runner, /raw_scanner_log_persisted=no/);
  assert.match(runner, /exit 2/);
  assert.doesNotMatch(runner, /cat "\$REPORT"|cat \$REPORT/);
  assert.doesNotMatch(runner, /cat "\$SCANNER_LOG"|cat \$SCANNER_LOG/);
});

test('repository configuration extends defaults without allowlists', () => {
  const config = read('.gitleaks.toml');

  assert.equal(
    config,
    [
      'title = "Project Rulden full-history secret scanning"',
      '',
      '[extend]',
      'useDefault = true',
      '',
    ].join('\n'),
  );

  assert.doesNotMatch(config, /allowlist|allowlists/i);
});
