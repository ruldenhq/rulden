import { spawnSync } from "node:child_process";
import { parseDocument } from "yaml";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { completeTask } from "./complete-task.mjs";
import { validateRepository } from "./validate.mjs";
import {
  singleAttemptRetryOptions,
  isTransientGithubFailure,
  retryOperatorOperation,
  retryOperatorOperationSync,
  renderOperatorRetryError,
} from "./operator-retry.mjs";

const SHA_PATTERN = /^[0-9a-f]{40}$/;

const REQUIRED_COMPLETION_FILES = Object.freeze([
  "docs/TASKS.md",
]);

export class CompletionPrStateError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = "CompletionPrStateError";
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = {}) {
  throw new CompletionPrStateError(code, message, details);
}

export function validateTaskId(taskId) {
  if (!/^TASK-\d{4}$/.test(taskId ?? "")) {
    fail(
      "INVALID_TASK_ID",
      `Invalid task id '${taskId ?? ""}'. Expected TASK-XXXX.`,
    );
  }

  return taskId;
}

export function completionBranchForTask(taskId) {
  validateTaskId(taskId);
  return `chore/complete-${taskId}`;
}

export function validateCompletionBranchName(taskId, branchName) {
  const expected = completionBranchForTask(taskId);

  if (branchName !== expected) {
    fail(
      "INVALID_COMPLETION_BRANCH",
      `Expected completion branch '${expected}', found '${branchName}'.`,
      { expected, actual: branchName },
    );
  }

  return branchName;
}

function assertSha(value, label) {
  if (!SHA_PATTERN.test(value ?? "")) {
    fail(
      "INVALID_GIT_OID",
      `${label} must be an exact 40-character lowercase Git OID.`,
      { label, value },
    );
  }

  return value;
}

function normalizeRepositoryPath(value, label) {
  if (typeof value !== "string" || value.length === 0) {
    fail("INVALID_FILE_INVENTORY", `${label} contains an empty path.`);
  }

  if (
    value.startsWith("/") ||
    value.includes("\\") ||
    value.includes("//")
  ) {
    fail(
      "INVALID_FILE_INVENTORY",
      `${label} contains an unsafe repository path: ${value}`,
    );
  }

  const segments = value.split("/");

  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) {
    fail(
      "INVALID_FILE_INVENTORY",
      `${label} contains an unsafe repository path: ${value}`,
    );
  }

  return value;
}

function normalizePathList(values, label) {
  if (!Array.isArray(values)) {
    fail("INVALID_FILE_INVENTORY", `${label} must be an array.`);
  }

  return [
    ...new Set(
      values.map((value) => normalizeRepositoryPath(value, label)),
    ),
  ].sort();
}

export function validateCompletionInventory({
  taskId,
  changedFiles,
  allowedAdditionalFiles = [],
}) {
  validateTaskId(taskId);

  const normalizedChanged = normalizePathList(
    changedFiles,
    "Completion changed-file inventory",
  );

  const normalizedAdditional = normalizePathList(
    allowedAdditionalFiles,
    "Allowed additional completion files",
  );

  const unsafeAdditional = normalizedAdditional.filter(
    (filePath) => (
      !filePath.startsWith("docs/")
      || filePath === "docs/TASKS.md"
    ),
  );

  if (unsafeAdditional.length > 0) {
    fail(
      "UNSAFE_ADDITIONAL_COMPLETION_FILES",
      `Additional completion files must be task-allowed documentation: ${unsafeAdditional.join(", ")}`,
      { unsafeAdditional },
    );
  }

  const required = [
    `.forge/tasks/${taskId}.yaml`,
    ...REQUIRED_COMPLETION_FILES,
  ].sort();

  const missing = required.filter(
    (filePath) => !normalizedChanged.includes(filePath),
  );

  if (missing.length > 0) {
    fail(
      "MISSING_COMPLETION_FILES",
      `Completion commit is missing required files: ${missing.join(", ")}`,
      { missing },
    );
  }

  const allowed = new Set([...required, ...normalizedAdditional]);
  const unexpected = normalizedChanged.filter(
    (filePath) => !allowed.has(filePath),
  );

  if (unexpected.length > 0) {
    fail(
      "UNEXPECTED_COMPLETION_FILES",
      `Completion commit contains unexpected files: ${unexpected.join(", ")}`,
      { unexpected },
    );
  }

  return normalizedChanged;
}

function normalizePullRequest(pullRequest) {
  if (!pullRequest || typeof pullRequest !== "object") {
    fail("INVALID_PULL_REQUEST_STATE", "Pull request state must be an object.");
  }

  const state = String(pullRequest.state ?? "").toUpperCase();

  if (!["OPEN", "MERGED", "CLOSED"].includes(state)) {
    fail(
      "INVALID_PULL_REQUEST_STATE",
      `Unsupported pull request state '${pullRequest.state ?? ""}'.`,
    );
  }

  if (
    !Number.isInteger(pullRequest.number) ||
    pullRequest.number <= 0
  ) {
    fail(
      "INVALID_PULL_REQUEST_STATE",
      "Pull request number must be a positive integer.",
    );
  }

  return {
    ...pullRequest,
    state,
    isDraft: Boolean(pullRequest.isDraft),
  };
}

function selectMatchingPullRequest(pullRequests, branchName) {
  if (!Array.isArray(pullRequests)) {
    fail(
      "INVALID_PULL_REQUEST_STATE",
      "Pull request inventory must be an array.",
    );
  }

  const matching = pullRequests
    .map(normalizePullRequest)
    .filter((pullRequest) => pullRequest.headRefName === branchName);

  if (matching.length > 1) {
    fail(
      "AMBIGUOUS_COMPLETION_PULL_REQUESTS",
      `Multiple pull requests use completion branch '${branchName}'.`,
      {
        pullRequestNumbers: matching.map(
          (pullRequest) => pullRequest.number,
        ),
      },
    );
  }

  return matching[0] ?? null;
}

function validatePullRequestMetadata(pullRequest, branchName) {
  if (pullRequest.headRefName !== branchName) {
    fail(
      "PULL_REQUEST_HEAD_MISMATCH",
      `Pull request head must be '${branchName}'.`,
    );
  }

  if (pullRequest.baseRefName !== "main") {
    fail(
      "PULL_REQUEST_BASE_MISMATCH",
      `Completion pull request base must be 'main', found '${pullRequest.baseRefName}'.`,
      {
        expected: "main",
        actual: pullRequest.baseRefName,
      },
    );
  }
}

function validatePreparedLocalBranch({
  taskId,
  mainHead,
  mainTaskStatus,
  localBranch,
  allowedAdditionalFiles,
}) {
  assertSha(localBranch.head, "Local completion branch HEAD");

  if (!Array.isArray(localBranch.parentHeads)) {
    fail(
      "INVALID_COMPLETION_TOPOLOGY",
      "Completion branch parent inventory must be an array.",
    );
  }

  if (
    localBranch.parentHeads.length !== 1 ||
    localBranch.parentHeads[0] !== mainHead
  ) {
    fail(
      "INVALID_COMPLETION_TOPOLOGY",
      "Completion branch must contain one direct completion commit based on the exact main HEAD.",
      {
        expectedParent: mainHead,
        actualParents: localBranch.parentHeads,
      },
    );
  }

  if (mainTaskStatus !== "ready_for_pr") {
    fail(
      "INVALID_MAIN_TASK_STATUS",
      `Main must contain task status ready_for_pr, found '${mainTaskStatus}'.`,
    );
  }

  if (localBranch.taskStatus !== "completed") {
    fail(
      "INVALID_COMPLETION_TASK_STATUS",
      `Completion branch must contain task status completed, found '${localBranch.taskStatus}'.`,
    );
  }

  validateCompletionInventory({
    taskId,
    changedFiles: localBranch.changedFiles,
    allowedAdditionalFiles,
  });

  return localBranch;
}

export function classifyCompletionPrState({
  taskId,
  branchName,
  currentBranch,
  clean,
  dirtyPaths = [],
  mainHead,
  mainTaskStatus,
  localBranch = null,
  remoteHead = null,
  pullRequests = [],
  allowedAdditionalFiles = [],
}) {
  validateTaskId(taskId);
  validateCompletionBranchName(taskId, branchName);
  assertSha(mainHead, "Main HEAD");

  if (clean !== true) {
    const normalizedDirtyPaths = normalizePathList(
      dirtyPaths,
      "Dirty working-tree paths",
    );

    fail(
      "DIRTY_WORKTREE",
      `Working tree is dirty on branch '${currentBranch}'.`,
      {
        currentBranch,
        dirtyPaths: normalizedDirtyPaths,
      },
    );
  }

  const pullRequest = selectMatchingPullRequest(
    pullRequests,
    branchName,
  );

  if (pullRequest) {
    validatePullRequestMetadata(pullRequest, branchName);

    if (pullRequest.state === "MERGED") {
      if (mainTaskStatus !== "completed") {
        fail(
          "MERGED_PR_TASK_STATUS_MISMATCH",
          `Merged completion PR requires task status completed on main, found '${mainTaskStatus}'.`,
        );
      }

      return {
        kind: "MERGED",
        pullRequest,
        requiresPush: false,
        requiresPrCreation: false,
        nextCommand: `rulden task check -- --id ${taskId}`,
      };
    }

    if (pullRequest.state === "CLOSED") {
      fail(
        "CLOSED_UNMERGED_COMPLETION_PR",
        `Completion PR #${pullRequest.number} is closed without merge.`,
        { pullRequest },
      );
    }

    if (pullRequest.isDraft) {
      fail(
        "DRAFT_COMPLETION_PR",
        `Completion PR #${pullRequest.number} is still a draft.`,
        { pullRequest },
      );
    }
  }

  let validatedLocalBranch = null;

  if (localBranch) {
    validatedLocalBranch = validatePreparedLocalBranch({
      taskId,
      mainHead,
      mainTaskStatus,
      localBranch,
      allowedAdditionalFiles,
    });
  }

  if (pullRequest?.state === "OPEN") {
    if (!validatedLocalBranch) {
      fail(
        "OPEN_PR_REQUIRES_LOCAL_VALIDATION",
        `Open completion PR #${pullRequest.number} requires a locally validated completion branch.`,
      );
    }

    if (!remoteHead) {
      fail(
        "OPEN_PR_WITHOUT_REMOTE_BRANCH",
        `Open completion PR #${pullRequest.number} has no discoverable remote branch.`,
      );
    }

    assertSha(remoteHead, "Remote completion branch HEAD");

    if (
      pullRequest.headRefOid &&
      pullRequest.headRefOid !== remoteHead
    ) {
      fail(
        "PULL_REQUEST_HEAD_OID_MISMATCH",
        `Completion PR #${pullRequest.number} HEAD does not match the remote branch.`,
        {
          pullRequestHead: pullRequest.headRefOid,
          remoteHead,
        },
      );
    }

    if (
      validatedLocalBranch &&
      validatedLocalBranch.head !== remoteHead
    ) {
      fail(
        "LOCAL_REMOTE_HEAD_MISMATCH",
        "Local and remote completion branch HEADs differ.",
        {
          localHead: validatedLocalBranch.head,
          remoteHead,
        },
      );
    }

    return {
      kind: "OPEN_PR",
      pullRequest,
      localHead: validatedLocalBranch?.head ?? null,
      remoteHead,
      requiresPush: false,
      requiresPrCreation: false,
    };
  }

  if (!validatedLocalBranch) {
    if (remoteHead) {
      assertSha(remoteHead, "Remote completion branch HEAD");

      fail(
        "REMOTE_BRANCH_WITHOUT_LOCAL_VALIDATION",
        "Remote completion branch exists but no local branch is available for topology and inventory validation.",
        { remoteHead },
      );
    }

    if (mainTaskStatus !== "ready_for_pr") {
      fail(
        "INVALID_MAIN_TASK_STATUS",
        `Fresh completion requires task status ready_for_pr on main, found '${mainTaskStatus}'.`,
      );
    }

    return {
      kind: "FRESH",
      currentBranch,
      requiresPush: true,
      requiresPrCreation: true,
    };
  }

  if (!remoteHead) {
    return {
      kind: "PREPARED_LOCAL",
      localHead: validatedLocalBranch.head,
      requiresPush: true,
      requiresPrCreation: true,
    };
  }

  assertSha(remoteHead, "Remote completion branch HEAD");

  if (remoteHead !== validatedLocalBranch.head) {
    fail(
      "LOCAL_REMOTE_HEAD_MISMATCH",
      "Local and remote completion branch HEADs differ.",
      {
        localHead: validatedLocalBranch.head,
        remoteHead,
      },
    );
  }

  return {
    kind: "REMOTE_MATCH",
    localHead: validatedLocalBranch.head,
    remoteHead,
    requiresPush: false,
    requiresPrCreation: true,
  };
}


function commandFailureMessage(command, args, result) {
  const detail = (
    result.stderr
    || result.stdout
    || result.error?.message
    || `exit status ${result.status}`
  ).trim();

  return `${command} ${args.join(" ")} failed: ${detail}`;
}

export function defaultCommandRunner(
  command,
  args,
  options = {},
) {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    env: options.env,
    encoding: "utf8",
    shell: false,
    maxBuffer: 64 * 1024 * 1024,
  });

  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error,
  };
}

function runCheckedCommand({
  commandRunner,
  repositoryRoot,
  command,
  args,
}) {
  const result = commandRunner(command, args, {
    cwd: repositoryRoot,
  });

  if (result.status !== 0) {
    fail(
      "DISCOVERY_COMMAND_FAILED",
      commandFailureMessage(command, args, result),
      {
        command,
        args,
        status: result.status,
        stdout: result.stdout ?? "",
        stderr: result.stderr ?? "",
        error: result.error,
      },
    );
  }

  return result.stdout;
}

function parseYamlObject(source, label) {
  const document = parseDocument(
    source,
    {
      prettyErrors: false,
    },
  );

  if (document.errors.length > 0) {
    fail(
      "INVALID_DISCOVERED_YAML",
      `${label} is invalid YAML: ${document.errors[0].message}`,
    );
  }

  const value = document.toJS();

  if (
    !value
    || typeof value !== "object"
    || Array.isArray(value)
  ) {
    fail(
      "INVALID_DISCOVERED_YAML",
      `${label} must contain a YAML mapping.`,
    );
  }

  return value;
}

function parseGitStatusPaths(output) {
  return output
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3))
    .sort();
}

function parseOptionalRemoteHead(
  output,
  label,
) {
  const lines = output
    .trim()
    .split("\n")
    .filter(Boolean);

  if (lines.length === 0) {
    return null;
  }

  if (lines.length !== 1) {
    fail(
      "AMBIGUOUS_REMOTE_REF",
      `${label} returned multiple remote refs.`,
    );
  }

  const [head] = lines[0].split(/\s+/);
  return assertSha(head, label);
}

function readTaskAtRef({
  commandRunner,
  repositoryRoot,
  refName,
  taskId,
}) {
  const source = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "show",
      `${refName}:.forge/tasks/${taskId}.yaml`,
    ],
  });

  const task = parseYamlObject(
    source,
    `${taskId} at ${refName}`,
  );

  if (task.id !== taskId) {
    fail(
      "DISCOVERED_TASK_ID_MISMATCH",
      `Expected task ${taskId} at ${refName}, found '${task.id ?? ""}'.`,
    );
  }

  return task;
}

export function deriveAllowedCompletionEvidence({
  taskId,
  allowedFiles,
}) {
  validateTaskId(taskId);

  if (!Array.isArray(allowedFiles)) {
    fail(
      "INVALID_TASK_ALLOWED_FILES",
      "Task allowed_files must be an array.",
    );
  }

  return normalizePathList(
    allowedFiles,
    "Task allowed_files",
  ).filter(
    (filePath) => (
      filePath.startsWith("docs/")
      && filePath !== "docs/TASKS.md"
    ),
  );
}

function requireArtifactChainAtMain({
  commandRunner,
  repositoryRoot,
  taskId,
}) {
  const artifactFiles = [
    "plan-001.md",
    "build-report-001.md",
    "test-report-001.md",
    "review-report-001.md",
  ];

  for (const artifactFile of artifactFiles) {
    const artifactPath = (
      `.forge/artifacts/${taskId}/${artifactFile}`
    );

    const result = commandRunner(
      "git",
      [
        "cat-file",
        "-e",
        `refs/heads/main:${artifactPath}`,
      ],
      {
        cwd: repositoryRoot,
      },
    );

    if (result.status !== 0) {
      fail(
        "MISSING_COMPLETION_ARTIFACT_CHAIN",
        `Main is missing required artifact: ${artifactPath}`,
        { artifactPath },
      );
    }
  }
}

function discoverLocalCompletionBranch({
  commandRunner,
  repositoryRoot,
  taskId,
  branchName,
}) {
  const refName = `refs/heads/${branchName}`;

  const exists = commandRunner(
    "git",
    [
      "show-ref",
      "--verify",
      "--quiet",
      refName,
    ],
    {
      cwd: repositoryRoot,
    },
  );

  if (exists.status === 1) {
    return null;
  }

  if (exists.status !== 0) {
    fail(
      "DISCOVERY_COMMAND_FAILED",
      commandFailureMessage(
        "git",
        [
          "show-ref",
          "--verify",
          "--quiet",
          refName,
        ],
        exists,
      ),
    );
  }

  const head = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "rev-parse",
      refName,
    ],
  }).trim();

  assertSha(
    head,
    "Local completion branch HEAD",
  );

  const parentHeads = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "show",
      "-s",
      "--format=%P",
      head,
    ],
  })
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const task = readTaskAtRef({
    commandRunner,
    repositoryRoot,
    refName,
    taskId,
  });

  const changedFiles = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "diff-tree",
      "--no-commit-id",
      "--name-only",
      "-r",
      head,
    ],
  })
    .split("\n")
    .filter(Boolean)
    .sort();

  return {
    head,
    parentHeads,
    taskStatus: task.status,
    changedFiles,
  };
}

function discoverPullRequests({
  commandRunner,
  repositoryRoot,
  branchName,
  retryOptions = {},
}) {
  const source =
    retryOperatorOperationSync({
      ...retryOptions,
      operationName:
        "Completion pull-request discovery",
      shouldRetry:
        isTransientGithubFailure,
      mutationState:
        "none",
      recoveryRecommendation:
        "Confirm GitHub availability and rerun completion PR discovery.",
      operation: () =>
        runCheckedCommand({
          commandRunner,
          repositoryRoot,
          command: "gh",
          args: [
            "pr",
            "list",
            "--state",
            "all",
            "--head",
            branchName,
            "--json",
            [
              "number",
              "state",
              "isDraft",
              "headRefName",
              "headRefOid",
              "baseRefName",
              "url",
              "mergedAt",
            ].join(","),
          ],
        }),
    });

  let pullRequests;

  try {
    pullRequests = JSON.parse(source);
  } catch {
    fail(
      "INVALID_PULL_REQUEST_STATE",
      "GitHub returned invalid pull-request JSON.",
    );
  }

  if (!Array.isArray(pullRequests)) {
    fail(
      "INVALID_PULL_REQUEST_STATE",
      "GitHub pull-request response must be an array.",
    );
  }

  return pullRequests.map(
    (pullRequest) => ({
      ...pullRequest,
      state: pullRequest.mergedAt
        ? "MERGED"
        : pullRequest.state,
    }),
  );
}

export function discoverCompletionPrState({
  repositoryRoot,
  taskId,
  branchName = completionBranchForTask(taskId),
  commandRunner = defaultCommandRunner,
  retryOptions = {},
}) {
  validateTaskId(taskId);
  validateCompletionBranchName(
    taskId,
    branchName,
  );

  const currentBranch = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "branch",
      "--show-current",
    ],
  }).trim();

  const statusOutput = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "status",
      "--porcelain=v1",
      "--untracked-files=all",
    ],
  });

  const dirtyPaths = parseGitStatusPaths(
    statusOutput,
  );

  const mainHead = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "rev-parse",
      "refs/heads/main",
    ],
  }).trim();

  assertSha(mainHead, "Main HEAD");

  const remoteMainOutput = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "ls-remote",
      "origin",
      "refs/heads/main",
    ],
  });

  const remoteMainHead = parseOptionalRemoteHead(
    remoteMainOutput,
    "Remote main HEAD",
  );

  if (!remoteMainHead) {
    fail(
      "MISSING_REMOTE_MAIN",
      "Remote main branch does not exist.",
    );
  }

  if (remoteMainHead !== mainHead) {
    fail(
      "MAIN_REMOTE_HEAD_MISMATCH",
      "Local main and remote main HEADs differ.",
      {
        localMainHead: mainHead,
        remoteMainHead,
      },
    );
  }

  const mainTask = readTaskAtRef({
    commandRunner,
    repositoryRoot,
    refName: "refs/heads/main",
    taskId,
  });

  const projectSource = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "show",
      "refs/heads/main:.forge/project.yaml",
    ],
  });

  const project = parseYamlObject(
    projectSource,
    ".forge/project.yaml at main",
  );

  const verifyCommand = project.commands?.verify;

  if (
    typeof verifyCommand !== "string"
    || verifyCommand.trim() === ""
  ) {
    fail(
      "MISSING_PROJECT_VERIFY_COMMAND",
      ".forge/project.yaml must define commands.verify.",
    );
  }

  requireArtifactChainAtMain({
    commandRunner,
    repositoryRoot,
    taskId,
  });

  const allowedAdditionalFiles = (
    deriveAllowedCompletionEvidence({
      taskId,
      allowedFiles: mainTask.allowed_files,
    })
  );

  const localBranch = (
    discoverLocalCompletionBranch({
      commandRunner,
      repositoryRoot,
      taskId,
      branchName,
    })
  );

  const remoteBranchOutput = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "ls-remote",
      "--heads",
      "origin",
      `refs/heads/${branchName}`,
    ],
  });

  const remoteHead = parseOptionalRemoteHead(
    remoteBranchOutput,
    "Remote completion branch HEAD",
  );

  const pullRequests = discoverPullRequests({
    commandRunner,
    repositoryRoot,
    branchName,
    retryOptions,
});

  const classification = classifyCompletionPrState({
    taskId,
    branchName,
    currentBranch,
    clean: dirtyPaths.length === 0,
    dirtyPaths,
    mainHead,
    mainTaskStatus: mainTask.status,
    localBranch,
    remoteHead,
    pullRequests,
    allowedAdditionalFiles,
  });

  return {
    repositoryRoot,
    taskId,
    branchName,
    currentBranch,
    mainHead,
    remoteMainHead,
    mainTaskStatus: mainTask.status,
    allowedAdditionalFiles,
    localBranch,
    remoteHead,
    pullRequests,
    verifyCommand: verifyCommand.trim(),
    classification,
  };
}


function readCompletionCliValue(
  argv,
  index,
  flagName,
) {
  const value = argv[index + 1];

  if (
    !value
    || value.startsWith("--")
  ) {
    throw new Error(
      `Missing value for ${flagName}.`,
    );
  }

  return value;
}

export function parseCompletionPrArgs(
  argv = process.argv.slice(2),
) {
  const parsed = {
    help: false,
    repositoryRoot: null,
    taskId: null,
    branchName: null,
  };

  for (
    let index = 0;
    index < argv.length;
    index += 1
  ) {
    const argument = argv[index];

    if (argument === "--") {
      continue;
    }

    if (
      argument === "--help"
      || argument === "-h"
    ) {
      parsed.help = true;
      continue;
    }

    if (argument === "--repo-root") {
      parsed.repositoryRoot =
        readCompletionCliValue(
          argv,
          index,
          "--repo-root",
        );

      index += 1;
      continue;
    }

    if (argument.startsWith("--repo-root=")) {
      parsed.repositoryRoot = argument.slice(
        "--repo-root=".length,
      );
      continue;
    }

    if (argument === "--id") {
      parsed.taskId =
        readCompletionCliValue(
          argv,
          index,
          "--id",
        );

      index += 1;
      continue;
    }

    if (argument.startsWith("--id=")) {
      parsed.taskId = argument.slice(
        "--id=".length,
      );
      continue;
    }

    if (argument === "--branch") {
      parsed.branchName =
        readCompletionCliValue(
          argv,
          index,
          "--branch",
        );

      index += 1;
      continue;
    }

    if (argument.startsWith("--branch=")) {
      parsed.branchName = argument.slice(
        "--branch=".length,
      );
      continue;
    }

    throw new Error(
      `Unknown argument: ${argument}`,
    );
  }

  if (parsed.help) {
    return parsed;
  }

  validateTaskId(parsed.taskId);

  parsed.branchName ??=
    completionBranchForTask(
      parsed.taskId,
    );

  validateCompletionBranchName(
    parsed.taskId,
    parsed.branchName,
  );

  return parsed;
}

export function renderCompletionPrHelp() {
  return [
    "Rulden Completion PR",
    "",
    "Usage:",
    "  rulden pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX",
    "",
    "Options:",
    "  --id TASK-XXXX",
    "  --branch BRANCH",
    "  --repo-root PATH",
    "  --help",
  ].join("\n");
}

export function resolveCompletionRepositoryRoot({
  repositoryRoot = null,
  cwd = process.cwd(),
  commandRunner = defaultCommandRunner,
} = {}) {
  if (repositoryRoot) {
    return path.resolve(
      cwd,
      repositoryRoot,
    );
  }

  const discovered = runCheckedCommand({
    commandRunner,
    repositoryRoot: cwd,
    command: "git",
    args: [
      "rev-parse",
      "--show-toplevel",
    ],
  }).trim();

  if (!discovered) {
    fail(
      "MISSING_REPOSITORY_ROOT",
      "Git did not return a repository root.",
    );
  }

  return path.resolve(discovered);
}

export async function verifyCompletionRepository({
  repositoryRoot,
  verifyCommand,
  commandRunner = defaultCommandRunner,
  validateRepositoryFn = validateRepository,
}) {
  const validation =
    await validateRepositoryFn(
      repositoryRoot,
    );

  if (!validation?.ok) {
    const errors = Array.isArray(
      validation?.errors,
    )
      ? validation.errors
      : [];

    fail(
      "FORGE_CONTRACT_VALIDATION_FAILED",
      [
        "Rulden contract validation failed.",
        ...errors.map(
          (error) => `- ${error}`,
        ),
      ].join("\n"),
      {
        errors,
      },
    );
  }

  const result = commandRunner(
    "bash",
    [
      "-lc",
      verifyCommand,
    ],
    {
      cwd: repositoryRoot,
    },
  );

  if (result.status !== 0) {
    fail(
      "PROJECT_VERIFY_FAILED",
      commandFailureMessage(
        "bash",
        [
          "-lc",
          verifyCommand,
        ],
        result,
      ),
      {
        verifyCommand,
        status: result.status,
      },
    );
  }

  return {
    validationPassed: true,
    verifyCommand,
  };
}


function completionWorkingTreePaths({
  repositoryRoot,
  commandRunner,
}) {
  const output = runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "status",
      "--porcelain=v1",
      "--untracked-files=all",
    ],
  });

  return parseGitStatusPaths(output);
}

function requireCleanCompletionTree({
  repositoryRoot,
  commandRunner,
  context,
}) {
  const dirtyPaths = completionWorkingTreePaths({
    repositoryRoot,
    commandRunner,
  });

  if (dirtyPaths.length > 0) {
    fail(
      "COMMAND_MUTATED_WORKTREE",
      `${context} changed the working tree: ${dirtyPaths.join(", ")}`,
      {
        context,
        dirtyPaths,
      },
    );
  }
}

function switchCompletionBranch({
  repositoryRoot,
  currentBranch,
  branchName,
  commandRunner,
}) {
  if (currentBranch === branchName) {
    return;
  }

  runCheckedCommand({
    commandRunner,
    repositoryRoot,
    command: "git",
    args: [
      "switch",
      branchName,
    ],
  });
}

function completionExecutionResult(state) {
  const pullRequest =
    state.classification.pullRequest;

  return {
    ...state,
    prNumber:
      pullRequest?.number ?? null,
    prUrl:
      pullRequest?.url ?? null,
  };
}

function isTerminalCompletionState(state) {
  return (
    state.classification.kind === "OPEN_PR"
    || state.classification.kind === "MERGED"
  );
}

function renderCompletionPrBody({
  taskId,
  verifyCommand,
}) {
  return [
    "## Summary",
    "",
    `Completes ${taskId} after the implementation PR was merged.`,
    "",
    "This updates the Rulden task contract and task board from ready_for_pr to completed.",
    "",
    "## Verification",
    "",
    "- Packaged Rulden contract validation passed.",
    `- Project verification passed: \`${verifyCommand}\``,
  ].join("\n");
}

function normalizeCompletionCommandResult(
  result,
) {
  if (
    !result
    || typeof result !== "object"
  ) {
    return {
      status: 1,
      stdout: "",
      stderr: "",
      error: new Error(
        "Command runner returned an invalid result.",
      ),
    };
  }

  return {
    status: Number.isInteger(
      result.status,
    )
      ? result.status
      : 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error,
  };
}

function runRawCompletionCommand({
  commandRunner,
  repositoryRoot,
  command,
  args,
}) {
  try {
    return normalizeCompletionCommandResult(
      commandRunner(
        command,
        args,
        {
          cwd: repositoryRoot,
        },
      ),
    );
  } catch (error) {
    return {
      status: 1,
      stdout: "",
      stderr: "",
      error,
    };
  }
}

function completionCreateFailure({
  createArgs,
  createResult,
}) {
  return new CompletionPrStateError(
    "PULL_REQUEST_CREATE_FAILED",
    commandFailureMessage(
      "gh",
      createArgs,
      createResult,
    ),
    {
      operation:
        "Completion pull-request creation",
      command: "gh",
      args: createArgs,
      status: createResult.status,
      stdout: createResult.stdout,
      stderr: createResult.stderr,
      error: createResult.error,
      result: createResult,
    },
  );
}

function completionVisibilityFailure({
  branchName,
}) {
  return new CompletionPrStateError(
    "PULL_REQUEST_NOT_DISCOVERABLE_YET",
    "The completion pull request is not visible yet.",
    {
      operation:
        "Completion PR rediscovery",
      command: "gh",
      args: [
        "pr",
        "list",
        "--state",
        "all",
        "--head",
        branchName,
      ],
      status: null,
      stdout: "",
      stderr:
        "GitHub has not exposed the pull request yet.",
    },
  );
}


export async function executeCompletionPr({
  repositoryRoot,
  taskId,
  branchName = completionBranchForTask(taskId),
  commandRunner = defaultCommandRunner,
  discoverStateFn = discoverCompletionPrState,
  completeTaskFn = completeTask,
  verifyRepositoryFn = verifyCompletionRepository,
  retryOptions = {},
} = {}) {
  validateTaskId(taskId);
  validateCompletionBranchName(
    taskId,
    branchName,
  );

  let state = await discoverStateFn({
    repositoryRoot,
    taskId,
    branchName,
    commandRunner,
    retryOptions,
  });

  if (isTerminalCompletionState(state)) {
    return completionExecutionResult(state);
  }

  let localVerificationPassed = false;

  if (state.classification.kind === "FRESH") {
    if (state.currentBranch !== "main") {
      fail(
        "FRESH_COMPLETION_REQUIRES_MAIN",
        "A fresh completion flow must start on main.",
      );
    }

    await verifyRepositoryFn({
      repositoryRoot,
      verifyCommand: state.verifyCommand,
      commandRunner,
    });

    requireCleanCompletionTree({
      repositoryRoot,
      commandRunner,
      context: "Main verification",
    });

    runCheckedCommand({
      commandRunner,
      repositoryRoot,
      command: "git",
      args: [
        "switch",
        "-c",
        branchName,
        "refs/heads/main",
      ],
    });

    await completeTaskFn({
      repositoryRoot,
      taskId,
    });

    await verifyRepositoryFn({
      repositoryRoot,
      verifyCommand: state.verifyCommand,
      commandRunner,
    });

    const changedFiles =
      completionWorkingTreePaths({
        repositoryRoot,
        commandRunner,
      });

    validateCompletionInventory({
      taskId,
      changedFiles,
      allowedAdditionalFiles:
        state.allowedAdditionalFiles,
    });

    runCheckedCommand({
      commandRunner,
      repositoryRoot,
      command: "git",
      args: [
        "add",
        "--",
        ...changedFiles,
      ],
    });

    runCheckedCommand({
      commandRunner,
      repositoryRoot,
      command: "git",
      args: [
        "diff",
        "--cached",
        "--check",
      ],
    });

    runCheckedCommand({
      commandRunner,
      repositoryRoot,
      command: "git",
      args: [
        "commit",
        "-m",
        `chore: complete ${taskId}`,
      ],
    });

    localVerificationPassed = true;

    state = await discoverStateFn({
      repositoryRoot,
      taskId,
      branchName,
      commandRunner,
      retryOptions,
    });
  }

  if (isTerminalCompletionState(state)) {
    return completionExecutionResult(state);
  }

  if (
    state.classification.kind === "PREPARED_LOCAL"
    || state.classification.kind === "REMOTE_MATCH"
  ) {
    if (!localVerificationPassed) {
      switchCompletionBranch({
        repositoryRoot,
        currentBranch: state.currentBranch,
        branchName,
        commandRunner,
      });

      await verifyRepositoryFn({
        repositoryRoot,
        verifyCommand: state.verifyCommand,
        commandRunner,
      });

      requireCleanCompletionTree({
        repositoryRoot,
        commandRunner,
        context: "Completion branch verification",
      });

      localVerificationPassed = true;
    }
  }

  if (state.classification.kind === "PREPARED_LOCAL") {
    runCheckedCommand({
      commandRunner,
      repositoryRoot,
      command: "git",
      args: [
        "push",
        "--set-upstream",
        "origin",
        branchName,
      ],
    });

    state = await discoverStateFn({
      repositoryRoot,
      taskId,
      branchName,
      commandRunner,
      retryOptions,
    });
  }

  if (isTerminalCompletionState(state)) {
    return completionExecutionResult(state);
  }

  if (state.classification.kind !== "REMOTE_MATCH") {
    fail(
      "UNEXPECTED_COMPLETION_EXECUTION_STATE",
      `Cannot create a completion PR from state '${state.classification.kind}'.`,
    );
  }

  const createArgs = [
    "pr",
    "create",
    "--base",
    "main",
    "--head",
    branchName,
    "--title",
    `Complete ${taskId}`,
    "--body",
    renderCompletionPrBody({
      taskId,
      verifyCommand: state.verifyCommand,
    }),
  ];

  const createResult =
    runRawCompletionCommand({
      commandRunner,
      repositoryRoot,
      command: "gh",
      args: createArgs,
    });

  const createError = (
    createResult.error
    || createResult.status !== 0
  )
    ? completionCreateFailure({
      createArgs,
      createResult,
    })
    : null;

  const rediscover = async () =>
    discoverStateFn({
      repositoryRoot,
      taskId,
      branchName,
      commandRunner,
      retryOptions:
        singleAttemptRetryOptions(
          retryOptions,
        ),
    });

  let recoveredState;

  if (
    createError
    && !isTransientGithubFailure(
      createError,
    )
  ) {
    recoveredState =
      await rediscover();
  } else {
    recoveredState =
      await retryOperatorOperation({
        ...retryOptions,
        operationName:
          "Completion PR rediscovery",

        shouldRetry(error) {
          return (
            error?.code
              === "PULL_REQUEST_NOT_DISCOVERABLE_YET"
            || isTransientGithubFailure(
              error,
            )
          );
        },

        mutationState:
          "pull-request creation may have occurred",

        recoveryRecommendation:
          "Inspect GitHub for an existing pull request from the exact completion branch before rerunning creation.",

        async operation() {
          const candidate =
            await rediscover();

          if (
            isTerminalCompletionState(
              candidate,
            )
          ) {
            return candidate;
          }

          throw completionVisibilityFailure({
            branchName,
          });
        },
      });
  }

  if (
    isTerminalCompletionState(
      recoveredState,
    )
  ) {
    return completionExecutionResult(
      recoveredState,
    );
  }

  if (createError) {
    throw createError;
  }

  fail(
    "PULL_REQUEST_NOT_DISCOVERABLE",
    "GitHub reported PR creation success, but the completion PR could not be rediscovered.",
  );
}


export function renderCompletionPrError(
  error,
) {
  return renderOperatorRetryError(
    error,
  );
}


export function renderCompletionPrResult(result) {
  const lines = [
    "Rulden Completion PR",
    "",
    `Task: ${result.taskId}`,
    `Branch: ${result.branchName}`,
    `State: ${result.classification.kind}`,
  ];

  if (result.prNumber) {
    lines.push(`PR: #${result.prNumber}`);
  }

  if (result.prUrl) {
    lines.push(`URL: ${result.prUrl}`);
  }

  lines.push(
    "",
    result.classification.kind === "MERGED"
      ? "Result: completion PR was already merged."
      : "Result: completion PR is open.",
  );

  if (result.prUrl) {
    lines.push(
      "",
      `PR_URL=${result.prUrl}`,
    );
  }

  return lines.join("\n");
}

export async function runCompletionPrCli(
  argv = process.argv.slice(2),
  {
    cwd = process.cwd(),
    commandRunner = defaultCommandRunner,
  } = {},
) {
  const args = parseCompletionPrArgs(argv);

  if (args.help) {
    console.log(renderCompletionPrHelp());
    return 0;
  }

  const repositoryRoot =
    resolveCompletionRepositoryRoot({
      repositoryRoot: args.repositoryRoot,
      cwd,
      commandRunner,
    });

  const result = await executeCompletionPr({
    repositoryRoot,
    taskId: args.taskId,
    branchName: args.branchName,
    commandRunner,
  });

  console.log(
    renderCompletionPrResult(result),
  );

  return 0;
}

function isCompletionPrDirectExecution() {
  if (!process.argv[1]) {
    return false;
  }

  return (
    path.resolve(process.argv[1])
    === fileURLToPath(import.meta.url)
  );
}

if (isCompletionPrDirectExecution()) {
  runCompletionPrCli().then(
    (exitCode) => {
      process.exitCode = exitCode;
    },
    (error) => {
      console.error(
        renderCompletionPrError(
          error,
        ),
      );

      process.exitCode = 1;
    },
  );
}
