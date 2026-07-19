import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  OperatorCommandError,
  assertPullRequestIdentity,
  defaultCommandRunner,
  inspectWorkingTree,
  normalizePullRequest,
  parseStrictFlags,
  readCurrentBranch,
  readLocalRef,
  readProjectVerificationCommand,
  readRemoteRef,
  resolveOperatorRepositoryRoot,
  runCheckedCommand,
  stripOptionalSeparator,
  validateBranchName,
  validateGitOid,
  validatePositiveInteger,
  validateTaskId,
  verifyOperatorRepository,
} from "../src/operator-command.mjs";

const SHA = "a".repeat(40);
const OTHER_SHA = "b".repeat(40);

function result(overrides = {}) {
  return {
    status: 0,
    stdout: "",
    stderr: "",
    error: undefined,
    ...overrides,
  };
}

function expectCode(callback, code) {
  assert.throws(
    callback,
    (error) => (
      error instanceof OperatorCommandError
      && error.code === code
    ),
  );
}

test("basic validators accept canonical values", () => {
  assert.equal(
    validateTaskId("TASK-0062"),
    "TASK-0062",
  );

  assert.equal(
    validatePositiveInteger("126"),
    126,
  );

  assert.equal(
    validateGitOid(SHA),
    SHA,
  );

  assert.equal(
    validateBranchName("task/TASK-0062-example"),
    "task/TASK-0062-example",
  );
});

test("basic validators reject malformed values", () => {
  expectCode(
    () => validateTaskId("TASK-62"),
    "INVALID_TASK_ID",
  );

  expectCode(
    () => validatePositiveInteger("0"),
    "INVALID_POSITIVE_INTEGER",
  );

  expectCode(
    () => validateGitOid("abc"),
    "INVALID_GIT_OID",
  );

  expectCode(
    () => validateBranchName("task/../main"),
    "INVALID_BRANCH_NAME",
  );

  expectCode(
    () => validateBranchName("task bad"),
    "INVALID_BRANCH_NAME",
  );
});

test("optional separator is removed only at the start", () => {
  assert.deepEqual(
    stripOptionalSeparator([
      "--",
      "--id",
      "TASK-0062",
    ]),
    [
      "--id",
      "TASK-0062",
    ],
  );

  assert.deepEqual(
    stripOptionalSeparator([
      "--id",
      "TASK-0062",
    ]),
    [
      "--id",
      "TASK-0062",
    ],
  );
});

test("strict flags support separated and inline values", () => {
  assert.deepEqual(
    parseStrictFlags(
      [
        "--",
        "--id",
        "TASK-0062",
        "--repo-root=/tmp/example",
        "--help",
      ],
      {
        valueFlags: [
          "--id",
          "--repo-root",
        ],
        booleanFlags: [
          "--help",
        ],
      },
    ),
    {
      id: "TASK-0062",
      "repo-root": "/tmp/example",
      help: true,
    },
  );
});

test("strict flags reject invalid argument shapes", () => {
  expectCode(
    () => parseStrictFlags(
      [
        "--unknown",
        "value",
      ],
      {
        valueFlags: [
          "--id",
        ],
      },
    ),
    "UNKNOWN_ARGUMENT",
  );

  expectCode(
    () => parseStrictFlags(
      [
        "--id",
      ],
      {
        valueFlags: [
          "--id",
        ],
      },
    ),
    "MISSING_ARGUMENT_VALUE",
  );

  expectCode(
    () => parseStrictFlags(
      [
        "--id",
        "TASK-0062",
        "--id",
        "TASK-0063",
      ],
      {
        valueFlags: [
          "--id",
        ],
      },
    ),
    "DUPLICATE_ARGUMENT",
  );
});

test("default command runner captures output", () => {
  const commandResult = defaultCommandRunner(
    process.execPath,
    [
      "-e",
      "process.stdout.write('operator-ok')",
    ],
  );

  assert.equal(commandResult.status, 0);
  assert.equal(commandResult.stdout, "operator-ok");
  assert.equal(commandResult.stderr, "");
});

test("checked command rejects non-zero results", () => {
  expectCode(
    () => runCheckedCommand(
      "example",
      [
        "argument",
      ],
      {
        cwd: "/tmp/repository",
        commandRunner: () => result({
          status: 7,
          stderr: "failed",
        }),
      },
    ),
    "COMMAND_FAILED",
  );
});

test("repository root uses explicit Git root", () => {
  const calls = [];

  const repositoryRoot =
    resolveOperatorRepositoryRoot({
      repoRoot: "/tmp/example",
      cwd: "/tmp",
      commandRunner(command, args, options) {
        calls.push({
          command,
          args,
          options,
        });

        return result({
          stdout: "/tmp/example\n",
        });
      },
    });

  assert.equal(
    repositoryRoot,
    "/tmp/example",
  );

  assert.deepEqual(
    calls[0].args,
    [
      "-C",
      "/tmp/example",
      "rev-parse",
      "--show-toplevel",
    ],
  );
});

test("repository root can be discovered from nested cwd", () => {
  assert.equal(
    resolveOperatorRepositoryRoot({
      cwd: "/tmp/example/apps/web",
      commandRunner: () => result({
        stdout: "/tmp/example\n",
      }),
    }),
    "/tmp/example",
  );
});

test("explicit nested root is rejected", () => {
  expectCode(
    () => resolveOperatorRepositoryRoot({
      repoRoot: "/tmp/example/apps/web",
      cwd: "/tmp",
      commandRunner: () => result({
        stdout: "/tmp/example\n",
      }),
    }),
    "EXPLICIT_REPOSITORY_ROOT_MISMATCH",
  );
});

test("current branch discovery rejects detached HEAD", () => {
  assert.equal(
    readCurrentBranch({
      repositoryRoot: "/tmp/example",
      commandRunner: () => result({
        stdout: "main\n",
      }),
    }),
    "main",
  );

  expectCode(
    () => readCurrentBranch({
      repositoryRoot: "/tmp/example",
      commandRunner: () => result(),
    }),
    "DETACHED_HEAD",
  );
});

test("working-tree inspection preserves entries", () => {
  assert.deepEqual(
    inspectWorkingTree({
      repositoryRoot: "/tmp/example",
      commandRunner: () => result({
        stdout: [
          " M docs/TASKS.md",
          "?? temporary.txt",
          "",
        ].join("\n"),
      }),
    }),
    {
      clean: false,
      entries: [
        " M docs/TASKS.md",
        "?? temporary.txt",
      ],
    },
  );

  assert.deepEqual(
    inspectWorkingTree({
      repositoryRoot: "/tmp/example",
      commandRunner: () => result(),
    }),
    {
      clean: true,
      entries: [],
    },
  );
});

test("local ref discovery handles present and absent refs", () => {
  assert.equal(
    readLocalRef({
      repositoryRoot: "/tmp/example",
      ref: "refs/heads/task/example",
      commandRunner: () => result({
        stdout: `${SHA}\n`,
      }),
    }),
    SHA,
  );

  assert.equal(
    readLocalRef({
      repositoryRoot: "/tmp/example",
      ref: "refs/heads/task/missing",
      commandRunner: () => result({
        status: 1,
      }),
    }),
    null,
  );
});

test("remote ref discovery handles present and absent refs", () => {
  const ref = "refs/heads/task/example";

  assert.equal(
    readRemoteRef({
      repositoryRoot: "/tmp/example",
      ref,
      commandRunner: () => result({
        stdout: `${SHA}\t${ref}\n`,
      }),
    }),
    SHA,
  );

  assert.equal(
    readRemoteRef({
      repositoryRoot: "/tmp/example",
      ref,
      commandRunner: () => result({
        status: 2,
      }),
    }),
    null,
  );
});

test("remote ref discovery rejects invalid output", () => {
  const ref = "refs/heads/task/example";

  expectCode(
    () => readRemoteRef({
      repositoryRoot: "/tmp/example",
      ref,
      commandRunner: () => result({
        stdout: [
          `${SHA}\t${ref}`,
          `${SHA}\t${ref}`,
          "",
        ].join("\n"),
      }),
    }),
    "AMBIGUOUS_REMOTE_REF",
  );

  expectCode(
    () => readRemoteRef({
      repositoryRoot: "/tmp/example",
      ref,
      commandRunner: () => result({
        stdout:
          `${SHA}\trefs/heads/task/other\n`,
      }),
    }),
    "REMOTE_REF_MISMATCH",
  );
});

test("pull request metadata is normalized", () => {
  const normalized = normalizePullRequest({
    number: 126,
    state: "open",
    isDraft: false,
    headRefName: "task/TASK-0062-example",
    headRefOid: SHA,
    baseRefName: "main",
    url: "https://example.test/pull/126",
    mergeable: "MERGEABLE",
    mergeStateStatus: "CLEAN",
  });

  assert.equal(normalized.number, 126);
  assert.equal(normalized.state, "OPEN");
  assert.equal(normalized.headRefOid, SHA);
  assert.equal(normalized.baseRefName, "main");
});

test("pull request identity accepts exact metadata", () => {
  const normalized = assertPullRequestIdentity(
    {
      number: 126,
      state: "OPEN",
      isDraft: false,
      headRefName: "task/TASK-0062-example",
      headRefOid: SHA,
      baseRefName: "main",
      url: "https://example.test/pull/126",
    },
    {
      number: 126,
      headRefName: "task/TASK-0062-example",
      headRefOid: SHA,
    },
  );

  assert.equal(normalized.number, 126);
});

test("pull request identity rejects unsafe state", () => {
  const pullRequest = {
    number: 126,
    state: "OPEN",
    isDraft: false,
    headRefName: "task/TASK-0062-example",
    headRefOid: SHA,
    baseRefName: "main",
    url: "https://example.test/pull/126",
  };

  expectCode(
    () => assertPullRequestIdentity(
      {
        ...pullRequest,
        headRefOid: OTHER_SHA,
      },
      {
        headRefOid: SHA,
      },
    ),
    "PULL_REQUEST_HEAD_OID_MISMATCH",
  );

  expectCode(
    () => assertPullRequestIdentity(
      {
        ...pullRequest,
        isDraft: true,
      },
    ),
    "PULL_REQUEST_IS_DRAFT",
  );

  expectCode(
    () => assertPullRequestIdentity(
      {
        ...pullRequest,
        state: "CLOSED",
      },
    ),
    "PULL_REQUEST_STATE_MISMATCH",
  );
});

async function createProjectFixture(context, verifyCommand) {
  const root = await fs.mkdtemp(
    path.join(os.tmpdir(), "forge-operator-verify-"),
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
    path.join(root, ".forge"),
    {
      recursive: true,
    },
  );

  await fs.writeFile(
    path.join(root, ".forge", "project.yaml"),
    [
      "schema_version: 1",
      "commands:",
      `  verify: ${verifyCommand}`,
      "",
    ].join("\n"),
    "utf8",
  );

  return root;
}

test(
  "project verification command is read from consumer repository",
  async (context) => {
    const root = await createProjectFixture(
      context,
      "node --test",
    );

    assert.equal(
      readProjectVerificationCommand(root),
      "node --test",
    );
  },
);

test(
  "verification validates contracts before consumer command",
  async (context) => {
    const root = await createProjectFixture(
      context,
      "node --test",
    );

    const events = [];

    const verification = await verifyOperatorRepository({
      repositoryRoot: root,

      async repositoryValidator(repositoryRoot) {
        events.push([
          "validate",
          repositoryRoot,
        ]);
      },

      commandRunner(command, args, options) {
        events.push([
          "command",
          command,
          args,
          options.cwd,
        ]);

        return result({
          stdout: "tests passed\n",
        });
      },
    });

    assert.deepEqual(
      events,
      [
        [
          "validate",
          root,
        ],
        [
          "command",
          "bash",
          [
            "-lc",
            "node --test",
          ],
          root,
        ],
      ],
    );

    assert.equal(
      verification.command,
      "node --test",
    );
  },
);

test(
  "contract failure prevents consumer verification",
  async () => {
    let commandCalls = 0;

    await assert.rejects(
      verifyOperatorRepository({
        repositoryRoot: "/tmp/example",

        async repositoryValidator() {
          throw new Error(
            "contract validation failed",
          );
        },

        commandRunner() {
          commandCalls += 1;
          return result();
        },
      }),
      /contract validation failed/,
    );

    assert.equal(commandCalls, 0);
  },
);
