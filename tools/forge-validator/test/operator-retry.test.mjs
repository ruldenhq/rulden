import assert from "node:assert/strict";
import test from "node:test";

import {
  OperatorRetryError,
  extractOperatorFailureDetails,
  isTransientGithubFailure,
  retryOperatorOperation,
  retryOperatorOperationSync,
  renderOperatorRetryError,
} from "../src/operator-retry.mjs";

function commandFailure({
  code = "PULL_REQUEST_DISCOVERY_FAILED",
  message = "Pull-request discovery failed.",
  command = "gh",
  args = ["pr", "view", "125"],
  status = 1,
  stdout = "",
  stderr = "",
} = {}) {
  const error = new Error(message);

  error.code = code;
  error.details = {
    command,
    args,
    status,
    stdout,
    stderr,
  };

  return error;
}

test(
  "transient GitHub discovery retries and succeeds",
  async () => {
    let attempts = 0;
    const delays = [];

    const result =
      await retryOperatorOperation({
        operationName:
          "Pull-request discovery",
        maxAttempts: 3,
        delayMs: 25,
        shouldRetry:
          isTransientGithubFailure,

        async sleep(milliseconds) {
          delays.push(milliseconds);
        },

        async operation() {
          attempts += 1;

          if (attempts === 1) {
            throw commandFailure({
              stderr:
                "HTTP 503 Service Unavailable",
            });
          }

          return {
            state: "OPEN",
          };
        },
      });

    assert.deepEqual(
      result,
      {
        state: "OPEN",
      },
    );

    assert.equal(attempts, 2);
    assert.deepEqual(delays, [25]);
  },
);

test(
  "authentication failure is not retried",
  async () => {
    let attempts = 0;

    const failure = commandFailure({
      stderr:
        "HTTP 401: authentication required; run gh auth login",
    });

    await assert.rejects(
      () =>
        retryOperatorOperation({
          operationName:
            "Pull-request discovery",
          maxAttempts: 3,
          delayMs: 0,
          shouldRetry:
            isTransientGithubFailure,
          sleep: async () => {
            throw new Error(
              "Non-retryable failure must not sleep.",
            );
          },
          async operation() {
            attempts += 1;
            throw failure;
          },
        }),
      (error) => error === failure,
    );

    assert.equal(attempts, 1);
  },
);

test(
  "non-GitHub command failure is not classified as transient",
  () => {
    const failure = commandFailure({
      command: "git",
      args: [
        "rev-parse",
        "refs/heads/main",
      ],
      stderr:
        "connection reset",
    });

    assert.equal(
      isTransientGithubFailure(failure),
      false,
    );
  },
);

test(
  "transient retry exhaustion exposes actionable diagnostics",
  async () => {
    let attempts = 0;
    const delays = [];

    await assert.rejects(
      () =>
        retryOperatorOperation({
          operationName:
            "Completion PR rediscovery",
          maxAttempts: 3,
          delayMs: 10,
          mutationState:
            "pull-request creation may have occurred",
          recoveryRecommendation:
            "Inspect the exact branch PR before rerunning creation.",
          shouldRetry:
            isTransientGithubFailure,

          async sleep(milliseconds) {
            delays.push(milliseconds);
          },

          async operation() {
            attempts += 1;

            throw commandFailure({
              args: [
                "pr",
                "list",
                "--head",
                "chore/complete-TASK-0080",
              ],
              status: 1,
              stdout:
                "partial output",
              stderr:
                "HTTP 504 Gateway Timeout",
            });
          },
        }),
      (error) => {
        assert.ok(
          error instanceof
            OperatorRetryError,
        );

        assert.equal(
          error.code,
          "OPERATOR_RETRY_EXHAUSTED",
        );

        assert.equal(
          error.details.operation,
          "Completion PR rediscovery",
        );

        assert.equal(
          error.details.attempts,
          3,
        );

        assert.equal(
          error.details.maxAttempts,
          3,
        );

        assert.equal(
          error.details.command,
          "gh",
        );

        assert.deepEqual(
          error.details.args,
          [
            "pr",
            "list",
            "--head",
            "chore/complete-TASK-0080",
          ],
        );

        assert.equal(
          error.details.status,
          1,
        );

        assert.equal(
          error.details.stdout,
          "partial output",
        );

        assert.equal(
          error.details.stderr,
          "HTTP 504 Gateway Timeout",
        );

        assert.equal(
          error.details.mutationState,
          "pull-request creation may have occurred",
        );

        assert.equal(
          error.details
            .recoveryRecommendation,
          "Inspect the exact branch PR before rerunning creation.",
        );

        return true;
      },
    );

    assert.equal(attempts, 3);
    assert.deepEqual(delays, [10, 10]);
  },
);

test(
  "failure detail extraction supports nested command results",
  () => {
    const error = new Error(
      "Pull-request merge failed.",
    );

    error.code =
      "PULL_REQUEST_MERGE_FAILED";

    error.details = {
      mergeResult: {
        status: 1,
        stdout: "stdout evidence",
        stderr: "stderr evidence",
        error: new Error(
          "socket hang up",
        ),
      },
    };

    assert.deepEqual(
      extractOperatorFailureDetails(
        error,
      ),
      {
        code:
          "PULL_REQUEST_MERGE_FAILED",
        message:
          "Pull-request merge failed.",
        command:
          null,
        args: [],
        status: 1,
        stdout:
          "stdout evidence",
        stderr:
          "stderr evidence",
        nestedMessage:
          "socket hang up",
        combinedText: [
          "Pull-request merge failed.",
          "stdout evidence",
          "stderr evidence",
          "socket hang up",
        ].join("\n"),
      },
    );
  },
);

test(
  "invalid retry configuration fails before execution",
  async () => {
    let executed = false;

    await assert.rejects(
      () =>
        retryOperatorOperation({
          maxAttempts: 0,
          shouldRetry: () => true,
          async operation() {
            executed = true;
          },
        }),
      (error) => (
        error instanceof
          OperatorRetryError
        && error.code
          === "INVALID_RETRY_CONFIGURATION"
      ),
    );

    assert.equal(executed, false);
  },
);

test(
  "synchronous transient operation retries without real delay",
  () => {
    let attempts = 0;
    const delays = [];

    const result =
      retryOperatorOperationSync({
        operationName:
          "Synchronous pull-request discovery",
        maxAttempts: 3,
        delayMs: 15,
        shouldRetry:
          isTransientGithubFailure,

        sleep(milliseconds) {
          delays.push(milliseconds);
        },

        operation() {
          attempts += 1;

          if (attempts === 1) {
            throw commandFailure({
              stderr:
                "HTTP 502 Bad Gateway",
            });
          }

          return {
            state: "OPEN",
          };
        },
      });

    assert.deepEqual(
      result,
      {
        state: "OPEN",
      },
    );

    assert.equal(attempts, 2);
    assert.deepEqual(delays, [15]);
  },
);

test(
  "structured retry renderer exposes actionable recovery evidence",
  () => {
    const error =
      new OperatorRetryError(
        "OPERATOR_RETRY_EXHAUSTED",
        "Post-mutation discovery failed after 3/3 attempts.",
        {
          operation:
            "Completion PR rediscovery",
          attempts: 3,
          maxAttempts: 3,
          command: "gh",
          args: [
            "pr",
            "list",
            "--state",
            "all",
            "--head",
            "chore/complete-TASK-0080",
          ],
          status: 1,
          stdout:
            "partial GitHub output",
          stderr:
            "HTTP 503 Service Unavailable",
          causeCode:
            "DISCOVERY_COMMAND_FAILED",
          mutationState:
            "pull-request creation may have occurred",
          recoveryRecommendation:
            "Inspect GitHub for an existing pull request before rerunning creation.",
        },
      );

    const rendered =
      renderOperatorRetryError(
        error,
      );

    assert.match(
      rendered,
      /ERROR \[OPERATOR_RETRY_EXHAUSTED\]/,
    );

    assert.match(
      rendered,
      /Operation: Completion PR rediscovery/,
    );

    assert.match(
      rendered,
      /Attempts: 3\/3/,
    );

    assert.match(
      rendered,
      /Command: gh pr list --state all --head chore\/complete-TASK-0080/,
    );

    assert.match(
      rendered,
      /Exit status: 1/,
    );

    assert.match(
      rendered,
      /Cause code: DISCOVERY_COMMAND_FAILED/,
    );

    assert.match(
      rendered,
      /partial GitHub output/,
    );

    assert.match(
      rendered,
      /HTTP 503 Service Unavailable/,
    );

    assert.match(
      rendered,
      /Mutation state: pull-request creation may have occurred/,
    );

    assert.match(
      rendered,
      /Recovery: Inspect GitHub for an existing pull request before rerunning creation\./,
    );
  },
);

test(
  "operator error renderer preserves concise generic errors",
  () => {
    assert.equal(
      renderOperatorRetryError(
        new Error("fixture failure"),
      ),
      "ERROR: fixture failure",
    );
  },
);
