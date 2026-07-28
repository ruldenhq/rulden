import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(testDirectory, '../../..');

const read = (relativePath) =>
  fs.readFileSync(path.join(repositoryRoot, relativePath), 'utf8');

function findingRow(readiness, findingId) {
  const line = readiness
    .split('\n')
    .find((candidate) => candidate.startsWith(`| ${findingId} |`));

  assert.ok(line, `Missing finding row ${findingId}`);

  const cells = line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

  assert.equal(cells.length, 8, `${findingId} table shape`);

  return {
    correctiveAction: cells[4],
    dependency: cells[6],
    releaseGate: cells[7],
  };
}

test('release-readiness records the verified governance baseline', () => {
  const readiness = read('docs/RELEASE_READINESS_1_0.md');

  assert.match(
    readiness,
    /## 19B\. TASK-0085 public-governance baseline/,
  );
  assert.match(readiness, /authenticated visibility: `PRIVATE`/);
  assert.match(
    readiness,
    /unauthenticated repository API request: HTTP 404/,
  );
  assert.match(
    readiness,
    /repository Actions policy: all actions allowed/,
  );
  assert.match(
    readiness,
    /repository SHA-pinning enforcement: disabled/,
  );
  assert.match(
    readiness,
    /deployment environments: only `github-pages`/,
  );
  assert.match(
    readiness,
    /private vulnerability reporting endpoint: HTTP 404/,
  );
  assert.match(
    readiness,
    /No remote repository setting was changed while collecting this evidence/,
  );
});

test('open findings use the corrected task dependencies', () => {
  const readiness = read('docs/RELEASE_READINESS_1_0.md');

  const expected = {
    'P1-01': 'TASK-0085',
    'P1-02': 'TASK-0086, TASK-0087',
    'P1-03': 'TASK-0086',
    'P1-04': 'TASK-0086',
    'P1-05': 'TASK-0087',
    'P1-06': 'TASK-0092',
    'P1-07': 'TASK-0085',
    'P1-08': 'TASK-0085',
    'P1-13': 'TASK-0085',
    'P1-14': 'TASK-0087, TASK-0089',
    'P1-15': 'TASK-0089',
    'P1-16': 'TASK-0090',
    'P1-17': 'TASK-0088',
    'P1-18': 'TASK-0088',
    'P2-01': 'TASK-0085',
    'P2-02': 'TASK-0085',
    'P2-03': 'TASK-0087',
    'P2-04': 'TASK-0087',
    'P2-05': 'TASK-0085',
    'P2-06': 'TASK-0085',
    'P2-11': 'Before TASK-0087',
  };

  for (const [findingId, dependency] of Object.entries(expected)) {
    assert.equal(
      findingRow(readiness, findingId).dependency,
      dependency,
      findingId,
    );
  }
});

test('completed findings retain historical closure evidence', () => {
  const readiness = read('docs/RELEASE_READINESS_1_0.md');

  assert.equal(
    findingRow(readiness, 'P1-09').dependency,
    'TASK-0084',
  );
  assert.match(
    findingRow(readiness, 'P1-09').releaseGate,
    /Closed/,
  );

  assert.equal(
    findingRow(readiness, 'P1-10').dependency,
    'TASK-0083',
  );

  for (const findingId of ['P1-11', 'P1-12']) {
    const row = findingRow(readiness, findingId);

    assert.equal(row.dependency, 'TASK-0082');
    assert.match(row.correctiveAction, /Closed by TASK-0082/);
    assert.match(row.releaseGate, /Closed/);
  }

  const privateReporting = findingRow(readiness, 'P1-13');

  assert.equal(privateReporting.dependency, 'TASK-0085');
  assert.match(
    privateReporting.correctiveAction,
    /Closed by TASK-0085/,
  );
  assert.match(
    privateReporting.correctiveAction,
    /enabled=true/,
  );
  assert.match(privateReporting.releaseGate, /Closed/);
});

test('roadmap identifiers remain non-colliding through 1.0', () => {
  const readiness = read('docs/RELEASE_READINESS_1_0.md');

  const headings = [
    ...readiness.matchAll(/^### (TASK-\d{4}) - (.+)$/gm),
  ].map((match) => `${match[1]} - ${match[2]}`);

  const start = headings.findIndex((heading) =>
    heading.startsWith('TASK-0084 - '),
  );

  assert.notEqual(start, -1);

  assert.deepEqual(
    headings.slice(start, start + 10),
    [
      'TASK-0084 - Public CLI help and beta exit baseline',
      'TASK-0085 - Public repository governance',
      'TASK-0086 - npm publisher control',
      'TASK-0087 - First real public beta publication',
      'TASK-0088 - Onboarding and support',
      'TASK-0089 - Clean-room platform matrix',
      'TASK-0090 - Two independent consumers',
      'TASK-0091 - Public beta stabilization',
      'TASK-0092 - Stable 1.0 rehearsal',
      'TASK-0093 - Release Rulden 1.0.0',
    ],
  );

  assert.doesNotMatch(
    readiness,
    /^### TASK-0085 - npm publisher control$/m,
  );
});

test('governance runbook preserves the mutation boundary', () => {
  const runbook = read('docs/GITHUB_PUBLIC_GOVERNANCE_RUNBOOK.md');

  assert.match(
    runbook,
    /does not itself authorize any GitHub mutation/,
  );
  assert.match(
    runbook,
    /require a separate explicit operator\s+approval/,
  );
  assert.match(
    runbook,
    /Contract-driven CLI and workflow for evidence-based AI-assisted software delivery\./,
  );
  assert.match(
    runbook,
    /Keep unset unless ownership and public availability/,
  );
  assert.match(runbook, /unauthenticated HTTP status: 200/);
  assert.match(runbook, /No automatic destructive rollback is allowed/);
  assert.match(runbook, /Do not request `admin:org` scope/);
  assert.match(runbook, /Do not dispatch `npm-publish\.yml`/);
  assert.match(
    runbook,
    /Never record:[\s\S]*access tokens[\s\S]*authorization headers/,
  );
});

test('npm publication workflow references npm-release safely', () => {
  const workflow = read('.github/workflows/npm-publish.yml');

  assert.match(workflow, /^  workflow_dispatch:$/m);
  assert.match(workflow, /^  publish:$/m);
  assert.match(
    workflow,
    /runs-on: ubuntu-latest\r?\n\s+environment: npm-release\r?\n\s+timeout-minutes: 10/,
  );
  assert.match(workflow, /^      contents: read$/m);
  assert.match(workflow, /^      id-token: write$/m);
  assert.match(
    workflow,
    /npm publish "\.\/\$\{TARBALL\}" --provenance --access public --tag beta/,
  );
  assert.doesNotMatch(
    workflow,
    /npm token|NODE_AUTH_TOKEN|NPM_TOKEN/,
  );
});

test('every external workflow action uses an immutable SHA', () => {
  const workflowDirectory = path.join(
    repositoryRoot,
    '.github/workflows',
  );

  const workflowFiles = fs
    .readdirSync(workflowDirectory)
    .filter((fileName) => /\.ya?ml$/.test(fileName))
    .sort();

  assert.ok(workflowFiles.length > 0);

  let usesCount = 0;

  for (const workflowFile of workflowFiles) {
    const workflow = read(`.github/workflows/${workflowFile}`);

    const usesLines = workflow
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('uses:'));

    for (const usesLine of usesLines) {
      usesCount += 1;

      const reference = usesLine
        .slice('uses:'.length)
        .trim()
        .split(/\s+#\s*/u)[0];

      assert.match(
        reference,
        /^[^@\s]+@[0-9a-f]{40}$/,
        `${workflowFile}: ${usesLine}`,
      );
    }
  }

  assert.ok(usesCount > 0);
});

test('pre-mutation documentation and package state remain truthful', () => {
  const security = read('SECURITY.md');
  const strategy = read('docs/REPOSITORY_PUBLICATION_STRATEGY.md');
  const decisions = read('docs/DECISIONS.md');

  const packageMetadata = JSON.parse(
    read('tools/forge-validator/package.json'),
  );

  assert.match(
    security,
    /GitHub private vulnerability reporting is enabled/,
  );
  assert.match(
    security,
    /ruldenhq\/rulden\/security\/advisories\/new/,
  );
  assert.doesNotMatch(
    security,
    /has not yet been verified/,
  );
  assert.match(
    strategy,
    /## TASK-0085 superseding public-governance sequence/,
  );
  assert.match(
    strategy,
    /No automatic visibility rollback is authorized/,
  );
  assert.match(
    decisions,
    /### TASK-0085 roadmap and public-governance boundary/,
  );

  assert.equal(packageMetadata.name, '@ruldenhq/cli');
  assert.equal(packageMetadata.version, '0.7.0-beta.1');
  assert.equal(
    packageMetadata.author,
    'Teslia Oleksandr Oleksiyovych',
  );
});

test('applied governance state records verified remote controls', () => {
  const readiness = read('docs/RELEASE_READINESS_1_0.md');
  const strategy = read('docs/REPOSITORY_PUBLICATION_STRATEGY.md');
  const runbook = read('docs/GITHUB_PUBLIC_GOVERNANCE_RUNBOOK.md');

  assert.match(
    readiness,
    /## 19C\. TASK-0085 applied governance state/,
  );
  assert.match(readiness, /visibility: public/);
  assert.match(readiness, /active ruleset: `19858669`/);
  assert.match(
    readiness,
    /repository SHA-pinning enforcement enabled/,
  );
  assert.match(readiness, /release environment: `npm-release`/);
  assert.match(
    strategy,
    /## TASK-0085 applied governance result/,
  );
  assert.match(runbook, /## Applied TASK-0085 result/);
  assert.match(runbook, /No publication workflow was dispatched/);
});

test('TASK-0085 findings record closure and truthful deferral', () => {
  const readiness = read('docs/RELEASE_READINESS_1_0.md');

  for (const findingId of [
    'P1-01',
    'P1-07',
    'P1-08',
    'P1-13',
    'P2-01',
    'P2-05',
    'P2-06',
  ]) {
    const row = findingRow(readiness, findingId);

    assert.equal(row.dependency, 'TASK-0085');
    assert.match(row.correctiveAction, /Closed by TASK-0085/);
    assert.match(row.releaseGate, /Closed/);
  }

  const homepage = findingRow(readiness, 'P2-02');

  assert.equal(homepage.dependency, 'TASK-0085');
  assert.match(homepage.correctiveAction, /intentionally preserved/);
  assert.match(homepage.releaseGate, /Truthful non-blocking deferral/);
});

test('historical readiness documents identify current status', () => {
  const launch = read('docs/PUBLIC_LAUNCH_READINESS.md');
  const npmBootstrap = read(
    'docs/NPM_TRUSTED_PUBLISHING_BOOTSTRAP.md',
  );

  assert.match(launch, /## Current-state notice/);
  assert.match(launch, /historical pre-public readiness audit/);
  assert.match(
    npmBootstrap,
    /## Current repository-state notice/,
  );
  assert.match(
    npmBootstrap,
    /trusted-publisher configuration[\s\S]*remain unverified/,
  );
});
