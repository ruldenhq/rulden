import assert from "node:assert/strict";
import test from "node:test";
import {
  OperatorRetryError,
} from "../src/operator-retry.mjs";

import {
  MergePrError,
  executeMergePr,
  normalizeMergePullRequest,
  parseMergePrArgs,
  readMergePullRequest,
  renderMergePrHelp,
  renderMergePrResult,
  runMergePrCli,
  validateCompletionMergeInventory,
  validateMergePrSnapshot,
  validatePostMergeState,
  renderMergePrError,
} from "../src/merge-pr.mjs";

const TASK_ID = "TASK-0062";

const IMPLEMENTATION_BRANCH =
  "task/TASK-0062-package-safe-operator-routing";

const COMPLETION_BRANCH =
  "chore/complete-TASK-0062";

const HEAD = "a".repeat(40);
const OTHER_HEAD = "b".repeat(40);
const MERGE_COMMIT = "c".repeat(40);
const MAIN_HEAD = "d".repeat(40);

function commandResult(overrides = {}) {
  return {
    status: 0,
    stdout: "",
    stderr: "",
    error: undefined,
    ...overrides,
  };
}

function task(overrides = {}) {
  return {
    taskId: TASK_ID,
    status: "ready_for_pr",
    allowedFiles: [
      `.forge/tasks/${TASK_ID}.yaml`,
      "docs/TASKS.md",
      "docs/DOGFOODING_BACKLOG.md",
    ],
    ...overrides,
  };
}

function boardState(overrides = {}) {
  return {
    now: {
      found: true,
      text: "- [ ] No active task.",
    },
    next: {
      found: true,
      text: "- [ ] Define the next task.",
    },
    ...overrides,
  };
}

function pullRequest(overrides = {}) {
  return normalizeMergePullRequest({
    number: 127,
    title: `${TASK_ID}: Implementation`,
    url: "https://example.test/pull/127",
    state: "OPEN",
    isDraft: false,
    headRefName:
      IMPLEMENTATION_BRANCH,
    headRefOid: HEAD,
    baseRefName: "main",
    mergeable: "MERGEABLE",
    mergeStateStatus: "CLEAN",
    mergeCommit: null,
    mergedAt: null,
    files: [
      {
        path:
          "tools/forge-validator/src/merge-pr.mjs",
      },
    ],
    commits: [
      {
        oid: HEAD,
      },
    ],
    ...overrides,
  });
}

function completionPullRequest(
  overrides = {},
) {
  return pullRequest({
    title: `${TASK_ID}: Completion`,
    headRefName:
      COMPLETION_BRANCH,
    files: [
      {
        path:
          `.forge/tasks/${TASK_ID}.yaml`,
      },
      {
        path:
          "docs/TASKS.md",
      },
    ],
    commits: [
      {
        oid: HEAD,
      },
    ],
    ...overrides,
  });
}

function mergedPullRequest(
  overrides = {},
) {
  return pullRequest({
    state: "MERGED",
    mergedAt:
      "2026-07-19T20:00:00Z",
    mergeable: "UNKNOWN",
    mergeStateStatus: "UNKNOWN",
    mergeCommit: {
      oid: MERGE_COMMIT,
    },
    ...overrides,
  });
}

function snapshot(overrides = {}) {
  return {
    mergeKind: "implementation",
    pullRequestNumber: 127,
    task: task(),
    worktree: {
      clean: true,
      entries: [],
    },
    currentBranch:
      IMPLEMENTATION_BRANCH,
    branchName:
      IMPLEMENTATION_BRANCH,
    localHead: HEAD,
    remoteHead: HEAD,
    pullRequest:
      pullRequest(),
    boardState: null,
    ...overrides,
  };
}

function executionState(overrides = {}) {
  return {
    mergeKind: "implementation",
    pullRequestNumber: 127,
    task: task(),
    branchName:
      IMPLEMENTATION_BRANCH,
    headOid: HEAD,
    pullRequest:
      pullRequest(),
    completionEvidence: null,
    ...overrides,
  };
}

function expectCode(callback, code) {
  assert.throws(
    callback,
    (error) => (
      error instanceof MergePrError
      && error.code === code
    ),
  );
}

function memoryStream() {
  let content = "";

  return {
    write(value) {
      content += String(value);
    },

    value() {
      return content;
    },
  };
}

test(
  "merge help advertises both packaged merge routes",
  () => {
    const help = renderMergePrHelp();

    assert.match(
      help,
      /rulden pr merge-implementation/,
    );

    assert.match(
      help,
      /rulden pr merge-completion/,
    );

    assert.match(
      help,
      /without deleting branches/,
    );
  },
);

test(
  "merge parser accepts implementation and completion modes",
  () => {
    assert.deepEqual(
      parseMergePrArgs([
        "--",
        "--repo-root",
        "/tmp/consumer",
        "--kind",
        "implementation",
        "--pr",
        "127",
        "--id",
        TASK_ID,
        "--branch",
        IMPLEMENTATION_BRANCH,
      ]),
      {
        kind: "run",
        repoRoot: "/tmp/consumer",
        mergeKind: "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,
      },
    );

    assert.deepEqual(
      parseMergePrArgs([
        "--kind",
        "completion",
        "--pr",
        "128",
        "--id",
        TASK_ID,
        "--branch",
        COMPLETION_BRANCH,
      ]),
      {
        kind: "run",
        repoRoot: null,
        mergeKind: "completion",
        pullRequestNumber: 128,
        taskId: TASK_ID,
        branchName:
          COMPLETION_BRANCH,
      },
    );

    assert.deepEqual(
      parseMergePrArgs([
        "--help",
      ]),
      {
        kind: "help",
      },
    );
  },
);

test(
  "merge parser rejects incomplete and unknown arguments",
  () => {
    expectCode(
      () => parseMergePrArgs([
        "--kind",
        "implementation",
        "--id",
        TASK_ID,
        "--branch",
        IMPLEMENTATION_BRANCH,
      ]),
      "MISSING_PULL_REQUEST_NUMBER",
    );

    expectCode(
      () => parseMergePrArgs([
        "--kind",
        "release",
        "--pr",
        "127",
        "--id",
        TASK_ID,
        "--branch",
        IMPLEMENTATION_BRANCH,
      ]),
      "INVALID_MERGE_KIND",
    );

    assert.throws(
      () => parseMergePrArgs([
        "--kind",
        "implementation",
        "--pr",
        "127",
        "--id",
        TASK_ID,
        "--branch",
        IMPLEMENTATION_BRANCH,
        "--force",
        "yes",
      ]),
      /Unknown argument: --force/,
    );
  },
);

test(
  "exact implementation snapshot passes",
  () => {
    const result =
      validateMergePrSnapshot(
        snapshot(),
      );

    assert.equal(
      result.mergeKind,
      "implementation",
    );

    assert.equal(
      result.headOid,
      HEAD,
    );

    assert.equal(
      result.pullRequest.number,
      127,
    );
  },
);

test(
  "exact completion snapshot validates lifecycle and bounded topology",
  () => {
    const result =
      validateMergePrSnapshot(
        snapshot({
          mergeKind: "completion",
          task: task({
            status: "completed",
          }),
          currentBranch:
            COMPLETION_BRANCH,
          branchName:
            COMPLETION_BRANCH,
          pullRequest:
            completionPullRequest(),
          boardState:
            boardState(),
        }),
      );

    assert.equal(
      result.mergeKind,
      "completion",
    );

    assert.deepEqual(
      result.completionEvidence.files,
      [
        `.forge/tasks/${TASK_ID}.yaml`,
        "docs/TASKS.md",
      ].sort(),
    );

    assert.equal(
      result.completionEvidence.commit,
      HEAD,
    );
  },
);

test(
  "snapshot rejects dirty, mismatched, draft, and unmergeable state",
  () => {
    expectCode(
      () => validateMergePrSnapshot(
        snapshot({
          worktree: {
            clean: false,
            entries: [
              " M docs/TASKS.md",
            ],
          },
        }),
      ),
      "DIRTY_WORKTREE",
    );

    expectCode(
      () => validateMergePrSnapshot(
        snapshot({
          currentBranch:
            "task/TASK-0062-other",
        }),
      ),
      "LOCAL_BRANCH_MISMATCH",
    );

    expectCode(
      () => validateMergePrSnapshot(
        snapshot({
          remoteHead:
            OTHER_HEAD,
        }),
      ),
      "LOCAL_REMOTE_HEAD_MISMATCH",
    );

    assert.throws(
      () => validateMergePrSnapshot(
        snapshot({
          pullRequest:
            pullRequest({
              isDraft: true,
            }),
        }),
      ),
      /must not be a draft/,
    );

    expectCode(
      () => validateMergePrSnapshot(
        snapshot({
          pullRequest:
            pullRequest({
              mergeable:
                "CONFLICTING",
            }),
        }),
      ),
      "PULL_REQUEST_NOT_MERGEABLE",
    );

    expectCode(
      () => validateMergePrSnapshot(
        snapshot({
          pullRequest:
            pullRequest({
              mergeStateStatus:
                "BLOCKED",
            }),
        }),
      ),
      "PULL_REQUEST_MERGE_STATE_NOT_CLEAN",
    );
  },
);

test(
  "completion inventory rejects missing, unexpected, and multiple commits",
  () => {
    const completedTask = task({
      status: "completed",
    });

    expectCode(
      () =>
        validateCompletionMergeInventory({
          task: completedTask,
          pullRequest:
            completionPullRequest({
              files: [
                {
                  path:
                    "docs/TASKS.md",
                },
              ],
            }),
        }),
      "MISSING_COMPLETION_FILES",
    );

    expectCode(
      () =>
        validateCompletionMergeInventory({
          task: completedTask,
          pullRequest:
            completionPullRequest({
              files: [
                {
                  path:
                    `.forge/tasks/${TASK_ID}.yaml`,
                },
                {
                  path:
                    "docs/TASKS.md",
                },
                {
                  path:
                    "tools/forge-validator/src/merge-pr.mjs",
                },
              ],
            }),
        }),
      "UNEXPECTED_COMPLETION_FILES",
    );

    expectCode(
      () =>
        validateCompletionMergeInventory({
          task: completedTask,
          pullRequest:
            completionPullRequest({
              commits: [
                {
                  oid: HEAD,
                },
                {
                  oid: OTHER_HEAD,
                },
              ],
            }),
        }),
      "INVALID_COMPLETION_TOPOLOGY",
    );
  },
);

test(
  "successful implementation merge preserves exact operation order",
  async () => {
    const events = [];
    let readCount = 0;

    const result =
      await executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,

        async discoverState() {
          events.push("discover");
          return executionState();
        },

        async verifyRepository() {
          events.push("verify");
        },

        async readPullRequest() {
          readCount += 1;

          events.push(
            readCount === 1
              ? "reread-before"
              : "reread-after",
          );

          return readCount === 1
            ? pullRequest()
            : mergedPullRequest();
        },

        async synchronizeMain() {
          events.push("sync-main");

          return {
            localMainHead:
              MAIN_HEAD,
          };
        },

        commandRunner(command, args) {
          if (
            command === "gh"
            && args[1] === "checks"
          ) {
            events.push("checks");
            return commandResult();
          }

          if (
            command === "gh"
            && args[1] === "merge"
          ) {
            assert.equal(
              args.includes(
                "--delete-branch",
              ),
              false,
            );

            events.push("merge");
            return commandResult();
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.deepEqual(
      events,
      [
        "discover",
        "checks",
        "verify",
        "reread-before",
        "merge",
        "reread-after",
        "sync-main",
        "verify",
      ],
    );

    assert.equal(
      result.outcome,
      "MERGED",
    );

    assert.equal(
      result.raceRecovered,
      false,
    );
  },
);

test(
  "already-merged race succeeds only for the exact merged PR",
  async () => {
    let readCount = 0;

    const result =
      await executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "completion",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          COMPLETION_BRANCH,

        async discoverState() {
          return executionState({
            mergeKind:
              "completion",
            task: task({
              status:
                "completed",
            }),
            branchName:
              COMPLETION_BRANCH,
            pullRequest:
              completionPullRequest(),
            completionEvidence: {
              files: [
                `.forge/tasks/${TASK_ID}.yaml`,
                "docs/TASKS.md",
              ],
              commit: HEAD,
            },
          });
        },

        async verifyRepository() {},

        async readPullRequest() {
          readCount += 1;

          return readCount === 1
            ? completionPullRequest()
            : mergedPullRequest({
              title:
                `${TASK_ID}: Completion`,
              headRefName:
                COMPLETION_BRANCH,
              files: [
                {
                  path:
                    `.forge/tasks/${TASK_ID}.yaml`,
                },
                {
                  path:
                    "docs/TASKS.md",
                },
              ],
            });
        },

        async synchronizeMain() {
          return {
            localMainHead:
              MAIN_HEAD,
          };
        },

        commandRunner(command, args) {
          if (
            command === "gh"
            && args[1] === "checks"
          ) {
            return commandResult();
          }

          if (
            command === "gh"
            && args[1] === "merge"
          ) {
            return commandResult({
              status: 1,
              stderr:
                "pull request already merged",
            });
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.equal(
      result.outcome,
      "MERGED_RACE_RECOVERED",
    );

    assert.equal(
      result.raceRecovered,
      true,
    );
  },
);

test(
  "verification failure prevents PR merge mutation",
  async () => {
    const commands = [];

    await assert.rejects(
      executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,

        async discoverState() {
          return executionState();
        },

        async verifyRepository() {
          throw new Error(
            "verification failed",
          );
        },

        commandRunner(command, args) {
          commands.push(
            `${command} ${args[0]} ${args[1]}`,
          );

          return commandResult();
        },
      }),
      /verification failed/,
    );

    assert.deepEqual(
      commands,
      [
        "gh pr checks",
      ],
    );
  },
);

test(
  "PR HEAD movement after checks fails before merge",
  async () => {
    const commands = [];

    await assert.rejects(
      executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,

        async discoverState() {
          return executionState();
        },

        async verifyRepository() {},

        async readPullRequest() {
          return pullRequest({
            headRefOid:
              OTHER_HEAD,
          });
        },

        commandRunner(command, args) {
          commands.push(
            `${command} ${args[0]} ${args[1]}`,
          );

          return commandResult();
        },
      }),
      /Expected PR head/,
    );

    assert.deepEqual(
      commands,
      [
        "gh pr checks",
      ],
    );
  },
);

test(
  "failed merge without exact merged race does not synchronize main",
  async () => {
    let synchronized = false;
    let readCount = 0;

    await assert.rejects(
      executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,

        async discoverState() {
          return executionState();
        },

        async verifyRepository() {},

        async readPullRequest() {
          readCount += 1;
          return pullRequest();
        },

        async synchronizeMain() {
          synchronized = true;
          return {
            localMainHead:
              MAIN_HEAD,
          };
        },

        commandRunner(command, args) {
          if (
            command === "gh"
            && args[1] === "checks"
          ) {
            return commandResult();
          }

          if (
            command === "gh"
            && args[1] === "merge"
          ) {
            return commandResult({
              status: 1,
              stderr:
                "merge rejected",
            });
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      }),
      /merge failed with exit code 1/,
    );

    assert.equal(
      readCount,
      2,
    );

    assert.equal(
      synchronized,
      false,
    );
  },
);

test(
  "post-merge validation enforces lifecycle and synchronized main",
  () => {
    const valid =
      validatePostMergeState({
        mergeKind:
          "implementation",
        task: task(),
        localMainHead:
          MAIN_HEAD,
        remoteMainHead:
          MAIN_HEAD,
        pullRequestHead:
          HEAD,
        mergeCommitOid:
          MERGE_COMMIT,
      });

    assert.equal(
      valid.localMainHead,
      MAIN_HEAD,
    );

    expectCode(
      () =>
        validatePostMergeState({
          mergeKind:
            "implementation",
          task: task(),
          localMainHead:
            MAIN_HEAD,
          remoteMainHead:
            OTHER_HEAD,
          pullRequestHead:
            HEAD,
          mergeCommitOid:
            MERGE_COMMIT,
        }),
      "MAIN_HEAD_MISMATCH",
    );

    expectCode(
      () =>
        validatePostMergeState({
          mergeKind:
            "completion",
          task: task({
            status:
              "ready_for_pr",
          }),
          localMainHead:
            MAIN_HEAD,
          remoteMainHead:
            MAIN_HEAD,
          pullRequestHead:
            HEAD,
          mergeCommitOid:
            MERGE_COMMIT,
          boardState:
            boardState(),
        }),
      "POST_MERGE_TASK_STATUS_MISMATCH",
    );
  },
);

test(
  "merge result includes exact evidence and compatibility marker",
  () => {
    const rendered =
      renderMergePrResult({
        outcome: "MERGED",
        mergeKind:
          "completion",
        taskId: TASK_ID,
        pullRequestNumber: 127,
        pullRequestUrl:
          "https://example.test/pull/127",
        branchName:
          COMPLETION_BRANCH,
        headOid: HEAD,
        mergeCommitOid:
          MERGE_COMMIT,
        mainHead:
          MAIN_HEAD,
        raceRecovered: false,
      });

    assert.match(
      rendered,
      /Outcome: MERGED/,
    );

    assert.match(
      rendered,
      new RegExp(MERGE_COMMIT),
    );

    assert.match(
      rendered,
      /MERGE_COMPLETION_PR_OK=1/,
    );
  },
);

test(
  "merge CLI help succeeds without a Git repository",
  async () => {
    const stdout = memoryStream();
    const stderr = memoryStream();

    const exitCode =
      await runMergePrCli(
        [
          "--help",
        ],
        {
          cwd:
            "/not/a/repository",
          stdout,
          stderr,
        },
      );

    assert.equal(
      exitCode,
      0,
    );

    assert.match(
      stdout.value(),
      /Rulden PR Merge/,
    );

    assert.equal(
      stderr.value(),
      "",
    );
  },
);
test(
  "merge pull-request discovery retries a transient GitHub failure",
  () => {
    let calls = 0;
    const delays = [];

    const result =
      readMergePullRequest({
        repositoryRoot:
          "/tmp/consumer",
        pullRequestNumber: 127,

        retryOptions: {
          maxAttempts: 3,
          delayMs: 5,

          sleep(milliseconds) {
            delays.push(
              milliseconds,
            );
          },
        },

        commandRunner(
          command,
          args,
        ) {
          assert.equal(command, "gh");
          assert.equal(args[0], "pr");
          assert.equal(args[1], "view");

          calls += 1;

          if (calls === 1) {
            return commandResult({
              status: 1,
              stderr:
                "HTTP 502 Bad Gateway",
            });
          }

          return commandResult({
            stdout: JSON.stringify({
              number: 127,
              title:
                `${TASK_ID}: Implementation`,
              url:
                "https://example.test/pull/127",
              state: "OPEN",
              isDraft: false,
              headRefName:
                IMPLEMENTATION_BRANCH,
              headRefOid: HEAD,
              baseRefName: "main",
              mergeable: "MERGEABLE",
              mergeStateStatus:
                "CLEAN",
              mergeCommit: null,
              mergedAt: null,
              files: [
                {
                  path:
                    "tools/forge-validator/src/merge-pr.mjs",
                },
              ],
              commits: [
                {
                  oid: HEAD,
                },
              ],
            }),
          });
        },
      });

    assert.equal(result.number, 127);
    assert.equal(result.state, "OPEN");
    assert.equal(calls, 2);
    assert.deepEqual(delays, [5]);
  },
);

test(
  "merge pull-request discovery does not retry authentication failure",
  () => {
    let calls = 0;

    assert.throws(
      () =>
        readMergePullRequest({
          repositoryRoot:
            "/tmp/consumer",
          pullRequestNumber: 127,

          retryOptions: {
            maxAttempts: 3,
            delayMs: 0,

            sleep() {
              throw new Error(
                "Authentication failure must not retry.",
              );
            },
          },

          commandRunner() {
            calls += 1;

            return commandResult({
              status: 1,
              stderr:
                "HTTP 401: authentication required; run gh auth login",
            });
          },
        }),
      (error) => (
        error?.code
          === "PULL_REQUEST_DISCOVERY_FAILED"
      ),
    );

    assert.equal(calls, 1);
  },
);

test(
  "successful merge waits for delayed merged-state visibility without repeating merge",
  async () => {
    let readCount = 0;
    let mergeCalls = 0;
    let sleepCalls = 0;

    const result =
      await executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,

        async discoverState() {
          return executionState();
        },

        async verifyRepository() {},

        async readPullRequest(options) {
          readCount += 1;

          if (readCount > 1) {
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

            await options.retryOptions.sleep();
          }

          if (readCount < 3) {
            return pullRequest();
          }

          return mergedPullRequest();
        },

        async synchronizeMain() {
          return {
            localMainHead:
              MAIN_HEAD,
          };
        },

        retryOptions: {
          maxAttempts: 3,
          delayMs: 0,

          async sleep() {
            sleepCalls += 1;
          },
        },

        commandRunner(
          command,
          args,
        ) {
          if (
            command === "gh"
            && args[1] === "checks"
          ) {
            return commandResult();
          }

          if (
            command === "gh"
            && args[1] === "merge"
          ) {
            mergeCalls += 1;
            return commandResult();
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.equal(
      result.outcome,
      "MERGED",
    );

    assert.equal(
      result.raceRecovered,
      false,
    );

    assert.equal(readCount, 3);
    assert.equal(mergeCalls, 1);
    assert.equal(sleepCalls, 1);
  },
);

test(
  "ambiguous transient merge failure recovers delayed merged state",
  async () => {
    let readCount = 0;
    let mergeCalls = 0;
    let sleepCalls = 0;

    const result =
      await executeMergePr({
        repositoryRoot:
          "/tmp/consumer",
        mergeKind:
          "implementation",
        pullRequestNumber: 127,
        taskId: TASK_ID,
        branchName:
          IMPLEMENTATION_BRANCH,

        async discoverState() {
          return executionState();
        },

        async verifyRepository() {},

        async readPullRequest(options) {
          readCount += 1;

          if (readCount > 1) {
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

            await options.retryOptions.sleep();
          }

          if (readCount < 3) {
            return pullRequest();
          }

          return mergedPullRequest();
        },

        async synchronizeMain() {
          return {
            localMainHead:
              MAIN_HEAD,
          };
        },

        retryOptions: {
          maxAttempts: 3,
          delayMs: 0,

          async sleep() {
            sleepCalls += 1;
          },
        },

        commandRunner(
          command,
          args,
        ) {
          if (
            command === "gh"
            && args[1] === "checks"
          ) {
            return commandResult();
          }

          if (
            command === "gh"
            && args[1] === "merge"
          ) {
            mergeCalls += 1;

            return commandResult({
              status: 1,
              stderr:
                "HTTP 503 Service Unavailable",
            });
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.equal(
      result.outcome,
      "MERGED_RACE_RECOVERED",
    );

    assert.equal(
      result.raceRecovered,
      true,
    );

    assert.equal(readCount, 3);
    assert.equal(mergeCalls, 1);
    assert.equal(sleepCalls, 1);
  },
);

test(
  "deterministic merge failure does not poll merged-state visibility",
  async () => {
    let readCount = 0;
    let mergeCalls = 0;
    let sleepCalls = 0;
    let synchronized = false;

    await assert.rejects(
      () =>
        executeMergePr({
          repositoryRoot:
            "/tmp/consumer",
          mergeKind:
            "implementation",
          pullRequestNumber: 127,
          taskId: TASK_ID,
          branchName:
            IMPLEMENTATION_BRANCH,

          async discoverState() {
            return executionState();
          },

          async verifyRepository() {},

          async readPullRequest() {
            readCount += 1;
            return pullRequest();
          },

          async synchronizeMain() {
            synchronized = true;

            return {
              localMainHead:
                MAIN_HEAD,
            };
          },

          retryOptions: {
            maxAttempts: 3,
            delayMs: 0,

            async sleep() {
              sleepCalls += 1;
            },
          },

          commandRunner(
            command,
            args,
          ) {
            if (
              command === "gh"
              && args[1] === "checks"
            ) {
              return commandResult();
            }

            if (
              command === "gh"
              && args[1] === "merge"
            ) {
              mergeCalls += 1;

              return commandResult({
                status: 1,
                stderr:
                  "HTTP 401: authentication required; run gh auth login",
              });
            }

            throw new Error(
              `Unexpected command: ${command} ${args.join(" ")}`,
            );
          },
        }),
      (error) => (
        error instanceof MergePrError
        && error.code
          === "PULL_REQUEST_MERGE_FAILED"
      ),
    );

    assert.equal(readCount, 2);
    assert.equal(mergeCalls, 1);
    assert.equal(sleepCalls, 0);
    assert.equal(synchronized, false);
  },
);

test(
  "merge CLI renderer exposes exhausted retry diagnostics",
  () => {
    const rendered =
      renderMergePrError(
        new OperatorRetryError(
          "OPERATOR_RETRY_EXHAUSTED",
          "Post-merge rediscovery failed after 3/3 attempts.",
          {
            operation:
              "Post-merge pull-request rediscovery",
            attempts: 3,
            maxAttempts: 3,
            command: "gh",
            args: [
              "pr",
              "view",
              "127",
            ],
            status: 1,
            stderr:
              "HTTP 502 Bad Gateway",
            mutationState:
              "pull-request merge may have occurred",
            recoveryRecommendation:
              "Inspect the exact pull request before rerunning merge.",
          },
        ),
      );

    assert.match(
      rendered,
      /OPERATOR_RETRY_EXHAUSTED/,
    );

    assert.match(
      rendered,
      /Post-merge pull-request rediscovery/,
    );

    assert.match(
      rendered,
      /pull-request merge may have occurred/,
    );

    assert.match(
      rendered,
      /Inspect the exact pull request before rerunning merge/,
    );
  },
);
