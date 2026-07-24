import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  compareStablePaths,
  discoverTestFiles,
  normalizeTestFile,
  renderTestInventory,
  resolvePackageRoot,
  runTestInventory,
  validateRunnerArgs,
  validateTestInventory,
} from "../src/test-runner.mjs";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(testDirectory, "..");

async function createPackageFixture(testNames = []) {
  const fixtureRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), "forge-test-runner-"),
  );
  const fixtureTestDirectory = path.join(fixtureRoot, "test");

  await fs.mkdir(fixtureTestDirectory, { recursive: true });

  for (const name of testNames) {
    await fs.writeFile(
      path.join(fixtureTestDirectory, name),
      'import test from "node:test";\ntest("fixture", () => {});\n',
      "utf8",
    );
  }

  return fixtureRoot;
}

test("resolvePackageRoot is independent from caller cwd", () => {
  assert.equal(resolvePackageRoot(), packageRoot);
});

test("compareStablePaths uses locale-independent code-point ordering", () => {
  const paths = [
    "test/zeta.test.mjs",
    "test/alpha.test.mjs",
    "test/Alpha.test.mjs",
  ];

  assert.deepEqual(paths.sort(compareStablePaths), [
    "test/Alpha.test.mjs",
    "test/alpha.test.mjs",
    "test/zeta.test.mjs",
  ]);
});

test("validateRunnerArgs accepts no arguments and rejects unknown arguments", () => {
  assert.equal(validateRunnerArgs([]), true);

  assert.throws(
    () => validateRunnerArgs(["--list"]),
    /Unknown test runner arguments: --list/,
  );
});

test("discoverTestFiles returns sorted top-level tests only", async () => {
  const fixtureRoot = await createPackageFixture([
    "zeta.test.mjs",
    "alpha.test.mjs",
    "ignored.mjs",
  ]);

  await fs.mkdir(path.join(fixtureRoot, "test", "nested"), { recursive: true });
  await fs.writeFile(
    path.join(fixtureRoot, "test", "nested", "nested.test.mjs"),
    "",
    "utf8",
  );

  try {
    const discovered = discoverTestFiles(fixtureRoot);

    assert.deepEqual(
      discovered.map((filePath) => path.basename(filePath)),
      ["alpha.test.mjs", "zeta.test.mjs"],
    );
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("discoverTestFiles automatically includes a newly added test", async () => {
  const fixtureRoot = await createPackageFixture(["alpha.test.mjs"]);

  try {
    await fs.writeFile(
      path.join(fixtureRoot, "test", "new.test.mjs"),
      "",
      "utf8",
    );

    assert.deepEqual(
      discoverTestFiles(fixtureRoot).map((filePath) => path.basename(filePath)),
      ["alpha.test.mjs", "new.test.mjs"],
    );
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("validateTestInventory rejects an empty discovered inventory", () => {
  assert.throws(
    () =>
      validateTestInventory({
        packageRoot,
        discoveredFiles: [],
      }),
    /inventory is empty/,
  );
});

test("validateTestInventory rejects duplicate normalized paths", async () => {
  const fixtureRoot = await createPackageFixture(["alpha.test.mjs"]);

  try {
    assert.throws(
      () =>
        validateTestInventory({
          packageRoot: fixtureRoot,
          discoveredFiles: [
            "test/alpha.test.mjs",
            "./test/alpha.test.mjs",
          ],
        }),
      /Duplicate discovered test path/,
    );
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("normalizeTestFile rejects escaping and malformed paths", async () => {
  const fixtureRoot = await createPackageFixture(["alpha.test.mjs"]);

  try {
    assert.throws(
      () => normalizeTestFile(fixtureRoot, "../alpha.test.mjs"),
      /top-level file in test/,
    );
    assert.throws(
      () => normalizeTestFile(fixtureRoot, "test\\alpha.test.mjs"),
      /forward slashes/,
    );
    assert.throws(
      () => normalizeTestFile(fixtureRoot, "test/alpha.mjs"),
      /must end with \.test\.mjs/,
    );
    assert.throws(
      () =>
        normalizeTestFile(
          fixtureRoot,
          "test/alpha.test.mjs./test/beta.test.mjs",
        ),
      /top-level file in test/,
    );
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("normalizeTestFile rejects nonexistent files", async () => {
  const fixtureRoot = await createPackageFixture();

  try {
    assert.throws(
      () => normalizeTestFile(fixtureRoot, "test/missing.test.mjs"),
      /does not exist/,
    );
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("validateTestInventory rejects discovered and execution mismatches", async () => {
  const fixtureRoot = await createPackageFixture([
    "alpha.test.mjs",
    "beta.test.mjs",
  ]);

  try {
    assert.throws(
      () =>
        validateTestInventory({
          packageRoot: fixtureRoot,
          discoveredFiles: [
            "test/alpha.test.mjs",
            "test/beta.test.mjs",
          ],
          executionFiles: ["test/alpha.test.mjs"],
        }),
      /inventory is incomplete/,
    );
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("runTestInventory executes each sorted test exactly once from package root", async () => {
  const fixtureRoot = await createPackageFixture([
    "zeta.test.mjs",
    "alpha.test.mjs",
  ]);
  const calls = [];
  const output = [];

  try {
    const exitCode = runTestInventory({
      packageRoot: fixtureRoot,
      spawn(command, args, options) {
        calls.push({ command, args, options });
        return { status: 0 };
      },
      output(value) {
        output.push(value);
      },
    });

    assert.equal(exitCode, 0);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].command, process.execPath);
    assert.equal(calls[0].options.cwd, fixtureRoot);
    assert.deepEqual(
      calls[0].args.slice(1).map((filePath) => path.basename(filePath)),
      ["alpha.test.mjs", "zeta.test.mjs"],
    );
    assert.equal(new Set(calls[0].args.slice(1)).size, 2);
    assert.match(output.join("\n"), /Total: 2/);
  } finally {
    await fs.rm(fixtureRoot, { recursive: true, force: true });
  }
});

test("renderTestInventory prints deterministic package-relative paths", () => {
  assert.equal(
    renderTestInventory(["test/alpha.test.mjs", "test/beta.test.mjs"]),
    [
      "Rulden Validator test inventory:",
      "- test/alpha.test.mjs",
      "- test/beta.test.mjs",
      "Total: 2",
    ].join("\n"),
  );
});

test("package test script delegates only to the canonical runner", async () => {
  const packageJson = JSON.parse(
    await fs.readFile(path.join(packageRoot, "package.json"), "utf8"),
  );
  const testScript = packageJson.scripts?.test ?? "";

  assert.equal(testScript, "node ./src/test-runner.mjs");
  assert.doesNotMatch(testScript, /\.test\.mjs/);
  assert.doesNotMatch(testScript, /test\.mjs\.\//);
});
