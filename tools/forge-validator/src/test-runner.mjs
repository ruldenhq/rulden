#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const srcDir = path.dirname(currentFile);
const defaultPackageRoot = path.resolve(srcDir, "..");
const TEST_FILE_PATTERN = /\.test\.mjs$/;

export function compareStablePaths(left, right) {
  if (left === right) {
    return 0;
  }

  return left < right ? -1 : 1;
}

export function resolvePackageRoot() {
  return defaultPackageRoot;
}

function toPackageRelativePath(packageRoot, absolutePath) {
  return path.relative(packageRoot, absolutePath).split(path.sep).join("/");
}

export function normalizeTestFile(packageRoot, filePath) {
  if (typeof filePath !== "string" || filePath.trim() === "") {
    throw new Error("Test inventory entries must be non-empty strings.");
  }

  if (filePath.includes("\\")) {
    throw new Error(`Test path must use forward slashes: ${filePath}`);
  }

  const absolutePackageRoot = path.resolve(packageRoot);
  const testDirectory = path.join(absolutePackageRoot, "test");
  const absolutePath = path.isAbsolute(filePath)
    ? path.resolve(filePath)
    : path.resolve(absolutePackageRoot, filePath);

  if (path.dirname(absolutePath) !== testDirectory) {
    throw new Error(`Test path must be a top-level file in test/: ${filePath}`);
  }

  if (!TEST_FILE_PATTERN.test(path.basename(absolutePath))) {
    throw new Error(`Test path must end with .test.mjs: ${filePath}`);
  }

  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    throw new Error(`Test file does not exist: ${filePath}`);
  }

  return {
    absolutePath,
    relativePath: toPackageRelativePath(absolutePackageRoot, absolutePath),
  };
}

export function discoverTestFiles(packageRoot = resolvePackageRoot()) {
  const testDirectory = path.join(packageRoot, "test");

  if (!fs.existsSync(testDirectory)) {
    return [];
  }

  return fs
    .readdirSync(testDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && TEST_FILE_PATTERN.test(entry.name))
    .map((entry) => path.join(testDirectory, entry.name))
    .sort(compareStablePaths);
}

function assertUnique(entries, label) {
  const seen = new Set();

  for (const entry of entries) {
    if (seen.has(entry.relativePath)) {
      throw new Error(`Duplicate ${label} test path: ${entry.relativePath}`);
    }

    seen.add(entry.relativePath);
  }
}

export function validateTestInventory({
  packageRoot = resolvePackageRoot(),
  discoveredFiles,
  executionFiles = discoveredFiles,
}) {
  if (!Array.isArray(discoveredFiles) || discoveredFiles.length === 0) {
    throw new Error("Rulden Validator test inventory is empty.");
  }

  if (!Array.isArray(executionFiles) || executionFiles.length === 0) {
    throw new Error("Rulden Validator execution inventory is empty.");
  }

  const discovered = discoveredFiles.map((filePath) =>
    normalizeTestFile(packageRoot, filePath),
  );
  const execution = executionFiles.map((filePath) =>
    normalizeTestFile(packageRoot, filePath),
  );

  assertUnique(discovered, "discovered");
  assertUnique(execution, "execution");

  discovered.sort((left, right) =>
    compareStablePaths(left.relativePath, right.relativePath),
  );
  execution.sort((left, right) =>
    compareStablePaths(left.relativePath, right.relativePath),
  );

  const discoveredPaths = discovered.map((entry) => entry.relativePath);
  const executionPaths = execution.map((entry) => entry.relativePath);

  if (
    discoveredPaths.length !== executionPaths.length ||
    discoveredPaths.some((filePath, index) => filePath !== executionPaths[index])
  ) {
    throw new Error(
      [
        "Rulden Validator test inventory is incomplete.",
        `Discovered: ${discoveredPaths.join(", ")}`,
        `Execution: ${executionPaths.join(", ")}`,
      ].join(" "),
    );
  }

  return {
    absoluteFiles: execution.map((entry) => entry.absolutePath),
    relativeFiles: executionPaths,
  };
}

export function renderTestInventory(relativeFiles) {
  return [
    "Rulden Validator test inventory:",
    ...relativeFiles.map((filePath) => `- ${filePath}`),
    `Total: ${relativeFiles.length}`,
  ].join("\n");
}

export function runTestInventory({
  packageRoot = resolvePackageRoot(),
  discoveredFiles = discoverTestFiles(packageRoot),
  executionFiles = discoveredFiles,
  spawn = spawnSync,
  output = console.log,
}) {
  const inventory = validateTestInventory({
    packageRoot,
    discoveredFiles,
    executionFiles,
  });

  output(renderTestInventory(inventory.relativeFiles));

  const result = spawn(
    process.execPath,
    ["--test", ...inventory.absoluteFiles],
    {
      cwd: packageRoot,
      stdio: "inherit",
      shell: false,
    },
  );

  if (result.error) {
    throw result.error;
  }

  return typeof result.status === "number" ? result.status : 1;
}

export function validateRunnerArgs(argv) {
  if (!Array.isArray(argv)) {
    throw new Error("Test runner arguments must be an array.");
  }

  if (argv.length > 0) {
    throw new Error(`Unknown test runner arguments: ${argv.join(" ")}`);
  }

  return true;
}

export function main(argv = process.argv.slice(2)) {
  try {
    validateRunnerArgs(argv);
    return runTestInventory({});
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    return 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  process.exitCode = main();
}
