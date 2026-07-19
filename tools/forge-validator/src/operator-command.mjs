import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { parseDocument } from "yaml";

import { validateRepository } from "./validate.mjs";

const TASK_ID_PATTERN = /^TASK-\d{4}$/;
const SHA_PATTERN = /^[0-9a-f]{40}$/;

export class OperatorCommandError extends Error {
  constructor(code, message, details = {}) {
    super(message);

    this.name = "OperatorCommandError";
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = {}) {
  throw new OperatorCommandError(
    code,
    message,
    details,
  );
}

export function validateTaskId(taskId) {
  if (!TASK_ID_PATTERN.test(taskId ?? "")) {
    fail(
      "INVALID_TASK_ID",
      `Invalid task id '${taskId ?? ""}'. Expected TASK-XXXX.`,
      { taskId },
    );
  }

  return taskId;
}

export function validatePositiveInteger(
  value,
  label = "Value",
) {
  const normalized = typeof value === "number"
    ? value
    : Number(value);

  if (
    !Number.isSafeInteger(normalized)
    || normalized <= 0
  ) {
    fail(
      "INVALID_POSITIVE_INTEGER",
      `${label} must be a positive integer.`,
      { label, value },
    );
  }

  return normalized;
}

export function validateNonEmptyText(
  value,
  label = "Value",
) {
  if (
    typeof value !== "string"
    || value.trim().length === 0
  ) {
    fail(
      "INVALID_TEXT",
      `${label} must be a non-empty string.`,
      { label, value },
    );
  }

  return value;
}

export function validateGitOid(
  value,
  label = "Git OID",
) {
  if (!SHA_PATTERN.test(value ?? "")) {
    fail(
      "INVALID_GIT_OID",
      `${label} must be an exact 40-character lowercase Git OID.`,
      { label, value },
    );
  }

  return value;
}

export function validateBranchName(
  branchName,
  label = "Branch",
) {
  validateNonEmptyText(
    branchName,
    label,
  );

  const forbidden = /[\x00-\x20\x7f~^:?*[\]\\]/;

  const invalidSegment = branchName
    .split("/")
    .some(
      (segment) => (
        segment.length === 0
        || segment === "."
        || segment === ".."
        || segment.startsWith(".")
        || segment.endsWith(".")
        || segment.endsWith(".lock")
      ),
    );

  if (
    forbidden.test(branchName)
    || invalidSegment
    || branchName === "@"
    || branchName.startsWith("-")
    || branchName.startsWith("/")
    || branchName.endsWith("/")
    || branchName.includes("..")
    || branchName.includes("@{")
  ) {
    fail(
      "INVALID_BRANCH_NAME",
      `${label} is not a safe Git branch name: ${branchName}`,
      { label, branchName },
    );
  }

  return branchName;
}

export function stripOptionalSeparator(argv) {
  if (!Array.isArray(argv)) {
    fail(
      "INVALID_ARGUMENT_VECTOR",
      "Command arguments must be an array.",
    );
  }

  return argv[0] === "--"
    ? argv.slice(1)
    : [...argv];
}

export function parseStrictFlags(
  argv,
  {
    valueFlags = [],
    booleanFlags = [],
  } = {},
) {
  const args = stripOptionalSeparator(argv);
  const allowedValues = new Set(valueFlags);
  const allowedBooleans = new Set(booleanFlags);
  const parsed = {};

  for (
    let index = 0;
    index < args.length;
    index += 1
  ) {
    const argument = args[index];

    if (
      typeof argument !== "string"
      || !argument.startsWith("--")
    ) {
      fail(
        "UNEXPECTED_POSITIONAL_ARGUMENT",
        `Unexpected positional argument: ${String(argument)}`,
      );
    }

    const equalsIndex = argument.indexOf("=");

    const flag = equalsIndex === -1
      ? argument
      : argument.slice(0, equalsIndex);

    const inlineValue = equalsIndex === -1
      ? null
      : argument.slice(equalsIndex + 1);

    if (
      !allowedValues.has(flag)
      && !allowedBooleans.has(flag)
    ) {
      fail(
        "UNKNOWN_ARGUMENT",
        `Unknown argument: ${flag}`,
        { flag },
      );
    }

    const key = flag.slice(2);

    if (Object.hasOwn(parsed, key)) {
      fail(
        "DUPLICATE_ARGUMENT",
        `Argument may only be provided once: ${flag}`,
        { flag },
      );
    }

    if (allowedBooleans.has(flag)) {
      if (inlineValue !== null) {
        fail(
          "BOOLEAN_ARGUMENT_HAS_VALUE",
          `Boolean argument does not accept a value: ${flag}`,
          { flag },
        );
      }

      parsed[key] = true;
      continue;
    }

    let value = inlineValue;

    if (value === null) {
      const next = args[index + 1];

      if (
        typeof next !== "string"
        || next.length === 0
        || next.startsWith("--")
      ) {
        fail(
          "MISSING_ARGUMENT_VALUE",
          `Missing value for ${flag}.`,
          { flag },
        );
      }

      value = next;
      index += 1;
    }

    if (value.length === 0) {
      fail(
        "MISSING_ARGUMENT_VALUE",
        `Missing value for ${flag}.`,
        { flag },
      );
    }

    parsed[key] = value;
  }

  for (const flag of booleanFlags) {
    const key = flag.slice(2);

    if (!Object.hasOwn(parsed, key)) {
      parsed[key] = false;
    }
  }

  return parsed;
}

export function defaultCommandRunner(
  command,
  args,
  options = {},
) {
  const result = spawnSync(
    command,
    args,
    {
      cwd: options.cwd,
      env: options.env,
      encoding: "utf8",
      maxBuffer: 1024 * 1024 * 64,
      shell: false,
    },
  );

  return {
    status: result.status ?? 1,
    signal: result.signal,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error,
  };
}

function normalizeCommandResult(result) {
  if (!result || typeof result !== "object") {
    return {
      status: 1,
      signal: null,
      stdout: "",
      stderr: "",
      error: new Error(
        "Command runner returned an invalid result.",
      ),
    };
  }

  return {
    status: Number.isInteger(result.status)
      ? result.status
      : 1,
    signal: result.signal ?? null,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error,
  };
}

export function runCheckedCommand(
  command,
  args,
  {
    cwd,
    commandRunner = defaultCommandRunner,
    errorCode = "COMMAND_FAILED",
    errorLabel = "Command",
  } = {},
) {
  let rawResult;

  try {
    rawResult = commandRunner(
      command,
      args,
      { cwd },
    );
  } catch (error) {
    fail(
      errorCode,
      `${errorLabel} could not be executed: ${error.message}`,
      {
        command,
        args,
        cwd,
        cause: error,
      },
    );
  }

  const result = normalizeCommandResult(rawResult);

  if (result.error || result.status !== 0) {
    fail(
      errorCode,
      `${errorLabel} failed with exit code ${result.status}.`,
      {
        command,
        args,
        cwd,
        result,
      },
    );
  }

  return result;
}

export function resolveOperatorRepositoryRoot({
  repoRoot,
  cwd = process.cwd(),
  commandRunner = defaultCommandRunner,
} = {}) {
  const explicitRoot = (
    repoRoot !== undefined
    && repoRoot !== null
  );

  const candidate = explicitRoot
    ? path.resolve(cwd, repoRoot)
    : path.resolve(cwd);

  const result = runCheckedCommand(
    "git",
    [
      "-C",
      candidate,
      "rev-parse",
      "--show-toplevel",
    ],
    {
      cwd,
      commandRunner,
      errorCode: "REPOSITORY_ROOT_UNAVAILABLE",
      errorLabel: "Git repository-root discovery",
    },
  );

  const discoveredRoot = result.stdout.trim();

  if (discoveredRoot.length === 0) {
    fail(
      "REPOSITORY_ROOT_UNAVAILABLE",
      `Git returned an empty repository root for ${candidate}.`,
      { candidate },
    );
  }

  const normalizedRoot = path.resolve(
    discoveredRoot,
  );

  if (
    explicitRoot
    && normalizedRoot !== candidate
  ) {
    fail(
      "EXPLICIT_REPOSITORY_ROOT_MISMATCH",
      `Explicit repository root '${candidate}' resolves to '${normalizedRoot}'.`,
      {
        explicitRoot: candidate,
        discoveredRoot: normalizedRoot,
      },
    );
  }

  return normalizedRoot;
}

export function readCurrentBranch({
  repositoryRoot,
  commandRunner = defaultCommandRunner,
}) {
  const result = runCheckedCommand(
    "git",
    [
      "branch",
      "--show-current",
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode: "CURRENT_BRANCH_UNAVAILABLE",
      errorLabel: "Current branch discovery",
    },
  );

  const branchName = result.stdout.trim();

  if (branchName.length === 0) {
    fail(
      "DETACHED_HEAD",
      "Operator commands require an attached Git branch.",
    );
  }

  return validateBranchName(
    branchName,
    "Current branch",
  );
}

export function inspectWorkingTree({
  repositoryRoot,
  commandRunner = defaultCommandRunner,
}) {
  const result = runCheckedCommand(
    "git",
    [
      "status",
      "--porcelain=v1",
      "--untracked-files=all",
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode: "WORKTREE_STATUS_UNAVAILABLE",
      errorLabel: "Working-tree discovery",
    },
  );

  const entries = result.stdout
    .split(/\r?\n/)
    .filter((line) => line.length > 0);

  return {
    clean: entries.length === 0,
    entries,
  };
}

export function readLocalRef({
  repositoryRoot,
  ref,
  commandRunner = defaultCommandRunner,
}) {
  validateNonEmptyText(ref, "Local ref");

  const result = normalizeCommandResult(
    commandRunner(
      "git",
      [
        "rev-parse",
        "--verify",
        "--quiet",
        ref,
      ],
      {
        cwd: repositoryRoot,
      },
    ),
  );

  if (
    !result.error
    && result.status === 1
    && result.stdout.trim() === ""
  ) {
    return null;
  }

  if (result.error || result.status !== 0) {
    fail(
      "LOCAL_REF_DISCOVERY_FAILED",
      `Could not resolve local ref '${ref}'.`,
      {
        ref,
        result,
      },
    );
  }

  return validateGitOid(
    result.stdout.trim(),
    `Local ref ${ref}`,
  );
}

export function readRemoteRef({
  repositoryRoot,
  remote = "origin",
  ref,
  commandRunner = defaultCommandRunner,
}) {
  validateNonEmptyText(remote, "Remote");
  validateNonEmptyText(ref, "Remote ref");

  const result = normalizeCommandResult(
    commandRunner(
      "git",
      [
        "ls-remote",
        "--exit-code",
        remote,
        ref,
      ],
      {
        cwd: repositoryRoot,
      },
    ),
  );

  if (
    !result.error
    && result.status === 2
    && result.stdout.trim() === ""
  ) {
    return null;
  }

  if (result.error || result.status !== 0) {
    fail(
      "REMOTE_REF_DISCOVERY_FAILED",
      `Could not resolve remote ref '${remote}/${ref}'.`,
      {
        remote,
        ref,
        result,
      },
    );
  }

  const lines = result.stdout
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);

  if (lines.length !== 1) {
    fail(
      "AMBIGUOUS_REMOTE_REF",
      `Expected one remote ref match for '${ref}', found ${lines.length}.`,
      {
        remote,
        ref,
        lines,
      },
    );
  }

  const [oid, returnedRef] =
    lines[0].split(/\s+/);

  if (returnedRef !== ref) {
    fail(
      "REMOTE_REF_MISMATCH",
      `Expected remote ref '${ref}', found '${returnedRef ?? ""}'.`,
      {
        expectedRef: ref,
        returnedRef,
      },
    );
  }

  return validateGitOid(
    oid,
    `Remote ref ${remote}/${ref}`,
  );
}

export function normalizePullRequest(pullRequest) {
  if (
    !pullRequest
    || typeof pullRequest !== "object"
  ) {
    fail(
      "INVALID_PULL_REQUEST",
      "Pull request metadata must be an object.",
    );
  }

  const state = String(
    pullRequest.state ?? "",
  ).toUpperCase();

  if (
    ![
      "OPEN",
      "MERGED",
      "CLOSED",
    ].includes(state)
  ) {
    fail(
      "INVALID_PULL_REQUEST_STATE",
      `Unsupported pull request state '${pullRequest.state ?? ""}'.`,
    );
  }

  return {
    number: validatePositiveInteger(
      pullRequest.number,
      "Pull request number",
    ),
    state,
    isDraft: Boolean(pullRequest.isDraft),
    headRefName: validateBranchName(
      pullRequest.headRefName,
      "Pull request head branch",
    ),
    headRefOid: validateGitOid(
      pullRequest.headRefOid,
      "Pull request head OID",
    ),
    baseRefName: validateBranchName(
      pullRequest.baseRefName,
      "Pull request base branch",
    ),
    url: validateNonEmptyText(
      pullRequest.url,
      "Pull request URL",
    ),
    mergeable: pullRequest.mergeable ?? null,
    mergeStateStatus:
      pullRequest.mergeStateStatus ?? null,
    mergeCommitOid:
      pullRequest.mergeCommitOid ?? null,
    mergedAt:
      pullRequest.mergedAt ?? null,
  };
}

export function assertPullRequestIdentity(
  pullRequest,
  {
    number,
    headRefName,
    headRefOid,
    baseRefName = "main",
    allowedStates = ["OPEN"],
    allowDraft = false,
  } = {},
) {
  const normalized = normalizePullRequest(
    pullRequest,
  );

  if (
    number !== undefined
    && normalized.number !== validatePositiveInteger(
      number,
      "Expected pull request number",
    )
  ) {
    fail(
      "PULL_REQUEST_NUMBER_MISMATCH",
      `Expected pull request #${number}, found #${normalized.number}.`,
    );
  }

  if (
    headRefName !== undefined
    && normalized.headRefName !== validateBranchName(
      headRefName,
      "Expected pull request head branch",
    )
  ) {
    fail(
      "PULL_REQUEST_HEAD_BRANCH_MISMATCH",
      `Expected PR head branch '${headRefName}', found '${normalized.headRefName}'.`,
    );
  }

  if (
    headRefOid !== undefined
    && normalized.headRefOid !== validateGitOid(
      headRefOid,
      "Expected pull request head OID",
    )
  ) {
    fail(
      "PULL_REQUEST_HEAD_OID_MISMATCH",
      `Expected PR head '${headRefOid}', found '${normalized.headRefOid}'.`,
    );
  }

  if (
    normalized.baseRefName !== validateBranchName(
      baseRefName,
      "Expected pull request base branch",
    )
  ) {
    fail(
      "PULL_REQUEST_BASE_MISMATCH",
      `Expected PR base '${baseRefName}', found '${normalized.baseRefName}'.`,
    );
  }

  const states = allowedStates.map(
    (state) => String(state).toUpperCase(),
  );

  if (!states.includes(normalized.state)) {
    fail(
      "PULL_REQUEST_STATE_MISMATCH",
      `Pull request state '${normalized.state}' is not allowed.`,
      { allowedStates: states },
    );
  }

  if (normalized.isDraft && !allowDraft) {
    fail(
      "PULL_REQUEST_IS_DRAFT",
      "Pull request must not be a draft.",
    );
  }

  return normalized;
}

export function readProjectVerificationCommand(
  repositoryRoot,
) {
  const projectPath = path.join(
    repositoryRoot,
    ".forge",
    "project.yaml",
  );

  let source;

  try {
    source = fs.readFileSync(
      projectPath,
      "utf8",
    );
  } catch (error) {
    fail(
      "PROJECT_CONTRACT_UNAVAILABLE",
      `Could not read .forge/project.yaml: ${error.message}`,
      {
        projectPath,
        cause: error,
      },
    );
  }

  const document = parseDocument(source);

  if (document.errors.length > 0) {
    fail(
      "PROJECT_CONTRACT_INVALID",
      `Could not parse .forge/project.yaml: ${document.errors[0].message}`,
      { projectPath },
    );
  }

  const command = document.getIn([
    "commands",
    "verify",
  ]);

  if (
    typeof command !== "string"
    || command.trim().length === 0
  ) {
    fail(
      "PROJECT_VERIFY_COMMAND_MISSING",
      ".forge/project.yaml must define a non-empty commands.verify value.",
      { projectPath },
    );
  }

  return command.trim();
}

export async function verifyOperatorRepository({
  repositoryRoot,
  commandRunner = defaultCommandRunner,
  repositoryValidator = validateRepository,
}) {
  const normalizedRoot = path.resolve(
    repositoryRoot,
  );

  await repositoryValidator(normalizedRoot);

  const command = readProjectVerificationCommand(
    normalizedRoot,
  );

  const result = runCheckedCommand(
    "bash",
    [
      "-lc",
      command,
    ],
    {
      cwd: normalizedRoot,
      commandRunner,
      errorCode: "PROJECT_VERIFICATION_FAILED",
      errorLabel: "Consumer project verification",
    },
  );

  return {
    repositoryRoot: normalizedRoot,
    command,
    result,
  };
}
