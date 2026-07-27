import assert from "node:assert/strict";
import test from "node:test";

import {
  DIAGNOSTIC_REDACTION_MARKER,
  OPERATOR_DIAGNOSTIC_LIMITS,
  boundOperatorDiagnosticOutput,
  sanitizeOperatorCommandArguments,
  sanitizeOperatorDiagnosticDetails,
  sanitizeOperatorDiagnosticText,
  truncateDiagnosticText,
} from "../src/operator-diagnostics.mjs";

test(
  "diagnostic text normalizes lines and removes terminal control",
  () => {
    const rendered =
      sanitizeOperatorDiagnosticText(
        [
          "safe\r\nline\rnext\tok",
          "\x00\x08",
          "\x1b[31mred\x1b[0m",
          "\x1b]0;terminal title\x07done",
          "\x7f",
        ].join(""),
      );

    assert.match(
      rendered,
      /safe\nline\nnext\tok/,
    );

    assert.match(
      rendered,
      /\\x00\\x08red/,
    );

    assert.match(
      rendered,
      /done\\x7f/,
    );

    assert.doesNotMatch(
      rendered,
      /\x1b/,
    );

    assert.doesNotMatch(
      rendered,
      /terminal title/,
    );

    assert.doesNotMatch(
      rendered,
      /\r/,
    );
  },
);

test(
  "diagnostic text redacts authorization and token families",
  () => {
    const secrets = [
      "ghp_1234567890ABCDEFGHIJ",
      "github_pat_1234567890_ABCDEFGHIJ",
      "ghs_1234567890ABCDEFGHIJ",
      "npm_1234567890ABCDEFGHIJ",
      "bearer-secret-value",
      "basic-secret-value",
    ];

    const rendered =
      sanitizeOperatorDiagnosticText(
        [
          `Authorization: Bearer ${secrets[4]}`,
          `authorization: Basic ${secrets[5]}`,
          secrets[0],
          secrets[1],
          secrets[2],
          secrets[3],
        ].join("\n"),
      );

    for (const secret of secrets) {
      assert.doesNotMatch(
        rendered,
        new RegExp(secret),
      );
    }

    assert.match(
      rendered,
      /\[REDACTED\]/,
    );
  },
);

test(
  "diagnostic text redacts URL credentials and assignments",
  () => {
    const rendered =
      sanitizeOperatorDiagnosticText(
        [
          "https://user:password@example.test/private",
          "token=secret-token",
          'password: "secret-password"',
          "api_key=secret-api-key",
          "authorization=secret-auth",
        ].join("\n"),
      );

    for (
      const secret of [
        "password@example",
        "secret-token",
        "secret-password",
        "secret-api-key",
        "secret-auth",
      ]
    ) {
      assert.doesNotMatch(
        rendered,
        new RegExp(secret),
      );
    }

    assert.match(
      rendered,
      /https:\/\/\[REDACTED\]@example\.test/,
    );
  },
);

test(
  "command argument sanitizer redacts split and assigned secrets",
  () => {
    const args =
      sanitizeOperatorCommandArguments([
        "pr",
        "view",
        "--token",
        "ghp_1234567890ABCDEFGHIJ",
        "--password=visible-password",
        "safe",
      ]);

    assert.deepEqual(
      args,
      [
        "pr",
        "view",
        "--token",
        DIAGNOSTIC_REDACTION_MARKER,
        `--password=${DIAGNOSTIC_REDACTION_MARKER}`,
        "safe",
      ],
    );
  },
);

test(
  "diagnostic truncation is deterministic and bounded",
  () => {
    const source = "x".repeat(200);
    const first =
      truncateDiagnosticText(source, 80);
    const second =
      truncateDiagnosticText(source, 80);

    assert.equal(first, second);
    assert.ok(first.length <= 80);

    assert.match(
      first,
      /\.\.\.\[truncated \d+ characters\]$/,
    );
  },
);

test(
  "structured diagnostic details use field-specific limits",
  () => {
    const secret =
      "ghp_1234567890ABCDEFGHIJ";

    const details =
      sanitizeOperatorDiagnosticDetails({
        operation:
          "Completion PR rediscovery",
        attempts: 3,
        maxAttempts: 3,
        command: "gh",
        args: [
          "pr",
          "list",
          "--token",
          secret,
        ],
        status: 1,
        stdout:
          `${secret}\n`
          + "o".repeat(10000),
        stderr:
          "\x1b[31mHTTP 503\x1b[0m\r"
          + "e".repeat(10000),
        causeCode:
          "DISCOVERY_COMMAND_FAILED",
        mutationState:
          "pull-request creation may have occurred",
        recoveryRecommendation:
          "Inspect GitHub before retrying.",
      });

    const serialized =
      JSON.stringify(details);

    assert.doesNotMatch(
      serialized,
      new RegExp(secret),
    );

    assert.ok(
      details.stdout.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.stdout,
    );

    assert.ok(
      details.stderr.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.stderr,
    );

    assert.doesNotMatch(
      details.stderr,
      /\x1b|\r/,
    );

    assert.equal(details.attempts, 3);
    assert.equal(details.maxAttempts, 3);
    assert.equal(details.status, 1);
  },
);

test(
  "rendered diagnostic output has a deterministic total bound",
  () => {
    const source =
      "line\n".repeat(10000);

    const rendered =
      boundOperatorDiagnosticOutput(
        source,
      );

    assert.ok(
      rendered.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.rendered,
    );

    assert.match(
      rendered,
      /\.\.\.\[truncated \d+ characters\]$/,
    );
  },
);

test(
  "clean diagnostic values remain readable",
  () => {
    assert.equal(
      sanitizeOperatorDiagnosticText(
        "HTTP 503 Service Unavailable",
      ),
      "HTTP 503 Service Unavailable",
    );

    assert.equal(
      sanitizeOperatorDiagnosticText(42),
      "42",
    );

    assert.equal(
      sanitizeOperatorDiagnosticText(
        ["one", "two"],
      ),
      "one two",
    );

    assert.equal(
      sanitizeOperatorDiagnosticText(
        new Error("safe error"),
      ),
      "safe error",
    );
  },
);


test(
  "diagnostic limits cover below exact and above boundary values",
  () => {
    const localLimit = 64;

    const below =
      sanitizeOperatorDiagnosticText(
        "a".repeat(localLimit - 1),
        {
          maxLength: localLimit,
        },
      );

    const exact =
      sanitizeOperatorDiagnosticText(
        "b".repeat(localLimit),
        {
          maxLength: localLimit,
        },
      );

    const above =
      sanitizeOperatorDiagnosticText(
        "c".repeat(localLimit + 1),
        {
          maxLength: localLimit,
        },
      );

    assert.equal(
      below,
      "a".repeat(localLimit - 1),
    );

    assert.equal(
      exact,
      "b".repeat(localLimit),
    );

    assert.ok(
      above.length <= localLimit,
    );

    assert.match(
      above,
      /\.\.\.\[truncated \d+ characters\]$/,
    );

    const exactDetails =
      sanitizeOperatorDiagnosticDetails({
        operation:
          "o".repeat(
            OPERATOR_DIAGNOSTIC_LIMITS.text,
          ),
        stdout:
          "s".repeat(
            OPERATOR_DIAGNOSTIC_LIMITS.stdout,
          ),
        stderr:
          "e".repeat(
            OPERATOR_DIAGNOSTIC_LIMITS.stderr,
          ),
      });

    assert.equal(
      exactDetails.operation.length,
      OPERATOR_DIAGNOSTIC_LIMITS.text,
    );

    assert.equal(
      exactDetails.stdout.length,
      OPERATOR_DIAGNOSTIC_LIMITS.stdout,
    );

    assert.equal(
      exactDetails.stderr.length,
      OPERATOR_DIAGNOSTIC_LIMITS.stderr,
    );

    const aboveDetails =
      sanitizeOperatorDiagnosticDetails({
        operation:
          "o".repeat(
            OPERATOR_DIAGNOSTIC_LIMITS.text
            + 1,
          ),
        stdout:
          "s".repeat(
            OPERATOR_DIAGNOSTIC_LIMITS.stdout
            + 1,
          ),
        stderr:
          "e".repeat(
            OPERATOR_DIAGNOSTIC_LIMITS.stderr
            + 1,
          ),
      });

    assert.ok(
      aboveDetails.operation.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.text,
    );

    assert.ok(
      aboveDetails.stdout.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.stdout,
    );

    assert.ok(
      aboveDetails.stderr.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.stderr,
    );

    assert.match(
      aboveDetails.operation,
      /\.\.\.\[truncated \d+ characters\]$/,
    );

    assert.match(
      aboveDetails.stdout,
      /\.\.\.\[truncated \d+ characters\]$/,
    );

    assert.match(
      aboveDetails.stderr,
      /\.\.\.\[truncated \d+ characters\]$/,
    );

    const exactRendered =
      boundOperatorDiagnosticOutput(
        "r".repeat(
          OPERATOR_DIAGNOSTIC_LIMITS.rendered,
        ),
      );

    const aboveRendered =
      boundOperatorDiagnosticOutput(
        "r".repeat(
          OPERATOR_DIAGNOSTIC_LIMITS.rendered
          + 1,
        ),
      );

    assert.equal(
      exactRendered.length,
      OPERATOR_DIAGNOSTIC_LIMITS.rendered,
    );

    assert.ok(
      aboveRendered.length
      <= OPERATOR_DIAGNOSTIC_LIMITS.rendered,
    );

    assert.match(
      aboveRendered,
      /\.\.\.\[truncated \d+ characters\]$/,
    );
  },
);
