import {
  OPERATOR_DIAGNOSTIC_LIMITS,
  boundOperatorDiagnosticOutput,
  normalizeOperatorDiagnosticClassificationText,
  sanitizeOperatorDiagnosticDetails,
  sanitizeOperatorDiagnosticText,
} from "./operator-diagnostics.mjs";

const TRANSIENT_GITHUB_PATTERNS = Object.freeze([
  /\bHTTP\s*(?:500|502|503|504)\b/i,
  /\b500 Internal Server Error\b/i,
  /\b502 Bad Gateway\b/i,
  /\b503 Service Unavailable\b/i,
  /\b504 Gateway Timeout\b/i,
  /\bEAI_AGAIN\b/i,
  /\bECONNRESET\b/i,
  /\bETIMEDOUT\b/i,
  /\bENETUNREACH\b/i,
  /\bconnection reset\b/i,
  /\bconnection closed\b/i,
  /\bsocket hang up\b/i,
  /\bTLS handshake timeout\b/i,
  /\brequest timed out\b/i,
  /\boperation timed out\b/i,
  /\btemporarily unavailable\b/i,
]);

const NON_RETRYABLE_GITHUB_PATTERNS = Object.freeze([
  /\bHTTP\s*(?:400|401|403|404|409|422)\b/i,
  /\bauthentication\b/i,
  /\bnot logged in\b/i,
  /\bgh auth login\b/i,
  /\bunauthorized\b/i,
  /\bforbidden\b/i,
  /\bpermission denied\b/i,
  /\bresource not accessible\b/i,
  /\binvalid json\b/i,
  /\bunknown argument\b/i,
  /\bunknown command\b/i,
  /\bmerge conflict\b/i,
  /\bchecks? (?:failed|failing)\b/i,
]);

export class OperatorRetryError extends Error {
  constructor(
    code,
    message,
    details = {},
    options = {},
  ) {
    const publicFailure =
      code === "OPERATOR_RETRY_EXHAUSTED";

    const safeMessage = publicFailure
      ? sanitizeOperatorDiagnosticText(
        message,
        {
          maxLength:
            OPERATOR_DIAGNOSTIC_LIMITS.text,
        },
      )
      : message;

    super(safeMessage, options);

    this.name = "OperatorRetryError";
    this.code = code;
    this.details = publicFailure
      ? sanitizeOperatorDiagnosticDetails(
        details,
      )
      : details;
  }
}

export function singleAttemptRetryOptions(
  retryOptions = {},
) {
  const base = (
    retryOptions
    && typeof retryOptions === "object"
  )
    ? retryOptions
    : {};

  return {
    ...base,
    maxAttempts: 1,
    delayMs: 0,
    sleep() {},
  };
}

function stringValue(value) {
  return typeof value === "string"
    ? value
    : "";
}

function integerOrNull(value) {
  return Number.isInteger(value)
    ? value
    : null;
}

function normalizeArguments(value) {
  return Array.isArray(value)
    ? value.map((argument) => String(argument))
    : [];
}

export function extractOperatorFailureDetails(
  error,
) {
  const details = (
    error
    && typeof error === "object"
    && error.details
    && typeof error.details === "object"
  )
    ? error.details
    : {};

  const nestedResult = [
    details.result,
    details.commandResult,
    details.mergeResult,
  ].find(
    (value) => (
      value
      && typeof value === "object"
    ),
  ) ?? {};

  const nestedError = (
    nestedResult.error
    && typeof nestedResult.error === "object"
  )
    ? nestedResult.error
    : null;

  const command = stringValue(
    details.command
    ?? nestedResult.command,
  ) || null;

  const args = normalizeArguments(
    details.args
    ?? nestedResult.args,
  );

  const status = integerOrNull(
    details.status
    ?? details.exitCode
    ?? nestedResult.status,
  );

  const stdout = stringValue(
    details.stdout
    ?? nestedResult.stdout,
  );

  const stderr = stringValue(
    details.stderr
    ?? nestedResult.stderr,
  );

  const nestedMessage = stringValue(
    nestedError?.message,
  );

  const message = stringValue(
    error?.message,
  );

  return {
    code: stringValue(error?.code) || null,
    message,
    command,
    args,
    status,
    stdout,
    stderr,
    nestedMessage,
    combinedText: [
      message,
      stdout,
      stderr,
      nestedMessage,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function isTransientGithubFailure(
  error,
) {
  const failure =
    extractOperatorFailureDetails(error);

  const classificationText =
    normalizeOperatorDiagnosticClassificationText(
      failure.combinedText,
    );

  if (
    failure.command !== null
    && failure.command !== "gh"
  ) {
    return false;
  }

  if (
    NON_RETRYABLE_GITHUB_PATTERNS.some(
      (pattern) =>
        pattern.test(classificationText),
    )
  ) {
    return false;
  }

  return TRANSIENT_GITHUB_PATTERNS.some(
    (pattern) =>
      pattern.test(classificationText),
  );
}

function validateRetryConfiguration({
  operation,
  shouldRetry,
  maxAttempts,
  delayMs,
  sleep,
}) {
  if (typeof operation !== "function") {
    throw new OperatorRetryError(
      "INVALID_RETRY_CONFIGURATION",
      "Retry operation must be a function.",
      {
        field: "operation",
      },
    );
  }

  if (typeof shouldRetry !== "function") {
    throw new OperatorRetryError(
      "INVALID_RETRY_CONFIGURATION",
      "Retry classifier must be a function.",
      {
        field: "shouldRetry",
      },
    );
  }

  if (
    !Number.isSafeInteger(maxAttempts)
    || maxAttempts <= 0
  ) {
    throw new OperatorRetryError(
      "INVALID_RETRY_CONFIGURATION",
      "Retry maxAttempts must be a positive integer.",
      {
        field: "maxAttempts",
        value: maxAttempts,
      },
    );
  }

  if (
    !Number.isFinite(delayMs)
    || delayMs < 0
  ) {
    throw new OperatorRetryError(
      "INVALID_RETRY_CONFIGURATION",
      "Retry delayMs must be a non-negative number.",
      {
        field: "delayMs",
        value: delayMs,
      },
    );
  }

  if (typeof sleep !== "function") {
    throw new OperatorRetryError(
      "INVALID_RETRY_CONFIGURATION",
      "Retry sleep must be a function.",
      {
        field: "sleep",
      },
    );
  }
}

function defaultSleep(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function defaultSyncSleep(milliseconds) {
  if (milliseconds <= 0) {
    return;
  }

  const state = new Int32Array(
    new SharedArrayBuffer(4),
  );

  Atomics.wait(
    state,
    0,
    0,
    milliseconds,
  );
}

export function retryOperatorOperationSync({
  operation,
  shouldRetry,
  operationName = "Operator operation",
  maxAttempts = 3,
  delayMs = 250,
  sleep = defaultSyncSleep,
  mutationState = "none",
  recoveryRecommendation =
    "Retry the operator after confirming GitHub availability.",
}) {
  validateRetryConfiguration({
    operation,
    shouldRetry,
    maxAttempts,
    delayMs,
    sleep,
  });

  for (
    let attempt = 1;
    attempt <= maxAttempts;
    attempt += 1
  ) {
    try {
      return operation({
        attempt,
        maxAttempts,
      });
    } catch (error) {
      if (!shouldRetry(error)) {
        throw error;
      }

      if (attempt === maxAttempts) {
        const failure =
          extractOperatorFailureDetails(
            error,
          );

        throw new OperatorRetryError(
          "OPERATOR_RETRY_EXHAUSTED",
          `${operationName} failed after ${attempt}/${maxAttempts} attempts.`,
          {
            operation:
              operationName,
            attempts:
              attempt,
            maxAttempts,
            command:
              failure.command,
            args:
              failure.args,
            status:
              failure.status,
            stdout:
              failure.stdout,
            stderr:
              failure.stderr,
            causeCode:
              failure.code,
            classification:
              "retryable",
            mutationState,
            recoveryRecommendation,
          },
          {
            cause: error,
          },
        );
      }

      sleep(delayMs, {
        attempt,
        maxAttempts,
        error,
      });
    }
  }

  throw new OperatorRetryError(
    "UNREACHABLE_RETRY_STATE",
    "Retry operation reached an unreachable state.",
  );
}


export async function retryOperatorOperation({
  operation,
  shouldRetry,
  operationName = "Operator operation",
  maxAttempts = 3,
  delayMs = 250,
  sleep = defaultSleep,
  mutationState = "none",
  recoveryRecommendation =
    "Retry the operator after confirming GitHub availability.",
}) {
  validateRetryConfiguration({
    operation,
    shouldRetry,
    maxAttempts,
    delayMs,
    sleep,
  });

  for (
    let attempt = 1;
    attempt <= maxAttempts;
    attempt += 1
  ) {
    try {
      return await operation({
        attempt,
        maxAttempts,
      });
    } catch (error) {
      const retryable =
        Boolean(shouldRetry(error));

      if (!retryable) {
        throw error;
      }

      if (attempt === maxAttempts) {
        const failure =
          extractOperatorFailureDetails(
            error,
          );

        throw new OperatorRetryError(
          "OPERATOR_RETRY_EXHAUSTED",
          `${operationName} failed after ${attempt}/${maxAttempts} attempts.`,
          {
            operation:
              operationName,
            attempts:
              attempt,
            maxAttempts,
            command:
              failure.command,
            args:
              failure.args,
            status:
              failure.status,
            stdout:
              failure.stdout,
            stderr:
              failure.stderr,
            causeCode:
              failure.code,
            classification:
              "retryable",
            mutationState,
            recoveryRecommendation,
          },
          {
            cause: error,
          },
        );
      }

      await sleep(delayMs, {
        attempt,
        maxAttempts,
        error,
      });
    }
  }

  throw new OperatorRetryError(
    "UNREACHABLE_RETRY_STATE",
    "Retry operation reached an unreachable state.",
  );
}

const OPERATOR_RETRY_RENDER_LIMITS =
  Object.freeze({
    code: 256,
    message: 1024,
    operation: 1024,
    commandLine: 2048,
    causeCode: 512,
    classification: 256,
    mutationState: 1024,
    recoveryRecommendation: 2048,
  });

function renderBoundedRetryValue(
  value,
  maxLength,
) {
  return sanitizeOperatorDiagnosticText(
    value,
    { maxLength },
  );
}

function renderBoundedRetryCommand(
  details,
) {
  if (!details.command) {
    return "";
  }

  return renderBoundedRetryValue(
    [
      details.command,
      ...details.args,
    ].join(" "),
    OPERATOR_RETRY_RENDER_LIMITS.commandLine,
  );
}

export function renderOperatorRetryError(
  error,
) {
  if (
    !(error instanceof OperatorRetryError)
  ) {
    const message =
      sanitizeOperatorDiagnosticText(
        error?.message
        ?? String(error),
      );

    return boundOperatorDiagnosticOutput(
      `ERROR: ${message}`,
    );
  }

  const details =
    sanitizeOperatorDiagnosticDetails(
      error.details ?? {},
    );

  const code =
    renderBoundedRetryValue(
      error.code,
      OPERATOR_RETRY_RENDER_LIMITS.code,
    );

  const message =
    renderBoundedRetryValue(
      error.message,
      OPERATOR_RETRY_RENDER_LIMITS.message,
    );

  const lines = [
    `ERROR [${code}]: ${message}`,
  ];

  if (details.operation) {
    lines.push(
      `Operation: ${renderBoundedRetryValue(
        details.operation,
        OPERATOR_RETRY_RENDER_LIMITS.operation,
      )}`,
    );
  }

  if (
    Number.isInteger(details.attempts)
    && Number.isInteger(
      details.maxAttempts,
    )
  ) {
    lines.push(
      `Attempts: ${details.attempts}/${details.maxAttempts}`,
    );
  }

  const command =
    renderBoundedRetryCommand(details);

  if (command) {
    lines.push(
      `Command: ${command}`,
    );
  }

  if (
    details.status !== null
    && details.status !== undefined
  ) {
    lines.push(
      `Exit status: ${details.status}`,
    );
  }

  if (details.causeCode) {
    lines.push(
      `Cause code: ${renderBoundedRetryValue(
        details.causeCode,
        OPERATOR_RETRY_RENDER_LIMITS.causeCode,
      )}`,
    );
  }

  if (details.classification) {
    lines.push(
      `Classification: ${renderBoundedRetryValue(
        details.classification,
        OPERATOR_RETRY_RENDER_LIMITS.classification,
      )}`,
    );
  }

  if (details.mutationState) {
    lines.push(
      `Mutation state: ${renderBoundedRetryValue(
        details.mutationState,
        OPERATOR_RETRY_RENDER_LIMITS.mutationState,
      )}`,
    );
  }

  if (
    details.recoveryRecommendation
  ) {
    lines.push(
      `Recovery: ${renderBoundedRetryValue(
        details.recoveryRecommendation,
        OPERATOR_RETRY_RENDER_LIMITS.recoveryRecommendation,
      )}`,
    );
  }

  const stdout =
    details.stdout.trim();

  if (stdout.length > 0) {
    lines.push(
      "stdout:",
      stdout,
    );
  }

  const stderr =
    details.stderr.trim();

  if (stderr.length > 0) {
    lines.push(
      "stderr:",
      stderr,
    );
  }

  return boundOperatorDiagnosticOutput(
    lines.join("\n"),
  );
}
