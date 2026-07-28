import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(testDirectory, "../../..");
const completedHistoryBaseline =
  "f141e8eb21da27a62e269dd288fa743e5f707e4f";
const completedHistoryFileCount = 429;
const completedHistoryDigest =
  "0500ebcc587a6d3408a079cfb5ba8365768be78ae928dc36a1ff74f92cbdf549";

const read = (relativePath) =>
  fs.readFileSync(path.join(repositoryRoot, relativePath), "utf8");

function compareStablePaths(left, right) {
  if (left < right) {
    return -1;
  }

  if (left > right) {
    return 1;
  }

  return 0;
}

function appendCompletedHistoryFiles(
  absoluteDirectory,
  relativeDirectory,
  output,
) {
  for (
    const entry of fs.readdirSync(
      absoluteDirectory,
      {
        withFileTypes: true,
      },
    )
  ) {
    const absolutePath = path.join(
      absoluteDirectory,
      entry.name,
    );
    const relativePath = path.posix.join(
      relativeDirectory,
      entry.name,
    );

    if (entry.isDirectory()) {
      appendCompletedHistoryFiles(
        absolutePath,
        relativePath,
        output,
      );
      continue;
    }

    assert.equal(
      entry.isFile(),
      true,
      `Unsupported completed-history entry: ${relativePath}`,
    );

    output.push(relativePath);
  }
}

function collectCompletedHistoryPaths() {
  const output = [];

  for (
    let taskNumber = 1;
    taskNumber <= 85;
    taskNumber += 1
  ) {
    const taskId = `TASK-${String(taskNumber).padStart(4, "0")}`;
    const taskRelativePath =
      `.forge/tasks/${taskId}.yaml`;
    const taskAbsolutePath = path.join(
      repositoryRoot,
      taskRelativePath,
    );

    if (fs.existsSync(taskAbsolutePath)) {
      assert.equal(
        fs.statSync(taskAbsolutePath).isFile(),
        true,
        `Invalid completed task contract: ${taskRelativePath}`,
      );

      output.push(taskRelativePath);
    }

    const artifactRelativePath =
      `.forge/artifacts/${taskId}`;
    const artifactAbsolutePath = path.join(
      repositoryRoot,
      artifactRelativePath,
    );

    if (fs.existsSync(artifactAbsolutePath)) {
      assert.equal(
        fs.statSync(artifactAbsolutePath).isDirectory(),
        true,
        `Invalid completed artifact directory: ${artifactRelativePath}`,
      );

      appendCompletedHistoryFiles(
        artifactAbsolutePath,
        artifactRelativePath,
        output,
      );
    }
  }

  return output.sort(compareStablePaths);
}

function digestCompletedHistory(relativePaths) {
  const digest = createHash("sha256");

  for (const relativePath of relativePaths) {
    const pathBytes = Buffer.from(
      relativePath,
      "utf8",
    );
    const fileBytes = fs.readFileSync(
      path.join(repositoryRoot, relativePath),
    );
    const pathLength = Buffer.alloc(8);
    const fileLength = Buffer.alloc(8);

    pathLength.writeBigUInt64BE(
      BigInt(pathBytes.length),
    );
    fileLength.writeBigUInt64BE(
      BigInt(fileBytes.length),
    );

    digest.update(pathLength);
    digest.update(pathBytes);
    digest.update(fileLength);
    digest.update(fileBytes);
  }

  return digest.digest("hex");
}

function beforeMarker(text, marker, label) {
  const markerIndex = text.indexOf(marker);

  assert.notEqual(
    markerIndex,
    -1,
    `${label}: missing boundary marker ${marker}`,
  );

  return text.slice(0, markerIndex);
}

function assertMarkers(text, markers, label) {
  const missing = markers
    .filter(({ pattern }) => !pattern.test(text))
    .map(({ name }) => name);

  assert.deepEqual(
    missing,
    [],
    `${label}: missing semantic markers`,
  );
}

function assertNoStaleClaims(text, label) {
  const stalePatterns = [
    {
      name: "private repository",
      pattern: /(?:repository is private|repository remains private|visibility\s*\|\s*`PRIVATE`)/i,
    },
    {
      name: "absent release environment",
      pattern: /(?:release environment\s*\|\s*Absent|release environment is absent|only `github-pages`)/i,
    },
    {
      name: "unverified vulnerability route",
      pattern: /(?:no verified private vulnerability|private vulnerability reporting has not been tested)/i,
    },
    {
      name: "false npm publication",
      pattern: /(?:is published to npm|npm distribution:\s*published|available from npm)/i,
    },
    {
      name: "unverified product homepage",
      pattern: /https:\/\/rulden\.dev\//i,
    },
  ];

  const found = stalePatterns
    .filter(({ pattern }) => pattern.test(text))
    .map(({ name }) => name);

  assert.deepEqual(
    found,
    [],
    `${label}: stale current-state claims`,
  );
}

test("package metadata and primary READMEs describe the verified beta state", () => {
  const metadata = JSON.parse(
    read("tools/forge-validator/package.json"),
  );

  assert.equal(metadata.name, "@ruldenhq/cli");
  assert.equal(metadata.version, "0.7.0-beta.1");
  assert.equal(
    metadata.homepage,
    "https://github.com/ruldenhq/rulden#readme",
  );
  assert.equal(
    metadata.repository.url,
    "git+https://github.com/ruldenhq/rulden.git",
  );
  assert.equal(metadata.bin.rulden, "./src/cli.mjs");

  assert.doesNotMatch(
    JSON.stringify(metadata),
    /rulden\.dev/i,
  );

  const rootReadme = read("README.md");

  const rootSourceIndex = rootReadme.indexOf(
    "## Quick start from source",
  );
  const rootFutureRegistryIndex = rootReadme.indexOf(
    "### Future registry installation",
  );

  assert.ok(
    rootSourceIndex >= 0,
    "README.md: missing source-checkout Quick Start",
  );
  assert.ok(
    rootFutureRegistryIndex > rootSourceIndex,
    "README.md: future registry guidance must follow source checkout",
  );

  assertMarkers(
    rootReadme,
    [
      {
        name: "research beta",
        pattern: /strict, repository-native research beta/i,
      },
      {
        name: "reference implementation",
        pattern: /research beta and reference implementation/i,
      },
      {
        name: "public repository",
        pattern: /\| Repository \| Public at `ruldenhq\/rulden` \|/,
      },
      {
        name: "unpublished npm package",
        pattern: /\| npm distribution \| Not published \|/,
      },
      {
        name: "source-checkout path",
        pattern: /The npm package is not published\. The verified current path is a source checkout\./,
      },
      {
        name: "no external adoption claim",
        pattern: /\| External adoption \| Not claimed \|/,
      },
      {
        name: "not hosted SaaS",
        pattern: /is not a hosted SaaS product/,
      },
      {
        name: "not autonomous agent",
        pattern: /is not an autonomous coding agent/,
      },
    ],
    "README.md",
  );

  const packageReadme = read("tools/forge-validator/README.md");

  assertMarkers(
    packageReadme,
    [
      {
        name: "public repository",
        pattern: /repository: public at `ruldenhq\/rulden`/,
      },
      {
        name: "unpublished npm package",
        pattern: /npm distribution: not published/,
      },
      {
        name: "source checkout",
        pattern: /current execution path: source checkout/,
      },
    ],
    "package README",
  );

  const sourceIndex = packageReadme.indexOf(
    "## Current source-checkout path",
  );
  const registryIndex = packageReadme.indexOf(
    "## Future registry installation",
  );

  assert.ok(sourceIndex >= 0);
  assert.ok(registryIndex > sourceIndex);

  assertNoStaleClaims(rootReadme, "README.md");
  assertNoStaleClaims(
    beforeMarker(
      packageReadme,
      "## Future registry installation",
      "package README",
    ),
    "package README current region",
  );
});

test("authoritative documentation separates current state from history", () => {
  const readiness = read("docs/RELEASE_READINESS_1_0.md");
  const readinessCurrent = beforeMarker(
    readiness,
    "## Historical baseline - TASK-0081, 2026-07-26",
    "release readiness",
  );

  assertMarkers(
    readinessCurrent,
    [
      {
        name: "public-source status",
        pattern: /PUBLIC SOURCE RESEARCH BETA/,
      },
      {
        name: "public canonical repository",
        pattern: /canonical repository: public at `ruldenhq\/rulden`/,
      },
      {
        name: "unpublished package",
        pattern: /`@ruldenhq\/cli@0\.7\.0-beta\.1` is not published to npm/,
      },
      {
        name: "release environment",
        pattern: /dedicated release environment: `npm-release`/,
      },
      {
        name: "verified vulnerability reporting",
        pattern: /private vulnerability reporting enabled and independently read back/,
      },
      {
        name: "unverified provenance",
        pattern: /npm provenance is unverified/,
      },
    ],
    "release readiness current region",
  );

  assertNoStaleClaims(
    readinessCurrent,
    "release readiness current region",
  );

  const bootstrap = read(
    "docs/NPM_TRUSTED_PUBLISHING_BOOTSTRAP.md",
  );
  const bootstrapCurrent = beforeMarker(
    bootstrap,
    "## Historical verified baseline - 2026-07-25",
    "npm bootstrap",
  );

  assertMarkers(
    bootstrapCurrent,
    [
      {
        name: "public repository",
        pattern: /canonical repository is public/,
      },
      {
        name: "release environment",
        pattern: /`npm-release` environment exists/,
      },
      {
        name: "unverified registry publication",
        pattern: /registry publication,[\s\S]*remain unverified/,
      },
      {
        name: "unverified provenance",
        pattern: /provenance read-back remain unverified/,
      },
    ],
    "npm bootstrap current region",
  );

  assertNoStaleClaims(
    bootstrapCurrent,
    "npm bootstrap current region",
  );

  const distribution = read("docs/DISTRIBUTION.md");
  const distributionCurrent = beforeMarker(
    distribution,
    "## Public package identity",
    "distribution",
  );

  assertMarkers(
    distributionCurrent,
    [
      {
        name: "public repository",
        pattern: /canonical repository: public at `ruldenhq\/rulden`/,
      },
      {
        name: "unpublished npm package",
        pattern: /npm distribution: not published/,
      },
      {
        name: "source checkout",
        pattern: /current executable path: source checkout/,
      },
      {
        name: "release environment",
        pattern: /release environment: `npm-release`/,
      },
      {
        name: "conditional registry instructions",
        pattern: /Registry\s+installation\s+instructions\s+below\s+apply\s+only\s+after\s+a\s+separately\s+approved\s+publication\s+succeeds/,
      },
    ],
    "distribution current region",
  );

  assertNoStaleClaims(
    distributionCurrent,
    "distribution current region",
  );

  const identity = read(
    "docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md",
  );
  const identityCurrent = beforeMarker(
    identity,
    "## 1. Executive decision",
    "identity contract",
  );

  assertMarkers(
    identityCurrent,
    [
      {
        name: "public repository",
        pattern: /current canonical repository is public at `ruldenhq\/rulden`/i,
      },
      {
        name: "unpublished npm package",
        pattern: /is not published to npm/,
      },
      {
        name: "verified homepage",
        pattern: /https:\/\/github\.com\/ruldenhq\/rulden#readme/,
      },
      {
        name: "historical domain boundary",
        pattern: /`rulden\.dev` references remain historical/,
      },
    ],
    "identity current region",
  );

  const security = read("SECURITY.md");

  assert.match(
    security,
    /GitHub private vulnerability reporting is enabled and has been verified/,
  );
  assert.match(
    security,
    /The npm package is not published/,
  );
});

test("engineering case study records implementation depth and product limits", () => {
  const caseStudy = read("docs/ENGINEERING_CASE_STUDY.md");

  assertMarkers(
    caseStudy,
    [
      {
        name: "research-beta reference implementation",
        pattern: /public, repository-native research beta and reference implementation/i,
      },
      {
        name: "no external or commercial validation",
        pattern: /does not claim external adoption, commercial validation/i,
      },
      {
        name: "repository-native architecture",
        pattern: /## Repository-native architecture/,
      },
      {
        name: "lifecycle validation",
        pattern: /## Deterministic lifecycle validation/,
      },
      {
        name: "Git and GitHub safety",
        pattern: /## Git and pull-request safety/,
      },
      {
        name: "retry and recovery",
        pattern: /## Retry ownership and ambiguous-state recovery/,
      },
      {
        name: "diagnostic sanitization",
        pattern: /Diagnostic security and output bounds/,
      },
      {
        name: "testing strategy",
        pattern: /## Verification strategy/,
      },
      {
        name: "repository governance",
        pattern: /repository governance/i,
      },
      {
        name: "supply-chain security",
        pattern: /supply[- ]chain/i,
      },
      {
        name: "self-dogfooding",
        pattern: /## What self-dogfooding established/,
      },
      {
        name: "process-heavy friction",
        pattern: /too process-heavy for broad adoption/i,
      },
      {
        name: "substantial implementation",
        pattern: /technical implementation is substantial/i,
      },
      {
        name: "intentional publication pause",
        pattern: /Publication of the current CLI API is intentionally paused/,
      },
    ],
    "engineering case study",
  );
});

test("product evolution keeps the next experiment separate and unimplemented", () => {
  const evolution = read("docs/PRODUCT_EVOLUTION.md");

  assertMarkers(
    evolution,
    [
      {
        name: "planned and unimplemented",
        pattern: /planned research\. It is not implemented/i,
      },
      {
        name: "separate repository",
        pattern: /separate repository/i,
      },
      {
        name: "not Rulden runtime",
        pattern: /will not use Rulden as its runtime framework/i,
      },
      {
        name: "no mandatory Rulden lifecycle",
        pattern: /will not use the Rulden lifecycle as a\s+mandatory development process/i,
      },
      {
        name: "no role model",
        pattern: /role model/i,
      },
      {
        name: "no artifact graph",
        pattern: /artifact graph/i,
      },
      {
        name: "no completion-PR flow",
        pattern: /completion-PR flow/i,
      },
      {
        name: "no forge namespace",
        pattern: /will not use[\s\S]*`\.forge`/i,
      },
      {
        name: "safe subprocess execution",
        pattern: /safe subprocess execution/i,
      },
      {
        name: "bounded diagnostics",
        pattern: /bounded diagnostics/i,
      },
      {
        name: "redaction",
        pattern: /redaction/i,
      },
      {
        name: "Git identity checks",
        pattern: /Git identity checks/i,
      },
      {
        name: "atomic operations",
        pattern: /atomic operations/i,
      },
      {
        name: "fixture testing",
        pattern: /fixture testing/i,
      },
      {
        name: "release-security patterns",
        pattern: /release-security and provenance patterns/i,
      },
      {
        name: "audit candidates",
        pattern: /audit candidates/i,
      },
    ],
    "product evolution",
  );

  assert.doesNotMatch(
    evolution,
    /the next product (?:is|has been) implemented/i,
  );
});

test("completed TASK-0001 through TASK-0085 evidence remains unchanged", () => {
  const protectedPaths = collectCompletedHistoryPaths();

  assert.equal(
    protectedPaths.length,
    completedHistoryFileCount,
    `Completed-history file inventory differs from baseline ${completedHistoryBaseline}`,
  );

  assert.equal(
    digestCompletedHistory(protectedPaths),
    completedHistoryDigest,
    `Completed TASK-0001 through TASK-0085 evidence differs from baseline ${completedHistoryBaseline}`,
  );
});

test("executive demo is short, truthful, and reproducibly fail-closed", () => {
  const demo = read("docs/EXECUTIVE_DEMO.md");

  assertMarkers(
    demo,
    [
      {
        name: "three-to-five-minute duration",
        pattern: /target duration is approximately 3 to 5 minutes/i,
      },
      {
        name: "fail-closed demonstration",
        pattern: /Demonstrate fail-closed validation/,
      },
      {
        name: "isolated repository copy",
        pattern: /git archive --format=tar HEAD/,
      },
      {
        name: "evidence removal",
        pattern: /review-report-001\.md/,
      },
      {
        name: "expected validation failure",
        pattern: /Rulden contract validation failed with 2 error\(s\)/,
      },
      {
        name: "restored valid state",
        pattern: /baseline_rc=0 failure_rc=1 restored_rc=0/,
      },
      {
        name: "unpublished npm status",
        pattern: /not published to npm/i,
      },
      {
        name: "not SaaS",
        pattern: /not (?:a )?hosted SaaS/i,
      },
      {
        name: "not autonomous agent",
        pattern: /not (?:an\s+)?autonomous coding agent/i,
      },
    ],
    "executive demo",
  );
});

test("Pages and release checklist preserve the executive-review boundary", () => {
  const textDemo = read("docs/DEMO.md");
  const pagesGuide = read("docs/GITHUB_PAGES_DEMO.md");
  const pagesHtml = read("docs/pages-demo/index.html");
  const checklist = read("docs/PUBLIC_RELEASE_CHECKLIST.md");

  assert.match(
    textDemo,
    /strict eight-stage maximum-traceability research workflow/,
  );
  assert.match(
    textDemo,
    /not the planned default user experience for ordinary teams/,
  );

  assert.match(
    pagesGuide,
    /maximum traceability rather than the proposed default UX for ordinary teams/,
  );
  assert.match(
    pagesGuide,
    /not routine workflow minimalism/,
  );

  assert.match(
    pagesHtml,
    /Rulden - Maximum-Traceability Research Workflow/,
  );
  assert.match(
    pagesHtml,
    /not the planned default user/,
  );
  assert.match(
    pagesHtml,
    /experience for ordinary development teams/,
  );

  assertMarkers(
    checklist,
    [
      {
        name: "public repository",
        pattern: /canonical repository is public at `ruldenhq\/rulden`/i,
      },
      {
        name: "unpublished npm package",
        pattern: /`@ruldenhq\/cli@0\.7\.0-beta\.1` is not published to npm/,
      },
      {
        name: "source checkout",
        pattern: /Source checkout is the current executable path/,
      },
      {
        name: "release environment",
        pattern: /Dedicated release environment `npm-release` exists/,
      },
      {
        name: "research workflow",
        pattern: /maximum-traceability research workflow/,
      },
    ],
    "public release checklist",
  );
});
