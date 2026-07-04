import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { renderHelp, resolveCommand } from "../src/cli.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(testDir, "..");
const cliPath = path.join(packageRoot, "src", "cli.mjs");
const repoRoot = path.resolve(packageRoot, "../..");

function runCli(args) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd: packageRoot,
    encoding: "utf8",
  });
}

function gitStatus(cwd = repoRoot) {
  const result = spawnSync("git", ["status", "--porcelain"], {
    cwd,
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);

  return result.stdout;
}

test("renderHelp includes the concise Forge commands", () => {
  const help = renderHelp();

  assert.match(help, /forge status/);
  assert.match(help, /forge smoke/);
  assert.match(help, /forge verify/);
  assert.match(help, /forge task new/);
  assert.match(help, /forge artifact new/);
  assert.match(help, /forge prompt ROLE \[TASK_ID\] \[PR_NUMBER\]/);
});

test("help exits successfully", () => {
  const result = runCli(["help"]);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Forge CLI/);
  assert.equal(result.stderr, "");
});

test("unknown command exits non-zero", () => {
  const result = runCli(["does-not-exist"]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown command 'does-not-exist'/);
});

test("resolveCommand maps status to the existing status script", () => {
  assert.deepEqual(resolveCommand(["status"]), {
    kind: "node-script",
    script: "status.mjs",
    args: [],
  });
});

test("resolveCommand maps smoke to the existing workflow smoke script", () => {
  assert.deepEqual(resolveCommand(["smoke"]), {
    kind: "node-script",
    script: "workflow-smoke.mjs",
    args: [],
  });
});

test("resolveCommand maps verify to the existing package verify script", () => {
  assert.deepEqual(resolveCommand(["verify"]), {
    kind: "package-script",
    command: "pnpm",
    args: ["run", "verify"],
  });
});

test("resolveCommand maps task new and strips the optional separator", () => {
  assert.deepEqual(resolveCommand(["task", "new", "--", "--id", "TASK-1234", "--title", "Example"]), {
    kind: "node-script",
    script: "scaffold-task.mjs",
    args: ["--id", "TASK-1234", "--title", "Example"],
  });
});

test("resolveCommand maps task stage", () => {
  assert.deepEqual(resolveCommand(["task", "stage", "--id", "TASK-1234", "--stage", "planner"]), {
    kind: "node-script",
    script: "stage-task.mjs",
    args: ["--id", "TASK-1234", "--stage", "planner"],
  });
});

test("resolveCommand maps task complete", () => {
  assert.deepEqual(resolveCommand(["task", "complete", "--id", "TASK-1234"]), {
    kind: "node-script",
    script: "complete-task.mjs",
    args: ["--id", "TASK-1234"],
  });
});

test("resolveCommand maps artifact new", () => {
  assert.deepEqual(resolveCommand(["artifact", "new", "--type", "plan"]), {
    kind: "node-script",
    script: "scaffold-artifact.mjs",
    args: ["--type", "plan"],
  });
});

test("forge status dispatches successfully", () => {
  const result = runCli(["status"]);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Forge Lifecycle Status/);
});


test("resolveCommand maps prompt to the existing prompt generator", () => {
  assert.deepEqual(resolveCommand(["prompt", "builder", "TASK-0032"]), {
    kind: "prompt-script",
    args: ["builder", "TASK-0032"],
  });
});

test("resolveCommand maps prompt and strips the optional separator", () => {
  assert.deepEqual(resolveCommand(["prompt", "--", "reviewer", "TASK-0032"]), {
    kind: "prompt-script",
    args: ["reviewer", "TASK-0032"],
  });
});

test("resolveCommand maps prompt help alias", () => {
  assert.deepEqual(resolveCommand(["prompt", "help"]), {
    kind: "prompt-script",
    args: ["--help"],
  });
});

test("resolveCommand keeps prompt PR shorthand arguments", () => {
  assert.deepEqual(resolveCommand(["prompt", "implementation-pr", "68"]), {
    kind: "prompt-script",
    args: ["implementation-pr", "68"],
  });
});

test("forge prompt help delegates successfully", () => {
  const result = runCli(["prompt", "--help"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Forge prompt generator/);
  assert.match(result.stdout, /Supported roles:/);
  assert.equal(result.stderr, "");
});

test("forge prompt list delegates successfully", () => {
  const result = runCli(["prompt", "--list"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^planner$/m);
  assert.match(result.stdout, /^builder$/m);
  assert.match(result.stdout, /^completion-pr$/m);
  assert.equal(result.stderr, "");
});

test("forge prompt renders explicit task without mutating the working tree", () => {
  const before = gitStatus();

  const result = runCli(["prompt", "builder", "TASK-0032"]);

  const after = gitStatus();

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-0032/);
  assert.equal(result.stderr, "");
  assert.equal(after, before, "forge prompt must not modify repository state");
});

test("forge prompt forwards explicit PR role arguments", () => {
  const result = runCli(["prompt", "implementation-pr", "TASK-0032", "68"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-0032/);
  assert.match(result.stdout, /68/);
  assert.equal(result.stderr, "");
});

test("forge prompt reports delegated failures", () => {
  const result = runCli(["prompt", "unknown-role", "TASK-0032"]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown role/);
});


test("forge prompt resolves active task shorthand without mutating the working tree", () => {
  const before = gitStatus();

  const result = runCli(["prompt", "builder"]);

  const after = gitStatus();

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-0033/);
  assert.equal(result.stderr, "");
  assert.equal(after, before, "forge prompt active-task shorthand must not modify repository state");
});

test("forge prompt forwards active-task PR shorthand arguments", () => {
  const result = runCli(["prompt", "implementation-pr", "68"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-0033/);
  assert.match(result.stdout, /68/);
  assert.equal(result.stderr, "");
});
