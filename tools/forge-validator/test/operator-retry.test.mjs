import assert from "node:assert/strict";
import test from "node:test";

import {
  OPERATOR_DIAGNOSTIC_LIMITS,
} from "../src/operator-diagnostics.mjs";

import {
  singleAttemptRetryOptions,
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


test(
  "single-attempt nested retry options disable inner retry ownership",
  () => {
    let originalSleepCalled = false;

    const options =
      singleAttemptRetryOptions({
        maxAttempts: 9,
        delayMs: 250,
        marker: "preserved",

        sleep() {
          originalSleepCalled = true;
        },
      });

    assert.equal(
      options.maxAttempts,
      1,
    );

    assert.equal(
      options.delayMs,
      0,
    );

    assert.equal(
      options.marker,
      "preserved",
    );

    options.sleep();

    assert.equal(
      originalSleepCalled,
      false,
    );
  },
);

test(
  "exhausted retry details and rendering sanitize untrusted diagnostics",
  async () => {
    const githubSecret =
      "ghp_1234567890ABCDEFGHIJ";

    const npmSecret =
      "npm_1234567890ABCDEFGHIJ";

    let captured;

    try {
      await retryOperatorOperation({
        operationName:
          "Completion PR rediscovery",

        maxAttempts: 1,

        mutationState:
          "pull-request creation may have occurred",

        recoveryRecommendation:
          "Inspect GitHub before rerunning.",

        shouldRetry:
          isTransientGithubFailure,

        async operation() {
          throw commandFailure({
            args: [
              "pr",
              "list",
              "--token",
              githubSecret,
            ],

            stdout:
              `Authorization: Bearer ${githubSecret}\n`
              + "o".repeat(10000),

            stderr:
              `\x1b[31mHTTP 503\x1b[0m\r`
              + `password=${npmSecret}\x00`,
          });
        },
      });
    } catch (error) {
      captured = error;
    }

    assert.ok(
      captured instanceof
        OperatorRetryError,
    );

    const serialized =
      JSON.stringify(
        captured.details,
      );

    assert.doesNotMatch(
      serialized,
      new RegExp(githubSecret),
    );

    assert.doesNotMatch(
      serialized,
      new RegExp(npmSecret),
    );

    const rendered =
      renderOperatorRetryError(
        captured,
      );

    assert.doesNotMatch(
      rendered,
      new RegExp(githubSecret),
    );

    assert.doesNotMatch(
      rendered,
      new RegExp(npmSecret),
    );

    assert.doesNotMatch(
      rendered,
      /\x1b|\r|\x00/,
    );

    assert.match(
      rendered,
      /\[REDACTED\]/,
    );

    assert.match(
      rendered,
      /Attempts: 1\/1/,
    );

    assert.match(
      rendered,
      /Mutation state:/,
    );

    assert.match(
      rendered,
      /Recovery:/,
    );

    assert.ok(
      rendered.length <= 12288,
    );
  },
);


test(
  "ANSI-wrapped transient GitHub failure remains retryable",
  () => {
    const failure = commandFailure({
      command: "gh",
      stderr:
        "\x1b[31mHTTP 503 Service Unavailable\x1b[0m\r",
    });

    assert.equal(
      isTransientGithubFailure(failure),
      true,
    );
  },
);

test(
  "ANSI-wrapped authentication failure remains non-retryable",
  () => {
    const failure = commandFailure({
      command: "gh",
      stderr:
        "\x1b[31mHTTP 401: authentication required\x1b[0m\r",
    });

    assert.equal(
      isTransientGithubFailure(failure),
      false,
    );
  },
);


test(
  "sync and async exhausted retries report explicit classification",
  async () => {
    const createFailure = () =>
      commandFailure({
        command: "gh",
        status: 1,
        stderr:
          "HTTP 503 Service Unavailable",
      });

    let asyncFailure;

    try {
      await retryOperatorOperation({
        operationName:
          "Completion PR rediscovery",
        maxAttempts: 1,
        mutationState:
          "pull-request creation may have occurred",
        recoveryRecommendation:
          "Inspect GitHub before rerunning.",
        shouldRetry:
          isTransientGithubFailure,

        async operation() {
          throw createFailure();
        },
      });
    } catch (error) {
      asyncFailure = error;
    }

    let syncFailure;

    try {
      retryOperatorOperationSync({
        operationName:
          "Merge PR rediscovery",
        maxAttempts: 1,
        mutationState:
          "pull-request merge may have occurred",
        recoveryRecommendation:
          "Inspect GitHub before rerunning.",
        shouldRetry:
          isTransientGithubFailure,

        operation() {
          throw createFailure();
        },
      });
    } catch (error) {
      syncFailure = error;
    }

    for (
      const failure of [
        asyncFailure,
        syncFailure,
      ]
    ) {
      assert.ok(
        failure instanceof
          OperatorRetryError,
      );

      assert.equal(
        failure.details.classification,
        "retryable",
      );

      const rendered =
        renderOperatorRetryError(
          failure,
        );

      assert.match(
        rendered,
        /Classification: retryable/,
      );

      assert.match(
        rendered,
        /Attempts: 1\/1/,
      );

      assert.match(
        rendered,
        /Recovery:/,
      );
    }
  },
);


test(
  "actionable exhausted-retry fields survive adversarial total-output truncation",
  () => {
    const operationMarker =
      "OPERATION_MARKER";

    const mutationMarker =
      "MUTATION_MARKER";

    const recoveryMarker =
      "RECOVERY_MARKER";

    const error =
      new OperatorRetryError(
        "OPERATOR_RETRY_EXHAUSTED",
        "m".repeat(
          OPERATOR_DIAGNOSTIC_LIMITS.text,
        ),
        {
          operation:
            `${operationMarker}:`
            + "o".repeat(
              OPERATOR_DIAGNOSTIC_LIMITS.text,
            ),

          attempts: 3,
          maxAttempts: 3,

          command:
            "g".repeat(
              OPERATOR_DIAGNOSTIC_LIMITS.command,
            ),

          args: Array.from(
            { length: 24 },
            (_, index) =>
              `arg-${index}-`
              + "a".repeat(
                OPERATOR_DIAGNOSTIC_LIMITS.argument,
              ),
          ),

          status: 1,

          stdout:
            "s".repeat(
              OPERATOR_DIAGNOSTIC_LIMITS.stdout,
            ),

          stderr:
            "e".repeat(
              OPERATOR_DIAGNOSTIC_LIMITS.stderr,
            ),

          causeCode:
            "PULL_REQUEST_DISCOVERY_FAILED",

          classification:
            "retryable",

          mutationState:
            `${mutationMarker}:`
            + "u".repeat(
              OPERATOR_DIAGNOSTIC_LIMITS.text,
            ),

          recoveryRecommendation:
            `${recoveryMarker}:`
            + "r".repeat(
              OPERATOR_DIAGNOSTIC_LIMITS.text,
            ),
        },
      );

    const rendered =
      renderOperatorRetryError(error);

    assert.ok(
      rendered.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.rendered,
    );

    assert.match(
      rendered,
      /Attempts: 3\/3/,
    );

    assert.match(
      rendered,
      /Command:/,
    );

    assert.match(
      rendered,
      /Exit status: 1/,
    );

    assert.match(
      rendered,
      /Classification: retryable/,
    );

    assert.match(
      rendered,
      new RegExp(operationMarker),
    );

    assert.match(
      rendered,
      new RegExp(mutationMarker),
    );

    assert.match(
      rendered,
      new RegExp(recoveryMarker),
    );

    assert.match(
      rendered,
      /\.\.\.\[truncated \d+ characters\]$/,
    );
  },
);
