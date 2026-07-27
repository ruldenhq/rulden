export const DIAGNOSTIC_REDACTION_MARKER =
  "[REDACTED]";

export const OPERATOR_DIAGNOSTIC_LIMITS =
  Object.freeze({
    command: 512,
    argument: 512,
    text: 2048,
    stdout: 4096,
    stderr: 4096,
    rendered: 12288,
  });

const ANSI_OSC_PATTERN =
  /\u001B\][\s\S]*?(?:\u0007|\u001B\\)/g;

const ANSI_CSI_PATTERN =
  /\u001B\[[0-?]*[ -/]*[@-~]/g;

const ANSI_ESCAPE_PATTERN =
  /\u001B[@-_]/g;

const TOKEN_PATTERN =
  /\b(?:github_pat_[A-Za-z0-9_]+|gh[pousr]_[A-Za-z0-9_]+|npm_[A-Za-z0-9_]+)\b/g;

const SENSITIVE_NAME_SOURCE = [
  "token",
  "password",
  "passwd",
  "secret",
  "api[_-]?key",
  "apikey",
  "access[_-]?key",
  "auth",
  "authorization",
].join("|");

const SENSITIVE_FLAG_PATTERN =
  new RegExp(
    `^--?(?:${SENSITIVE_NAME_SOURCE})$`,
    "i",
  );

const SENSITIVE_FLAG_ASSIGNMENT_PATTERN =
  new RegExp(
    `^(--?(?:${SENSITIVE_NAME_SOURCE}))=(.*)$`,
    "i",
  );

const QUOTED_ASSIGNMENT_PATTERN =
  new RegExp(
    `\\b(${SENSITIVE_NAME_SOURCE})(\\s*[:=]\\s*)(["'])(.*?)\\3`,
    "gi",
  );

const UNQUOTED_ASSIGNMENT_PATTERN =
  new RegExp(
    `\\b(${SENSITIVE_NAME_SOURCE})(\\s*[:=]\\s*)([^\\s,;&]+)`,
    "gi",
  );

function diagnosticString(value) {
  if (value === null || value === undefined) {
    return "";
  }

  if (value instanceof Error) {
    return value.message || String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((entry) => diagnosticString(entry))
      .join(" ");
  }

  return String(value);
}

function stripAnsiSequences(value) {
  return value
    .replace(ANSI_OSC_PATTERN, "")
    .replace(ANSI_CSI_PATTERN, "")
    .replace(ANSI_ESCAPE_PATTERN, "");
}

export function normalizeOperatorDiagnosticClassificationText(
  value,
) {
  return stripAnsiSequences(
    diagnosticString(value)
      .replace(/\r\n?/g, "\n"),
  );
}

function redactAuthorizationHeaders(value) {
  return value.replace(
    /(authorization\s*:\s*)(?:bearer|basic)\s+[^\s\r\n]+/gi,
    `$1${DIAGNOSTIC_REDACTION_MARKER}`,
  );
}

function redactCredentialUrls(value) {
  return value.replace(
    /([a-z][a-z0-9+.-]*:\/\/)([^/\s:@]+):([^@\s/]+)@/gi,
    `$1${DIAGNOSTIC_REDACTION_MARKER}@`,
  );
}

function redactSensitiveAssignments(value) {
  return value
    .replace(
      QUOTED_ASSIGNMENT_PATTERN,
      (
        _match,
        key,
        separator,
        quote,
      ) => (
        `${key}${separator}${quote}`
        + `${DIAGNOSTIC_REDACTION_MARKER}${quote}`
      ),
    )
    .replace(
      UNQUOTED_ASSIGNMENT_PATTERN,
      (
        _match,
        key,
        separator,
      ) => (
        `${key}${separator}`
        + DIAGNOSTIC_REDACTION_MARKER
      ),
    );
}

function redactSecrets(value) {
  return redactSensitiveAssignments(
    redactCredentialUrls(
      redactAuthorizationHeaders(value),
    ),
  ).replace(
    TOKEN_PATTERN,
    DIAGNOSTIC_REDACTION_MARKER,
  );
}

function escapeUnsafeControls(value) {
  return value.replace(
    /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g,
    (character) => (
      `\\x${character
        .charCodeAt(0)
        .toString(16)
        .padStart(2, "0")}`
    ),
  );
}

export function truncateDiagnosticText(
  value,
  maxLength,
) {
  const text = diagnosticString(value);

  if (
    !Number.isSafeInteger(maxLength)
    || maxLength <= 0
  ) {
    throw new TypeError(
      "Diagnostic maxLength must be a positive integer.",
    );
  }

  if (text.length <= maxLength) {
    return text;
  }

  let prefixLength = Math.max(
    0,
    maxLength - 32,
  );

  for (
    let iteration = 0;
    iteration < 10;
    iteration += 1
  ) {
    const omitted =
      text.length - prefixLength;

    const marker =
      `...[truncated ${omitted} characters]`;

    const nextPrefixLength = Math.max(
      0,
      maxLength - marker.length,
    );

    if (nextPrefixLength === prefixLength) {
      return (
        text.slice(0, prefixLength)
        + marker
      );
    }

    prefixLength = nextPrefixLength;
  }

  const omitted =
    text.length - prefixLength;

  const marker =
    `...[truncated ${omitted} characters]`;

  return (
    text.slice(0, prefixLength)
    + marker
  ).slice(0, maxLength);
}

export function sanitizeOperatorDiagnosticText(
  value,
  {
    maxLength =
      OPERATOR_DIAGNOSTIC_LIMITS.text,
  } = {},
) {
  const normalized =
    normalizeOperatorDiagnosticClassificationText(
      value,
    );

  const sanitized = escapeUnsafeControls(
    redactSecrets(normalized),
  );

  return truncateDiagnosticText(
    sanitized,
    maxLength,
  );
}

export function sanitizeOperatorCommandArguments(
  value,
  {
    maxLength =
      OPERATOR_DIAGNOSTIC_LIMITS.argument,
  } = {},
) {
  if (!Array.isArray(value)) {
    return [];
  }

  const result = [];
  let redactNext = false;

  for (const rawArgument of value) {
    const argument =
      diagnosticString(rawArgument);

    if (redactNext) {
      result.push(
        DIAGNOSTIC_REDACTION_MARKER,
      );

      redactNext = false;
      continue;
    }

    if (
      SENSITIVE_FLAG_PATTERN.test(
        argument,
      )
    ) {
      result.push(
        sanitizeOperatorDiagnosticText(
          argument,
          { maxLength },
        ),
      );

      redactNext = true;
      continue;
    }

    const assignment =
      argument.match(
        SENSITIVE_FLAG_ASSIGNMENT_PATTERN,
      );

    if (assignment) {
      result.push(
        truncateDiagnosticText(
          `${assignment[1]}=`
          + DIAGNOSTIC_REDACTION_MARKER,
          maxLength,
        ),
      );

      continue;
    }

    result.push(
      sanitizeOperatorDiagnosticText(
        argument,
        { maxLength },
      ),
    );
  }

  return result;
}

function integerOrNull(value) {
  return Number.isInteger(value)
    ? value
    : null;
}

export function sanitizeOperatorDiagnosticDetails(
  value,
) {
  const details = (
    value
    && typeof value === "object"
  )
    ? value
    : {};

  return {
    operation:
      sanitizeOperatorDiagnosticText(
        details.operation,
      ),

    attempts:
      integerOrNull(details.attempts),

    maxAttempts:
      integerOrNull(details.maxAttempts),

    command:
      sanitizeOperatorDiagnosticText(
        details.command,
        {
          maxLength:
            OPERATOR_DIAGNOSTIC_LIMITS.command,
        },
      ) || null,

    args:
      sanitizeOperatorCommandArguments(
        details.args,
      ),

    status:
      integerOrNull(details.status),

    stdout:
      sanitizeOperatorDiagnosticText(
        details.stdout,
        {
          maxLength:
            OPERATOR_DIAGNOSTIC_LIMITS.stdout,
        },
      ),

    stderr:
      sanitizeOperatorDiagnosticText(
        details.stderr,
        {
          maxLength:
            OPERATOR_DIAGNOSTIC_LIMITS.stderr,
        },
      ),

    causeCode:
      sanitizeOperatorDiagnosticText(
        details.causeCode,
      ) || null,

    classification:
      sanitizeOperatorDiagnosticText(
        details.classification,
      ) || null,

    mutationState:
      sanitizeOperatorDiagnosticText(
        details.mutationState,
      ),

    recoveryRecommendation:
      sanitizeOperatorDiagnosticText(
        details.recoveryRecommendation,
      ),
  };
}

export function boundOperatorDiagnosticOutput(
  value,
  {
    maxLength =
      OPERATOR_DIAGNOSTIC_LIMITS.rendered,
  } = {},
) {
  return sanitizeOperatorDiagnosticText(
    value,
    { maxLength },
  );
}
