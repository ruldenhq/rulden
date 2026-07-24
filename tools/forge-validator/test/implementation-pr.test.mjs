import assert from "node:assert/strict";
import test from "node:test";

import {
  ImplementationPrError,
  classifyImplementationPrState,
  executeImplementationPr,
  parseImplementationPrArgs,
  renderImplementationPrHelp,
  renderImplementationPrResult,
  runImplementationPrCli,
} from "../src/implementation-pr.mjs";

const TASK_ID = "TASK-0062";
const BRANCH =
  "task/TASK-0062-package-safe-operator-routing";

const LOCAL_HEAD = "a".repeat(40);
const OTHER_HEAD = "b".repeat(40);

function commandResult(overrides = {}) {
  return {
    status: 0,
    stdout: "",
    stderr: "",
    error: undefined,
    ...overrides,
  };
}

function pullRequest(overrides = {}) {
  return {
    number: 127,
    state: "OPEN",
    isDraft: false,
    headRefName: BRANCH,
    headRefOid: LOCAL_HEAD,
    baseRefName: "main",
    url: "https://example.test/pull/127",
    mergeable: "MERGEABLE",
    mergeStateStatus: "CLEAN",
    mergeCommitOid: null,
    mergedAt: null,
    ...overrides,
  };
}

function state(overrides = {}) {
  return {
    kind: "LOCAL_ONLY",
    taskId: TASK_ID,
    branchName: BRANCH,
    localHead: LOCAL_HEAD,
    remoteHead: null,
    pullRequest: null,
    requiresPush: true,
    requiresPrCreation: true,
    ...overrides,
  };
}

function expectCode(callback, code) {
  assert.throws(
    callback,
    (error) => (
      error instanceof ImplementationPrError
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
  "implementation PR help preserves the advertised command",
  () => {
    assert.match(
      renderImplementationPrHelp(),
      /rulden pr create-implementation -- --id TASK-XXXX/,
    );

    assert.match(
      renderImplementationPrHelp(),
      /Never force-pushes/,
    );
  },
);

test(
  "argument parser accepts explicit repository and branch",
  () => {
    assert.deepEqual(
      parseImplementationPrArgs([
        "--",
        "--repo-root",
        "/tmp/consumer",
        "--id",
        TASK_ID,
        "--title",
        `${TASK_ID}: Implementation`,
        "--branch",
        BRANCH,
      ]),
      {
        kind: "run",
        repoRoot: "/tmp/consumer",
        taskId: TASK_ID,
        title: `${TASK_ID}: Implementation`,
        branchName: BRANCH,
      },
    );

    assert.deepEqual(
      parseImplementationPrArgs([
        "--help",
      ]),
      {
        kind: "help",
      },
    );
  },
);

test(
  "argument parser rejects missing and unknown arguments",
  () => {
    expectCode(
      () => parseImplementationPrArgs([
        "--id",
        TASK_ID,
      ]),
      "MISSING_PULL_REQUEST_TITLE",
    );

    assert.throws(
      () => parseImplementationPrArgs([
        "--id",
        TASK_ID,
        "--title",
        "Implementation",
        "--force",
        "yes",
      ]),
      /Unknown argument: --force/,
    );
  },
);

test(
  "classification supports local-only, matching remote, and exact open PR states",
  () => {
    const common = {
      taskId: TASK_ID,
      taskStatus: "ready_for_pr",
      clean: true,
      currentBranch: BRANCH,
      requestedBranch: BRANCH,
      localHead: LOCAL_HEAD,
    };

    assert.deepEqual(
      classifyImplementationPrState({
        ...common,
      }).kind,
      "LOCAL_ONLY",
    );

    assert.deepEqual(
      classifyImplementationPrState({
        ...common,
        remoteHead: LOCAL_HEAD,
      }).kind,
      "REMOTE_MATCH",
    );

    const reusable =
      classifyImplementationPrState({
        ...common,
        remoteHead: LOCAL_HEAD,
        pullRequests: [
          pullRequest(),
        ],
      });

    assert.equal(
      reusable.kind,
      "OPEN_PR",
    );

    assert.equal(
      reusable.requiresPush,
      false,
    );

    assert.equal(
      reusable.requiresPrCreation,
      false,
    );
  },
);

test(
  "classification fails closed for unsafe local and remote state",
  () => {
    const common = {
      taskId: TASK_ID,
      taskStatus: "ready_for_pr",
      clean: true,
      currentBranch: BRANCH,
      requestedBranch: BRANCH,
      localHead: LOCAL_HEAD,
    };

    expectCode(
      () => classifyImplementationPrState({
        ...common,
        clean: false,
        dirtyEntries: [
          " M docs/TASKS.md",
        ],
      }),
      "DIRTY_WORKTREE",
    );

    expectCode(
      () => classifyImplementationPrState({
        ...common,
        currentBranch: "main",
        requestedBranch: "main",
      }),
      "MAIN_BRANCH_FORBIDDEN",
    );

    expectCode(
      () => classifyImplementationPrState({
        ...common,
        remoteHead: OTHER_HEAD,
      }),
      "DIVERGENT_REMOTE_BRANCH",
    );

    expectCode(
      () => classifyImplementationPrState({
        ...common,
        remoteHead: LOCAL_HEAD,
        pullRequests: [
          pullRequest(),
          pullRequest({
            number: 128,
            url:
              "https://example.test/pull/128",
          }),
        ],
      }),
      "AMBIGUOUS_IMPLEMENTATION_PULL_REQUESTS",
    );
  },
);

test(
  "verification completes before push and pull-request creation",
  async () => {
    const events = [];

    const result =
      await executeImplementationPr({
        repositoryRoot: "/tmp/consumer",
        taskId: TASK_ID,
        title: `${TASK_ID}: Implementation`,

        async discoverState() {
          events.push("discover");
          return state();
        },

        async verifyRepository() {
          events.push("verify");
        },

        commandRunner(command, args) {
          if (
            command === "git"
            && args[0] === "push"
          ) {
            events.push("push");
            return commandResult();
          }

          if (
            command === "gh"
            && args[0] === "pr"
            && args[1] === "create"
          ) {
            events.push("create");
            return commandResult({
              stdout:
                "https://example.test/pull/127\n",
            });
          }

          if (
            command === "gh"
            && args[0] === "pr"
            && args[1] === "view"
          ) {
            events.push("view");
            return commandResult({
              stdout:
                JSON.stringify(
                  pullRequest(),
                ),
            });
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
        "verify",
        "push",
        "create",
        "view",
      ],
    );

    assert.equal(
      result.outcome,
      "CREATED",
    );

    assert.equal(
      result.pushed,
      true,
    );
  },
);

test(
  "an exact existing pull request is reused without remote mutation",
  async () => {
    let commandCalls = 0;

    const existing = pullRequest();

    const result =
      await executeImplementationPr({
        repositoryRoot: "/tmp/consumer",
        taskId: TASK_ID,
        title: `${TASK_ID}: Implementation`,

        async discoverState() {
          return state({
            kind: "OPEN_PR",
            remoteHead: LOCAL_HEAD,
            pullRequest: existing,
            requiresPush: false,
            requiresPrCreation: false,
          });
        },

        async verifyRepository() {},

        commandRunner() {
          commandCalls += 1;
          return commandResult();
        },
      });

    assert.equal(
      commandCalls,
      0,
    );

    assert.equal(
      result.outcome,
      "REUSED",
    );

    assert.equal(
      result.pullRequest.number,
      127,
    );
  },
);

test(
  "verification or push failure prevents later mutation",
  async () => {
    let commandCalls = 0;

    await assert.rejects(
      executeImplementationPr({
        repositoryRoot: "/tmp/consumer",
        taskId: TASK_ID,
        title: `${TASK_ID}: Implementation`,

        async discoverState() {
          return state();
        },

        async verifyRepository() {
          throw new Error(
            "verification failed",
          );
        },

        commandRunner() {
          commandCalls += 1;
          return commandResult();
        },
      }),
      /verification failed/,
    );

    assert.equal(
      commandCalls,
      0,
    );

    const mutations = [];

    await assert.rejects(
      executeImplementationPr({
        repositoryRoot: "/tmp/consumer",
        taskId: TASK_ID,
        title: `${TASK_ID}: Implementation`,

        async discoverState() {
          return state();
        },

        async verifyRepository() {},

        commandRunner(command, args) {
          mutations.push(
            `${command} ${args.slice(0, 2).join(" ")}`,
          );

          return commandResult({
            status: 1,
            stderr: "push rejected",
          });
        },
      }),
      /push failed with exit code 1/,
    );

    assert.deepEqual(
      mutations,
      [
        "git push -u",
      ],
    );
  },
);

test(
  "matching remote retry creates the PR without pushing again",
  async () => {
    const commands = [];

    const result =
      await executeImplementationPr({
        repositoryRoot: "/tmp/consumer",
        taskId: TASK_ID,
        title: `${TASK_ID}: Implementation`,

        async discoverState() {
          return state({
            kind: "REMOTE_MATCH",
            remoteHead: LOCAL_HEAD,
            requiresPush: false,
          });
        },

        async verifyRepository() {},

        commandRunner(command, args) {
          commands.push(
            `${command} ${args[0]} ${args[1]}`,
          );

          if (
            command === "gh"
            && args[1] === "create"
          ) {
            return commandResult({
              stdout:
                "https://example.test/pull/127\n",
            });
          }

          if (
            command === "gh"
            && args[1] === "view"
          ) {
            return commandResult({
              stdout:
                JSON.stringify(
                  pullRequest(),
                ),
            });
          }

          throw new Error(
            `Unexpected command: ${command} ${args.join(" ")}`,
          );
        },
      });

    assert.deepEqual(
      commands,
      [
        "gh pr create",
        "gh pr view",
      ],
    );

    assert.equal(
      result.outcome,
      "CREATED",
    );

    assert.equal(
      result.pushed,
      false,
    );
  },
);

test(
  "result rendering includes exact PR and HEAD evidence",
  () => {
    const rendered =
      renderImplementationPrResult({
        outcome: "CREATED",
        taskId: TASK_ID,
        branchName: BRANCH,
        head: LOCAL_HEAD,
        baseBranch: "main",
        pushed: true,
        pullRequest:
          pullRequest(),
      });

    assert.match(
      rendered,
      /Outcome: CREATED/,
    );

    assert.match(
      rendered,
      /PR: #127/,
    );

    assert.match(
      rendered,
      new RegExp(LOCAL_HEAD),
    );

    assert.match(
      rendered,
      /PR_URL=https:\/\/example\.test\/pull\/127/,
    );
  },
);

test(
  "CLI help succeeds without requiring a repository",
  async () => {
    const stdout = memoryStream();
    const stderr = memoryStream();

    const exitCode =
      await runImplementationPrCli(
        [
          "--help",
        ],
        {
          cwd: "/not/a/repository",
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
      /Rulden Implementation PR/,
    );

    assert.equal(
      stderr.value(),
      "",
    );
  },
);

test(
  "implementation PR discovery omits unsupported mergeCommitOid field",
  async () => {
    const {
      readFile,
    } = await import(
      "node:fs/promises"
    );

    const source = await readFile(
      new URL(
        "../src/implementation-pr.mjs",
        import.meta.url,
      ),
      "utf8",
    );

    assert.doesNotMatch(
      source,
      /"mergeCommitOid"/,
    );

    assert.match(
      source,
      /"headRefOid"/,
    );

    assert.match(
      source,
      /"mergeable"/,
    );

    assert.match(
      source,
      /"mergeStateStatus"/,
    );
  },
);
