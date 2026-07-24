import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  PromptCommandError,
  buildPrompt,
  parsePromptArgs,
  renderPromptHelp,
  renderPromptRoleList,
  resolveActiveTaskId,
  runPromptCli,
} from "../src/prompt.mjs";

function memoryStream() {
  let value = "";

  return {
    write(chunk) {
      value += String(chunk);
    },
    value() {
      return value;
    },
  };
}

async function createPromptFixture(context) {
  const root = await fs.mkdtemp(
    path.join(os.tmpdir(), "forge-prompt-"),
  );

  context.after(
    () => fs.rm(
      root,
      {
        recursive: true,
        force: true,
      },
    ),
  );

  await fs.mkdir(
    path.join(root, ".forge", "tasks"),
    { recursive: true },
  );

  await fs.mkdir(
    path.join(root, ".forge", "prompts"),
    { recursive: true },
  );

  await fs.mkdir(
    path.join(root, "docs"),
    { recursive: true },
  );

  await fs.writeFile(
    path.join(root, "docs", "TASKS.md"),
    [
      "# Tasks",
      "",
      "## Now",
      "",
      "- [ ] `TASK-0062` - Package-safe routing (`approved`).",
      "",
      "## Next",
      "",
      "- [ ] Run Builder.",
      "",
    ].join("\n"),
  );

  await fs.writeFile(
    path.join(
      root,
      ".forge",
      "tasks",
      "TASK-0062.yaml",
    ),
    [
      "schema_version: 1",
      "id: TASK-0062",
      "title: Package-safe operator routing",
      "status: approved",
      "",
    ].join("\n"),
  );

  for (const role of [
    "planner",
    "builder",
    "tester",
    "reviewer",
    "recovery",
    "implementation-pr",
    "completion-pr",
  ]) {
    await fs.writeFile(
      path.join(
        root,
        ".forge",
        "prompts",
        `${role}.md`,
      ),
      [
        `Role: ${role}`,
        "Task: {{TASK_ID}}",
        "Title: {{TASK_TITLE}}",
        "Repository: {{REPO_PATH}}",
        "Branch: {{BRANCH_NAME}}",
        "PR: {{PR_NUMBER}}",
        "",
      ].join("\n"),
    );
  }

  return root;
}

function commandRunnerFor(root, branch = "task/example") {
  return (command, args) => {
    if (
      command === "git"
      && args.includes("--show-toplevel")
    ) {
      return {
        status: 0,
        stdout: `${root}\n`,
        stderr: "",
      };
    }

    if (
      command === "git"
      && args.join(" ") === "branch --show-current"
    ) {
      return {
        status: 0,
        stdout: `${branch}\n`,
        stderr: "",
      };
    }

    throw new Error(
      `Unexpected command: ${command} ${args.join(" ")}`,
    );
  };
}

test("prompt help and role list preserve the public contract", () => {
  assert.match(
    renderPromptHelp(),
    /rulden prompt ROLE \[TASK_ID\] \[PR_NUMBER\]/,
  );

  assert.deepEqual(
    renderPromptRoleList().split("\n"),
    [
      "planner",
      "builder",
      "tester",
      "reviewer",
      "recovery",
      "implementation-pr",
      "completion-pr",
    ],
  );
});

test("prompt argument parser supports explicit and active task forms", () => {
  assert.deepEqual(
    parsePromptArgs([
      "builder",
      "TASK-0062",
    ]),
    {
      kind: "run",
      role: "builder",
      taskId: "TASK-0062",
      prNumber: null,
      useActiveTask: false,
    },
  );

  assert.deepEqual(
    parsePromptArgs([
      "implementation-pr",
      "126",
    ]),
    {
      kind: "run",
      role: "implementation-pr",
      taskId: null,
      prNumber: 126,
      useActiveTask: true,
    },
  );
});

test("prompt parser rejects unknown roles and malformed arguments", () => {
  assert.throws(
    () => parsePromptArgs(["unknown"]),
    (error) => (
      error instanceof PromptCommandError
      && error.code === "UNKNOWN_PROMPT_ROLE"
    ),
  );

  assert.throws(
    () => parsePromptArgs([
      "builder",
      "TASK-62",
    ]),
    /Expected TASK-XXXX/,
  );

  assert.throws(
    () => parsePromptArgs([
      "builder",
      "TASK-0062",
      "126",
      "extra",
    ]),
    /Too many prompt arguments/,
  );
});

test("active task is resolved from the Now section", async (context) => {
  const root = await createPromptFixture(context);

  assert.equal(
    resolveActiveTaskId(root),
    "TASK-0062",
  );
});

test("explicit prompt rendering uses consumer repository files", async (context) => {
  const root = await createPromptFixture(context);

  const rendered = buildPrompt({
    repositoryRoot: root,
    role: "builder",
    taskId: "TASK-0062",
    commandRunner: commandRunnerFor(
      root,
      "task/TASK-0062-example",
    ),
  });

  assert.match(rendered, /Role: builder/);
  assert.match(rendered, /Task: TASK-0062/);
  assert.match(
    rendered,
    /Title: Package-safe operator routing/,
  );
  assert.match(
    rendered,
    /Branch: task\/TASK-0062-example/,
  );
  assert.match(
    rendered,
    new RegExp(
      `Repository: ${root.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      )}`,
    ),
  );
});

test("CLI renders active-task PR shorthand without mutation", async (context) => {
  const root = await createPromptFixture(context);
  const stdout = memoryStream();
  const stderr = memoryStream();

  const before = await fs.readFile(
    path.join(root, "docs", "TASKS.md"),
    "utf8",
  );

  const exitCode = runPromptCli(
    [
      "implementation-pr",
      "126",
    ],
    {
      cwd: path.join(root, "nested"),
      commandRunner: commandRunnerFor(root),
      stdout,
      stderr,
    },
  );

  const after = await fs.readFile(
    path.join(root, "docs", "TASKS.md"),
    "utf8",
  );

  assert.equal(exitCode, 0);
  assert.equal(stderr.value(), "");
  assert.match(
    stdout.value(),
    /Role: implementation-pr/,
  );
  assert.match(stdout.value(), /PR: 126/);
  assert.equal(after, before);
});

test("CLI help and list do not require a repository", () => {
  const helpOutput = memoryStream();
  const listOutput = memoryStream();
  const stderr = memoryStream();

  assert.equal(
    runPromptCli(
      ["--help"],
      {
        cwd: "/not/a/repository",
        stdout: helpOutput,
        stderr,
      },
    ),
    0,
  );

  assert.equal(
    runPromptCli(
      ["--list"],
      {
        cwd: "/not/a/repository",
        stdout: listOutput,
        stderr,
      },
    ),
    0,
  );

  assert.match(helpOutput.value(), /Rulden prompt generator/);
  assert.match(listOutput.value(), /completion-pr/);
  assert.equal(stderr.value(), "");
});

test("missing consumer prompt template fails deterministically", async (context) => {
  const root = await createPromptFixture(context);
  const stdout = memoryStream();
  const stderr = memoryStream();

  await fs.rm(
    path.join(
      root,
      ".forge",
      "prompts",
      "builder.md",
    ),
  );

  const exitCode = runPromptCli(
    [
      "builder",
      "TASK-0062",
    ],
    {
      cwd: root,
      commandRunner: commandRunnerFor(root),
      stdout,
      stderr,
    },
  );

  assert.equal(exitCode, 1);
  assert.equal(stdout.value(), "");
  assert.match(
    stderr.value(),
    /PROMPT|prompt|Could not read/,
  );
});

test(
  "prompt branch resolution uses GITHUB_HEAD_REF for detached CI checkout",
  async () => {
    const {
      resolvePromptBranchName,
    } = await import(
      "../src/prompt.mjs"
    );

    const branch =
      resolvePromptBranchName({
        repositoryRoot: "/consumer",
        commandRunner: () => ({
          status: 0,
          stdout: "\n",
          stderr: "",
        }),
        environment: {
          GITHUB_HEAD_REF:
            "task/TASK-0062-example",
          GITHUB_REF_NAME:
            "127/merge",
        },
      });

    assert.equal(
      branch,
      "task/TASK-0062-example",
    );
  },
);

test(
  "prompt branch resolution falls back to GITHUB_REF_NAME",
  async () => {
    const {
      resolvePromptBranchName,
    } = await import(
      "../src/prompt.mjs"
    );

    const branch =
      resolvePromptBranchName({
        repositoryRoot: "/consumer",
        commandRunner: () => ({
          status: 0,
          stdout: "",
          stderr: "",
        }),
        environment: {
          GITHUB_HEAD_REF: "",
          GITHUB_REF_NAME: "main",
        },
      });

    assert.equal(
      branch,
      "main",
    );
  },
);

test(
  "prompt branch resolution remains fail-closed outside GitHub",
  async () => {
    const {
      resolvePromptBranchName,
    } = await import(
      "../src/prompt.mjs"
    );

    assert.throws(
      () => resolvePromptBranchName({
        repositoryRoot: "/consumer",
        commandRunner: () => ({
          status: 0,
          stdout: "",
          stderr: "",
        }),
        environment: {},
      }),
      /require an attached Git branch/,
    );
  },
);
