import assert from "node:assert/strict";
import test from "node:test";

import {
  CompletionPrStateError,
  classifyCompletionPrState,
  completionBranchForTask,
  validateCompletionInventory,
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

test("open PR can be reused without a local branch", () => {
  const result = classifyCompletionPrState(
    snapshot({
      remoteHead: LOCAL_HEAD,
      pullRequests: [pullRequest()],
    }),
  );

  assert.equal(result.kind, "OPEN_PR");
  assert.equal(result.localHead, null);
});

test("open PR HEAD must match remote branch", () => {
  expectCode(
    () =>
      classifyCompletionPrState(
        snapshot({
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
    "forge task check -- --id TASK-0061",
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
