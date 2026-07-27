import assert from "node:assert/strict";
import test from "node:test";
import {
  OperatorRetryError,
} from "../src/operator-retry.mjs";

import {
  CompletionPrStateError,
  classifyCompletionPrState,
  completionBranchForTask,
  deriveAllowedCompletionEvidence,
  discoverCompletionPrState,
  executeCompletionPr,
  parseCompletionPrArgs,
  resolveCompletionRepositoryRoot,
  validateCompletionInventory,
  verifyCompletionRepository,
  renderCompletionPrError,
} from "../src/completion-pr.mjs";

const TASK_ID = "TASK-0061";
const BRANCH = "chore/complete-TASK-0061";
const MAIN_HEAD = "1".repeat(40);
const LOCAL_HEAD = "2".repeat(40);
const OTHER_HEAD = "3".repeat(40);

function preparedLocal(overrides = {}) {
  return {
    head: LOCAL_HEAD,
    parentHeads: [MAIN_HEAD],
    taskStatus: "completed",
    changedFiles: [
      `.forge/tasks/${TASK_ID}.yaml`,
      "docs/TASKS.md",
    ],
    ...overrides,
  };
}

function snapshot(overrides = {}) {
  return {
    taskId: TASK_ID,
    branchName: BRANCH,
    currentBranch: "main",
    clean: true,
    dirtyPaths: [],
    mainHead: MAIN_HEAD,
    mainTaskStatus: "ready_for_pr",
    localBranch: null,
    remoteHead: null,
    pullRequests: [],
    allowedAdditionalFiles: [],
    ...overrides,
  };
}

function pullRequest(overrides = {}) {
  return {
    number: 125,
    state: "OPEN",
    isDraft: false,
    headRefName: BRANCH,
    headRefOid: LOCAL_HEAD,
    baseRefName: "main",
    url: "https://example.test/pull/125",
    ...overrides,
  };
}

function expectCode(callback, code) {
  assert.throws(
    callback,
    (error) =>
      error instanceof CompletionPrStateError &&
      error.code === code,
  );
}

test("completionBranchForTask returns the canonical branch", () => {
  assert.equal(
    completionBranchForTask(TASK_ID),
    BRANCH,
  );
});

test("fresh state is selected when no completion state exists", () => {
  assert.deepEqual(
    classifyCompletionPrState(snapshot()),
    {
      kind: "FRESH",
      currentBranch: "main",
      requiresPush: true,
      requiresPrCreation: true,
    },
  );
});

test("dirty worktree fails before recovery classification", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          currentBranch: "task/example",
          clean: false,
          dirtyPaths: ["docs/TASKS.md"],
        }),
      ),
    "DIRTY_WORKTREE",
  );
});

test("prepared local branch is reusable", () => {
  const result = classifyCompletionPrState(
    snapshot({
      localBranch: preparedLocal(),
    }),
  );

  assert.equal(result.kind, "PREPARED_LOCAL");
  assert.equal(result.localHead, LOCAL_HEAD);
  assert.equal(result.requiresPush, true);
});

test("prepared branch must be based directly on exact main", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          localBranch: preparedLocal({
            parentHeads: [OTHER_HEAD],
          }),
        }),
      ),
    "INVALID_COMPLETION_TOPOLOGY",
  );
});

test("merge topology is rejected for a prepared branch", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          localBranch: preparedLocal({
            parentHeads: [MAIN_HEAD, OTHER_HEAD],
          }),
        }),
      ),
    "INVALID_COMPLETION_TOPOLOGY",
  );
});

test("prepared branch requires completed task status", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          localBranch: preparedLocal({
            taskStatus: "ready_for_pr",
          }),
        }),
      ),
    "INVALID_COMPLETION_TASK_STATUS",
  );
});

test("completion inventory requires task contract and board", () => {
  expectCode(
    () =>
      validateCompletionInventory({
        taskId: TASK_ID,
        changedFiles: ["docs/TASKS.md"],
      }),
    "MISSING_COMPLETION_FILES",
  );
});

test("completion inventory rejects implementation files", () => {
  expectCode(
    () =>
      validateCompletionInventory({
        taskId: TASK_ID,
        changedFiles: [
          `.forge/tasks/${TASK_ID}.yaml`,
          "docs/TASKS.md",
          "tools/forge-validator/src/example.mjs",
        ],
      }),
    "UNEXPECTED_COMPLETION_FILES",
  );
});

test("completion inventory permits explicit task-allowed evidence", () => {
  assert.deepEqual(
    validateCompletionInventory({
      taskId: TASK_ID,
      changedFiles: [
        `.forge/tasks/${TASK_ID}.yaml`,
        "docs/DOGFOODING_BACKLOG.md",
        "docs/TASKS.md",
      ],
      allowedAdditionalFiles: [
        "docs/DOGFOODING_BACKLOG.md",
      ],
    }),
    [
      `.forge/tasks/${TASK_ID}.yaml`,
      "docs/DOGFOODING_BACKLOG.md",
      "docs/TASKS.md",
    ].sort(),
  );
});

test("matching remote HEAD skips push", () => {
  const result = classifyCompletionPrState(
    snapshot({
      localBranch: preparedLocal(),
      remoteHead: LOCAL_HEAD,
    }),
  );

  assert.equal(result.kind, "REMOTE_MATCH");
  assert.equal(result.requiresPush, false);
  assert.equal(result.requiresPrCreation, true);
});

test("divergent remote HEAD fails closed", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          localBranch: preparedLocal(),
          remoteHead: OTHER_HEAD,
        }),
      ),
    "LOCAL_REMOTE_HEAD_MISMATCH",
  );
});

test("existing open PR is reused", () => {
  const result = classifyCompletionPrState(
    snapshot({
      localBranch: preparedLocal(),
      remoteHead: LOCAL_HEAD,
      pullRequests: [pullRequest()],
    }),
  );

  assert.equal(result.kind, "OPEN_PR");
  assert.equal(result.pullRequest.number, 125);
  assert.equal(result.requiresPush, false);
  assert.equal(result.requiresPrCreation, false);
});

test("open PR requires a locally validated branch", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          remoteHead: LOCAL_HEAD,
          pullRequests: [pullRequest()],
        }),
      ),
    "OPEN_PR_REQUIRES_LOCAL_VALIDATION",
  );
});

test("open PR HEAD must match remote branch", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          localBranch: preparedLocal(),
          remoteHead: LOCAL_HEAD,
          pullRequests: [
            pullRequest({
              headRefOid: OTHER_HEAD,
            }),
          ],
        }),
      ),
    "PULL_REQUEST_HEAD_OID_MISMATCH",
  );
});

test("merged PR returns idempotent success guidance", () => {
  const result = classifyCompletionPrState(
    snapshot({
      mainTaskStatus: "completed",
      pullRequests: [
        pullRequest({
          state: "MERGED",
        }),
      ],
    }),
  );

  assert.equal(result.kind, "MERGED");
  assert.equal(
    result.nextCommand,
    "rulden task check -- --id TASK-0061",
  );
});

test("closed-unmerged PR fails closed", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          pullRequests: [
            pullRequest({
              state: "CLOSED",
            }),
          ],
        }),
      ),
    "CLOSED_UNMERGED_COMPLETION_PR",
  );
});

test("multiple matching PRs are ambiguous", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          pullRequests: [
            pullRequest(),
            pullRequest({
              number: 126,
              state: "CLOSED",
            }),
          ],
        }),
      ),
    "AMBIGUOUS_COMPLETION_PULL_REQUESTS",
  );
});

test("remote branch without local validation fails closed", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          remoteHead: LOCAL_HEAD,
        }),
      ),
    "REMOTE_BRANCH_WITHOUT_LOCAL_VALIDATION",
  );
});

test("noncanonical completion branch is rejected", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
          branchName: "chore/complete-something-else",
        }),
      ),
    "INVALID_COMPLETION_BRANCH",
  );
});


test("additional completion evidence must be documentation", () => {
  expectCode(
    () =>
      validateCompletionInventory({
        taskId: TASK_ID,
        changedFiles: [
          `.forge/tasks/${TASK_ID}.yaml`,
          "docs/TASKS.md",
          "tools/forge-validator/src/example.mjs",
        ],
        allowedAdditionalFiles: [
          "tools/forge-validator/src/example.mjs",
        ],
      }),
    "UNSAFE_ADDITIONAL_COMPLETION_FILES",
  );
});

test("deriveAllowedCompletionEvidence keeps only documentation", () => {
  assert.deepEqual(
    deriveAllowedCompletionEvidence({
      taskId: TASK_ID,
      allowedFiles: [
        `.forge/tasks/${TASK_ID}.yaml`,
        "docs/TASKS.md",
        "docs/DOGFOODING_BACKLOG.md",
        "docs/releases/v0.6.1.md",
        "tools/forge-validator/src/example.mjs",
      ],
    }),
    [
      "docs/DOGFOODING_BACKLOG.md",
      "docs/releases/v0.6.1.md",
    ],
  );
});

function createDiscoveryRunner({
  dirty = false,
  local = true,
  remoteCompletionHead = null,
  pullRequests = [],
} = {}) {
  const calls = [];

  const mainTask = [
    "schema_version: 1",
    `id: ${TASK_ID}`,
    "title: Fixture task",
    "status: ready_for_pr",
    "allowed_files:",
    `  - .forge/tasks/${TASK_ID}.yaml`,
    "  - docs/TASKS.md",
    "  - docs/DOGFOODING_BACKLOG.md",
    "protected_files: []",
    "",
  ].join("\n");

  const completedTask = mainTask.replace(
    "status: ready_for_pr",
    "status: completed",
  );

  function runner(command, args) {
    calls.push({
      command,
      args: [...args],
    });

    const joined = `${command} ${args.join(" ")}`;

    if (joined === "git branch --show-current") {
      return {
        status: 0,
        stdout: "main\n",
        stderr: "",
      };
    }

    if (
      joined
      === "git status --porcelain=v1 --untracked-files=all"
    ) {
      return {
        status: 0,
        stdout: dirty
          ? " M docs/TASKS.md\n"
          : "",
        stderr: "",
      };
    }

    if (
      joined
      === "git rev-parse refs/heads/main"
    ) {
      return {
        status: 0,
        stdout: `${MAIN_HEAD}\n`,
        stderr: "",
      };
    }

    if (
      joined
      === "git ls-remote origin refs/heads/main"
    ) {
      return {
        status: 0,
        stdout: (
          `${MAIN_HEAD}\trefs/heads/main\n`
        ),
        stderr: "",
      };
    }

    if (
      joined
      === `git show refs/heads/main:.forge/tasks/${TASK_ID}.yaml`
    ) {
      return {
        status: 0,
        stdout: mainTask,
        stderr: "",
      };
    }

    if (
      joined
      === "git show refs/heads/main:.forge/project.yaml"
    ) {
      return {
        status: 0,
        stdout: [
          "schema_version: 1",
          "commands:",
          "  verify: pnpm test",
          "",
        ].join("\n"),
        stderr: "",
      };
    }

    if (
      command === "git"
      && args[0] === "cat-file"
      && args[1] === "-e"
    ) {
      return {
        status: 0,
        stdout: "",
        stderr: "",
      };
    }

    if (
      joined
      === `git show-ref --verify --quiet refs/heads/${BRANCH}`
    ) {
      return {
        status: local ? 0 : 1,
        stdout: "",
        stderr: "",
      };
    }

    if (
      joined
      === `git rev-parse refs/heads/${BRANCH}`
    ) {
      return {
        status: 0,
        stdout: `${LOCAL_HEAD}\n`,
        stderr: "",
      };
    }

    if (
      joined
      === `git show -s --format=%P ${LOCAL_HEAD}`
    ) {
      return {
        status: 0,
        stdout: `${MAIN_HEAD}\n`,
        stderr: "",
      };
    }

    if (
      joined
      === `git show refs/heads/${BRANCH}:.forge/tasks/${TASK_ID}.yaml`
    ) {
      return {
        status: 0,
        stdout: completedTask,
        stderr: "",
      };
    }

    if (
      joined
      === `git diff-tree --no-commit-id --name-only -r ${LOCAL_HEAD}`
    ) {
      return {
        status: 0,
        stdout: [
          `.forge/tasks/${TASK_ID}.yaml`,
          "docs/TASKS.md",
          "",
        ].join("\n"),
        stderr: "",
      };
    }

    if (
      joined
      === `git ls-remote --heads origin refs/heads/${BRANCH}`
    ) {
      return {
        status: 0,
        stdout: remoteCompletionHead
          ? (
              `${remoteCompletionHead}`
              + `\trefs/heads/${BRANCH}\n`
            )
          : "",
        stderr: "",
      };
    }

    if (
      command === "gh"
      && args[0] === "pr"
      && args[1] === "list"
    ) {
      return {
        status: 0,
        stdout: JSON.stringify(pullRequests),
        stderr: "",
      };
    }

    return {
      status: 1,
      stdout: "",
      stderr: `Unexpected command: ${joined}`,
    };
  }

  return {
    calls,
    runner,
  };
}

test("discovery classifies a prepared local branch", () => {
  const fixture = createDiscoveryRunner();

  const result = discoverCompletionPrState({
    repositoryRoot: "/repo",
    taskId: TASK_ID,
    branchName: BRANCH,
    commandRunner: fixture.runner,
  });

  assert.equal(
    result.classification.kind,
    "PREPARED_LOCAL",
  );

  assert.equal(
    result.verifyCommand,
    "pnpm test",
  );

  assert.deepEqual(
    result.allowedAdditionalFiles,
    [
      "docs/DOGFOODING_BACKLOG.md",
    ],
  );
});

test("discovery is read-only before classification failure", () => {
  const fixture = createDiscoveryRunner({
    dirty: true,
  });

  expectCode(
    () =>
      discoverCompletionPrState({
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        commandRunner: fixture.runner,
      }),
    "DIRTY_WORKTREE",
  );

  const rendered = fixture.calls.map(
    ({ command, args }) =>
      `${command} ${args.join(" ")}`,
  );

  for (const forbidden of [
    "git switch",
    "git checkout",
    "git commit",
    "git push",
    "git reset",
    "git rebase",
    "gh pr create",
    "gh pr merge",
  ]) {
    assert.equal(
      rendered.some(
        (line) => line.startsWith(forbidden),
      ),
      false,
      forbidden,
    );
  }
});

test("discovery fails when local and remote main differ", () => {
  const fixture = createDiscoveryRunner();

  const runner = (command, args, options) => {
    if (
      command === "git"
      && args.join(" ")
        === "ls-remote origin refs/heads/main"
    ) {
      return {
        status: 0,
        stdout: `${OTHER_HEAD}\trefs/heads/main\n`,
        stderr: "",
      };
    }

    return fixture.runner(
      command,
      args,
      options,
    );
  };

  expectCode(
    () =>
      discoverCompletionPrState({
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        commandRunner: runner,
      }),
    "MAIN_REMOTE_HEAD_MISMATCH",
  );
});

test("discovery reuses matching remote state after local validation", () => {
  const fixture = createDiscoveryRunner({
    remoteCompletionHead: LOCAL_HEAD,
  });

  const result = discoverCompletionPrState({
    repositoryRoot: "/repo",
    taskId: TASK_ID,
    branchName: BRANCH,
    commandRunner: fixture.runner,
  });

  assert.equal(
    result.classification.kind,
    "REMOTE_MATCH",
  );

  assert.equal(
    result.classification.requiresPush,
    false,
  );
});


test("parseCompletionPrArgs derives the canonical branch", () => {
  assert.deepEqual(
    parseCompletionPrArgs([
      "--id",
      TASK_ID,
    ]),
    {
      help: false,
      repositoryRoot: null,
      taskId: TASK_ID,
      branchName: BRANCH,
    },
  );
});

test("parseCompletionPrArgs accepts optional separator and equals forms", () => {
  assert.deepEqual(
    parseCompletionPrArgs([
      "--",
      "--repo-root=/repo",
      `--id=${TASK_ID}`,
      `--branch=${BRANCH}`,
    ]),
    {
      help: false,
      repositoryRoot: "/repo",
      taskId: TASK_ID,
      branchName: BRANCH,
    },
  );
});

test("parseCompletionPrArgs rejects duplicate options", () => {
  assert.throws(
    () =>
      parseCompletionPrArgs([
        "--id",
        TASK_ID,
        "--id",
        TASK_ID,
      ]),
    /Argument may only be provided once: --id/,
  );
});

test("parseCompletionPrArgs rejects unknown options", () => {
  assert.throws(
    () =>
      parseCompletionPrArgs([
        "--id",
        TASK_ID,
        "--unknown",
        "value",
      ]),
    /Unknown argument: --unknown/,
  );
});

test("parseCompletionPrArgs rejects missing option values", () => {
  assert.throws(
    () =>
      parseCompletionPrArgs([
        "--id",
      ]),
    /Missing value for --id/,
  );
});

test("resolveCompletionRepositoryRoot uses git root", () => {
  const result =
    resolveCompletionRepositoryRoot({
      cwd: "/nested/path",
      commandRunner(
        command,
        args,
        options,
      ) {
        assert.equal(command, "git");

        assert.deepEqual(
          args,
          [
            "rev-parse",
            "--show-toplevel",
          ],
        );

        assert.equal(
          options.cwd,
          "/nested/path",
        );

        return {
          status: 0,
          stdout: "/repo\n",
          stderr: "",
        };
      },
    });

  assert.equal(result, "/repo");
});

test("verification stops before project command on contract failure", async () => {
  const commands = [];

  await assert.rejects(
    () =>
      verifyCompletionRepository({
        repositoryRoot: "/repo",
        verifyCommand: "pnpm test",
        commandRunner(
          command,
          args,
        ) {
          commands.push([
            command,
            ...args,
          ]);

          return {
            status: 0,
            stdout: "",
            stderr: "",
          };
        },
        async validateRepositoryFn() {
          return {
            ok: false,
            errors: [
              "fixture contract error",
            ],
          };
        },
      }),
    (error) => (
      error
        instanceof CompletionPrStateError
      && error.code
        === "FORGE_CONTRACT_VALIDATION_FAILED"
    ),
  );

  assert.deepEqual(commands, []);
});

test("verification runs project command from repository root", async () => {
  const commands = [];

  const result =
    await verifyCompletionRepository({
      repositoryRoot: "/repo",
      verifyCommand: "pnpm test",
      async validateRepositoryFn() {
        return {
          ok: true,
          errors: [],
        };
      },
      commandRunner(
        command,
        args,
        options,
      ) {
        commands.push({
          command,
          args,
          cwd: options.cwd,
        });

        return {
          status: 0,
          stdout: "",
          stderr: "",
        };
      },
    });

  assert.deepEqual(
    commands,
    [
      {
        command: "bash",
        args: [
          "-lc",
          "pnpm test",
        ],
        cwd: "/repo",
      },
    ],
  );

  assert.equal(
    result.validationPassed,
    true,
  );
});


test("executeCompletionPr reuses an open PR without mutation", async () => {
  const commands = [];

  const result = await executeCompletionPr({
    repositoryRoot: "/repo",
    taskId: TASK_ID,
    branchName: BRANCH,
    commandRunner(command, args) {
      commands.push([
        command,
        ...args,
      ]);

      return {
        status: 0,
        stdout: "",
        stderr: "",
      };
    },
    discoverStateFn() {
      return {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        classification: {
          kind: "OPEN_PR",
          pullRequest: {
            number: 125,
            url: "https://example.test/pr/125",
          },
        },
      };
    },
  });

  assert.equal(result.prNumber, 125);
  assert.equal(
    result.prUrl,
    "https://example.test/pr/125",
  );
  assert.deepEqual(commands, []);
});

test("executeCompletionPr completes the fresh lifecycle", async () => {
  const states = [
    {
      repositoryRoot: "/repo",
      taskId: TASK_ID,
      branchName: BRANCH,
      currentBranch: "main",
      verifyCommand: "pnpm test",
      allowedAdditionalFiles: [],
      classification: {
        kind: "FRESH",
      },
    },
    {
      repositoryRoot: "/repo",
      taskId: TASK_ID,
      branchName: BRANCH,
      currentBranch: BRANCH,
      verifyCommand: "pnpm test",
      allowedAdditionalFiles: [],
      classification: {
        kind: "PREPARED_LOCAL",
      },
    },
    {
      repositoryRoot: "/repo",
      taskId: TASK_ID,
      branchName: BRANCH,
      currentBranch: BRANCH,
      verifyCommand: "pnpm test",
      allowedAdditionalFiles: [],
      classification: {
        kind: "REMOTE_MATCH",
      },
    },
    {
      repositoryRoot: "/repo",
      taskId: TASK_ID,
      branchName: BRANCH,
      currentBranch: BRANCH,
      verifyCommand: "pnpm test",
      allowedAdditionalFiles: [],
      classification: {
        kind: "OPEN_PR",
        pullRequest: {
          number: 126,
          url: "https://example.test/pr/126",
        },
      },
    },
  ];

  const commands = [];
  const completions = [];
  const verifications = [];
  let statusCalls = 0;

  const result = await executeCompletionPr({
    repositoryRoot: "/repo",
    taskId: TASK_ID,
    branchName: BRANCH,
    discoverStateFn() {
      const state = states.shift();

      assert.ok(
        state,
        "Unexpected discovery call",
      );

      return state;
    },
    async completeTaskFn(options) {
      completions.push(options);
    },
    async verifyRepositoryFn(options) {
      verifications.push({
        repositoryRoot:
          options.repositoryRoot,
        verifyCommand:
          options.verifyCommand,
      });
    },
    commandRunner(command, args) {
      commands.push([
        command,
        ...args,
      ]);

      if (
        command === "git"
        && args.join(" ")
          === "status --porcelain=v1 --untracked-files=all"
      ) {
        statusCalls += 1;

        return {
          status: 0,
          stdout: statusCalls === 1
            ? ""
            : [
                ` M .forge/tasks/${TASK_ID}.yaml`,
                " M docs/TASKS.md",
                "",
              ].join("\n"),
          stderr: "",
        };
      }

      return {
        status: 0,
        stdout: "",
        stderr: "",
      };
    },
  });

  assert.equal(result.prNumber, 126);

  assert.deepEqual(
    completions,
    [
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
      },
    ],
  );

  assert.equal(verifications.length, 2);

  const rendered = commands.map(
    ([command, ...args]) =>
      `${command} ${args.join(" ")}`,
  );

  assert.ok(
    rendered.includes(
      `git switch -c ${BRANCH} refs/heads/main`,
    ),
  );

  assert.ok(
    rendered.includes(
      `git push --set-upstream origin ${BRANCH}`,
    ),
  );

  assert.ok(
    rendered.some(
      (line) =>
        line.startsWith(
          `gh pr create --base main --head ${BRANCH}`,
        ),
    ),
  );

  assert.deepEqual(states, []);
});

test("fresh executor does not mutate when verification fails", async () => {
  const commands = [];

  await assert.rejects(
    () =>
      executeCompletionPr({
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        discoverStateFn() {
          return {
            repositoryRoot: "/repo",
            taskId: TASK_ID,
            branchName: BRANCH,
            currentBranch: "main",
            verifyCommand: "pnpm test",
            allowedAdditionalFiles: [],
            classification: {
              kind: "FRESH",
            },
          };
        },
        async verifyRepositoryFn() {
          throw new CompletionPrStateError(
            "PROJECT_VERIFY_FAILED",
            "Fixture failure",
          );
        },
        commandRunner(command, args) {
          commands.push([
            command,
            ...args,
          ]);

          return {
            status: 0,
            stdout: "",
            stderr: "",
          };
        },
      }),
    (error) => (
      error instanceof CompletionPrStateError
      && error.code === "PROJECT_VERIFY_FAILED"
    ),
  );

  assert.deepEqual(commands, []);
});

test(
  "completion discovery retries a transient GitHub CLI failure",
  () => {
    const fixture =
      createDiscoveryRunner();

    let githubCalls = 0;
    const delays = [];

    function runner(
      command,
      args,
      options,
    ) {
      if (
        command === "gh"
        && args[0] === "pr"
        && args[1] === "list"
      ) {
        githubCalls += 1;

        if (githubCalls === 1) {
          return {
            status: 1,
            stdout: "",
            stderr:
              "HTTP 503 Service Unavailable",
          };
        }
      }

      return fixture.runner(
        command,
        args,
        options,
      );
    }

    const result =
      discoverCompletionPrState({
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        commandRunner: runner,
        retryOptions: {
          maxAttempts: 3,
          delayMs: 10,

          sleep(milliseconds) {
            delays.push(
              milliseconds,
            );
          },
        },
      });

    assert.equal(
      result.classification.kind,
      "PREPARED_LOCAL",
    );

    assert.equal(githubCalls, 2);
    assert.deepEqual(delays, [10]);
  },
);

test(
  "completion discovery does not retry authentication failure",
  () => {
    const fixture =
      createDiscoveryRunner();

    let githubCalls = 0;

    assert.throws(
      () =>
        discoverCompletionPrState({
          repositoryRoot: "/repo",
          taskId: TASK_ID,
          branchName: BRANCH,

          retryOptions: {
            maxAttempts: 3,
            delayMs: 0,

            sleep() {
              throw new Error(
                "Authentication failure must not retry.",
              );
            },
          },

          commandRunner(
            command,
            args,
            options,
          ) {
            if (
              command === "gh"
              && args[0] === "pr"
              && args[1] === "list"
            ) {
              githubCalls += 1;

              return {
                status: 1,
                stdout: "",
                stderr:
                  "HTTP 401: authentication required; run gh auth login",
              };
            }

            return fixture.runner(
              command,
              args,
              options,
            );
          },
        }),
      (error) => (
        error instanceof
          CompletionPrStateError
        && error.code
          === "DISCOVERY_COMMAND_FAILED"
      ),
    );

    assert.equal(githubCalls, 1);
  },
);

test(
  "completion creation waits for delayed pull-request visibility without duplicating mutation",
  async () => {
    const states = [
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "REMOTE_MATCH",
        },
      },
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "REMOTE_MATCH",
        },
      },
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "OPEN_PR",
          pullRequest: {
            number: 180,
            url:
              "https://example.test/pr/180",
          },
        },
      },
    ];

    let createCalls = 0;
    let discoveryCalls = 0;
    let sleepCalls = 0;

    const result =
      await executeCompletionPr({
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,

        discoverStateFn() {
          discoveryCalls += 1;

          const state =
            states.shift();

          assert.ok(
            state,
            "Unexpected discovery call",
          );

          return state;
        },

        async verifyRepositoryFn() {},

        retryOptions: {
          maxAttempts: 3,
          delayMs: 0,

          sleep() {
            sleepCalls += 1;
          },
        },

        commandRunner(
          command,
          args,
        ) {
          if (
            command === "git"
            && args.join(" ")
              === "status --porcelain=v1 --untracked-files=all"
          ) {
            return {
              status: 0,
              stdout: "",
              stderr: "",
            };
          }

          if (
            command === "gh"
            && args[0] === "pr"
            && args[1] === "create"
          ) {
            createCalls += 1;

            return {
              status: 0,
              stdout:
                "https://example.test/pr/180\n",
              stderr: "",
            };
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.equal(result.prNumber, 180);
    assert.equal(createCalls, 1);
    assert.equal(discoveryCalls, 3);
    assert.equal(sleepCalls, 1);
    assert.deepEqual(states, []);
  },
);

test(
  "ambiguous transient creation failure recovers an existing pull request",
  async () => {
    const states = [
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "REMOTE_MATCH",
        },
      },
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "OPEN_PR",
          pullRequest: {
            number: 181,
            url:
              "https://example.test/pr/181",
          },
        },
      },
    ];

    let createCalls = 0;

    const result =
      await executeCompletionPr({
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,

        discoverStateFn() {
          const state =
            states.shift();

          assert.ok(
            state,
            "Unexpected discovery call",
          );

          return state;
        },

        async verifyRepositoryFn() {},

        retryOptions: {
          maxAttempts: 3,
          delayMs: 0,
          sleep() {},
        },

        commandRunner(
          command,
          args,
        ) {
          if (
            command === "git"
            && args.join(" ")
              === "status --porcelain=v1 --untracked-files=all"
          ) {
            return {
              status: 0,
              stdout: "",
              stderr: "",
            };
          }

          if (
            command === "gh"
            && args[0] === "pr"
            && args[1] === "create"
          ) {
            createCalls += 1;

            return {
              status: 1,
              stdout: "",
              stderr:
                "HTTP 503 Service Unavailable",
            };
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.equal(result.prNumber, 181);
    assert.equal(createCalls, 1);
    assert.deepEqual(states, []);
  },
);

test(
  "deterministic creation failure is not retried",
  async () => {
    const states = [
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "REMOTE_MATCH",
        },
      },
      {
        repositoryRoot: "/repo",
        taskId: TASK_ID,
        branchName: BRANCH,
        currentBranch: BRANCH,
        verifyCommand: "pnpm test",
        allowedAdditionalFiles: [],
        classification: {
          kind: "REMOTE_MATCH",
        },
      },
    ];

    let createCalls = 0;
    let discoveryCalls = 0;
    let sleepCalls = 0;

    await assert.rejects(
      () =>
        executeCompletionPr({
          repositoryRoot: "/repo",
          taskId: TASK_ID,
          branchName: BRANCH,

          discoverStateFn(options) {
            discoveryCalls += 1;

            if (discoveryCalls > 1) {
              assert.equal(
                options.retryOptions.maxAttempts,
                1,
              );

              assert.equal(
                options.retryOptions.delayMs,
                0,
              );

              assert.equal(
                typeof options.retryOptions.sleep,
                "function",
              );

              options.retryOptions.sleep();
            }

            const state =
              states.shift();

            assert.ok(
              state,
              "Unexpected discovery call",
            );

            return state;
          },

          async verifyRepositoryFn() {},

          retryOptions: {
            maxAttempts: 3,
            delayMs: 0,

            sleep() {
              sleepCalls += 1;
            },
          },

          commandRunner(
            command,
            args,
          ) {
            if (
              command === "git"
              && args.join(" ")
                === "status --porcelain=v1 --untracked-files=all"
            ) {
              return {
                status: 0,
                stdout: "",
                stderr: "",
              };
            }

            if (
              command === "gh"
              && args[0] === "pr"
              && args[1] === "create"
            ) {
              createCalls += 1;

              return {
                status: 1,
                stdout: "",
                stderr:
                  "HTTP 401: authentication required; run gh auth login",
              };
            }

            throw new Error(
              `Unexpected command: ${command} ${args.join(" ")}`,
            );
          },
        }),
      (error) => (
        error instanceof
          CompletionPrStateError
        && error.code
          === "PULL_REQUEST_CREATE_FAILED"
      ),
    );

    assert.equal(createCalls, 1);
    assert.equal(discoveryCalls, 2);
    assert.equal(sleepCalls, 0);
    assert.deepEqual(states, []);
  },
);

test(
  "completion CLI renderer exposes exhausted retry diagnostics",
  () => {
    const rendered =
      renderCompletionPrError(
        new OperatorRetryError(
          "OPERATOR_RETRY_EXHAUSTED",
          "Completion PR rediscovery failed after 2/2 attempts.",
          {
            operation:
              "Completion PR rediscovery",
            attempts: 2,
            maxAttempts: 2,
            command: "gh",
            args: [
              "pr",
              "list",
            ],
            status: 1,
            stderr:
              "HTTP 503 Service Unavailable",
            mutationState:
              "pull-request creation may have occurred",
            recoveryRecommendation:
              "Inspect the exact completion branch PR.",
          },
        ),
      );

    assert.match(
      rendered,
      /OPERATOR_RETRY_EXHAUSTED/,
    );

    assert.match(
      rendered,
      /Attempts: 2\/2/,
    );

    assert.match(
      rendered,
      /pull-request creation may have occurred/,
    );

    assert.match(
      rendered,
      /Inspect the exact completion branch PR/,
    );
  },
);
