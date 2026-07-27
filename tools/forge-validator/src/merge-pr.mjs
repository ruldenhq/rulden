import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parseDocument } from "yaml";

import {
  OperatorCommandError,
  assertPullRequestIdentity,
  defaultCommandRunner,
  inspectWorkingTree,
  normalizePullRequest,
  parseStrictFlags,
  readCurrentBranch,
  readLocalRef,
  readRemoteRef,
  resolveOperatorRepositoryRoot,
  runCheckedCommand,
  stripOptionalSeparator,
  validateBranchName,
  validateGitOid,
  validatePositiveInteger,
  validateTaskId,
  verifyOperatorRepository,
} from "./operator-command.mjs";

import {
  singleAttemptRetryOptions,
  isTransientGithubFailure,
  retryOperatorOperation,
  retryOperatorOperationSync,
  renderOperatorRetryError,
} from "./operator-retry.mjs";

import {
  getPrOperatorContract,
  renderPrOperatorCommand,
} from "./pr-command-contract.mjs";

const MERGE_IMPLEMENTATION_PR_CONTRACT =
  getPrOperatorContract(
    "merge-implementation",
  );

const MERGE_COMPLETION_PR_CONTRACT =
  getPrOperatorContract(
    "merge-completion",
  );

if (
  !MERGE_IMPLEMENTATION_PR_CONTRACT
  || !MERGE_COMPLETION_PR_CONTRACT
) {
  throw new Error(
    "Missing merge PR command contract.",
  );
}

if (
  JSON.stringify(
    MERGE_IMPLEMENTATION_PR_CONTRACT.valueFlags,
  )
  !== JSON.stringify(
    MERGE_COMPLETION_PR_CONTRACT.valueFlags,
  )
) {
  throw new Error(
    "Merge PR command contracts have conflicting value flags.",
  );
}

const MERGE_KINDS = Object.freeze([
  "implementation",
  "completion",
]);

const MERGE_PR_FIELDS = [
  "number",
  "title",
  "url",
  "state",
  "isDraft",
  "headRefName",
  "headRefOid",
  "baseRefName",
  "mergeable",
  "mergeStateStatus",
  "mergeCommit",
  "mergedAt",
  "files",
  "commits",
].join(",");

export class MergePrError extends Error {
  constructor(code, message, details = {}) {
    super(message);

    this.name = "MergePrError";
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = {}) {
  throw new MergePrError(
    code,
    message,
    details,
  );
}

function normalizeCommandResult(result) {
  if (!result || typeof result !== "object") {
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
    status: Number.isInteger(result.status)
      ? result.status
      : 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error,
  };
}

function runRawCommand({
  commandRunner,
  command,
  args,
  repositoryRoot,
}) {
  try {
    return normalizeCommandResult(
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

function expectedTaskStatus(kind) {
  return kind === "implementation"
    ? "ready_for_pr"
    : "completed";
}

function validateMergeKind(kind) {
  if (!MERGE_KINDS.includes(kind)) {
    fail(
      "INVALID_MERGE_KIND",
      `Invalid merge kind '${kind ?? ""}'. Expected implementation or completion.`,
      {
        kind,
      },
    );
  }

  return kind;
}

export function renderMergePrHelp() {
  return [
    "Rulden PR Merge",
    "",
    "Public usage:",
    `  ${renderPrOperatorCommand(
      "merge-implementation",
      {
        pr: "PR_NUMBER",
        id: "TASK-XXXX",
        branch: "BRANCH",
      },
    )}`,
    `  ${renderPrOperatorCommand(
      "merge-completion",
      {
        pr: "PR_NUMBER",
        id: "TASK-XXXX",
        branch: "BRANCH",
      },
    )}`,
    "",
    "Public options:",
    "  --repo-root PATH",
    "  --pr PR_NUMBER",
    "  --id TASK-XXXX",
    "  --branch BRANCH",
    "  --help",
    "",
    "Argument forms:",
    "  The -- separator is optional.",
    "  Value options accept --flag value and --flag=value.",
    "",
    "Packaged runtime only:",
    "  node merge-pr.mjs --kind implementation --pr PR_NUMBER --id TASK-XXXX --branch BRANCH",
    "  node merge-pr.mjs --kind completion --pr PR_NUMBER --id TASK-XXXX --branch BRANCH",
    "  --kind implementation|completion",
    "",
    "Safety:",
    "  Requires a clean working tree and exact local, remote, and PR HEAD.",
    "  Requires an open, non-draft, mergeable PR targeting main.",
    "  Runs CI and repository verification before merge.",
    "  Re-reads the PR before mutation and fails if its HEAD moved.",
    "  Uses the repository merge method without deleting branches.",
    "  Never force-pushes, rebases, resets, or rewrites history.",
  ].join("\n");
}

export function parseMergePrArgs(argv) {
  const args = stripOptionalSeparator(argv);

  if (
    args.length === 1
    && [
      "--help",
      "-h",
    ].includes(args[0])
  ) {
    return {
      kind: "help",
    };
  }

  const parsed = parseStrictFlags(
    args,
    {
      valueFlags: [
          "--kind",
          ...MERGE_IMPLEMENTATION_PR_CONTRACT.valueFlags,
        ],
    },
  );

  if (!parsed.kind) {
    fail(
      "MISSING_MERGE_KIND",
      "Missing required --kind argument.",
    );
  }

  if (!parsed.pr) {
    fail(
      "MISSING_PULL_REQUEST_NUMBER",
      "Missing required --pr argument.",
    );
  }

  if (!parsed.id) {
    fail(
      "MISSING_TASK_ID",
      "Missing required --id argument.",
    );
  }

  if (!parsed.branch) {
    fail(
      "MISSING_HEAD_BRANCH",
      "Missing required --branch argument.",
    );
  }

  return {
    kind: "run",
    repoRoot: parsed["repo-root"] ?? null,
    mergeKind: validateMergeKind(parsed.kind),
    pullRequestNumber: validatePositiveInteger(
      parsed.pr,
      "Pull request number",
    ),
    taskId: validateTaskId(parsed.id),
    branchName: validateBranchName(
      parsed.branch,
      "Expected pull request head branch",
    ),
  };
}

export function readMergeTask(
  repositoryRoot,
  taskId,
) {
  validateTaskId(taskId);

  const taskPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    `${taskId}.yaml`,
  );

  let source;

  try {
    source = fs.readFileSync(
      taskPath,
      "utf8",
    );
  } catch (error) {
    fail(
      "TASK_CONTRACT_UNAVAILABLE",
      `Could not read .forge/tasks/${taskId}.yaml: ${error.message}`,
      {
        taskPath,
        cause: error,
      },
    );
  }

  const document = parseDocument(source);

  if (document.errors.length > 0) {
    fail(
      "TASK_CONTRACT_INVALID",
      `Could not parse .forge/tasks/${taskId}.yaml: ${document.errors[0].message}`,
      {
        taskPath,
      },
    );
  }

  const contract = document.toJS();

  if (
    !contract
    || typeof contract !== "object"
    || Array.isArray(contract)
  ) {
    fail(
      "TASK_CONTRACT_INVALID",
      `Task contract ${taskId} must be a YAML mapping.`,
    );
  }

  if (contract.id !== taskId) {
    fail(
      "TASK_CONTRACT_ID_MISMATCH",
      `Expected task contract ${taskId}, found '${contract.id ?? ""}'.`,
      {
        expected: taskId,
        actual: contract.id,
      },
    );
  }

  if (
    typeof contract.status !== "string"
    || contract.status.length === 0
  ) {
    fail(
      "TASK_STATUS_MISSING",
      `Task ${taskId} does not define a status.`,
    );
  }

  const allowedFiles = Array.isArray(
    contract.allowed_files,
  )
    ? contract.allowed_files.filter(
      (file) => typeof file === "string",
    )
    : [];

  return {
    taskId,
    status: contract.status,
    allowedFiles,
    taskPath,
  };
}

function sectionLines(
  content,
  sectionName,
) {
  const lines = content.split(/\r?\n/);
  const collected = [];

  let inside = false;
  let found = false;

  for (const line of lines) {
    if (
      line.trim()
      === `## ${sectionName}`
    ) {
      inside = true;
      found = true;
      continue;
    }

    if (
      inside
      && /^##\s+/.test(line)
    ) {
      break;
    }

    if (inside) {
      collected.push(line);
    }
  }

  return {
    found,
    lines: collected,
    text: collected.join("\n"),
  };
}

export function readTaskBoardState(
  repositoryRoot,
) {
  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  let source;

  try {
    source = fs.readFileSync(
      boardPath,
      "utf8",
    );
  } catch (error) {
    fail(
      "TASK_BOARD_UNAVAILABLE",
      `Could not read docs/TASKS.md: ${error.message}`,
      {
        boardPath,
        cause: error,
      },
    );
  }

  const now = sectionLines(
    source,
    "Now",
  );

  const next = sectionLines(
    source,
    "Next",
  );

  return {
    boardPath,
    source,
    now,
    next,
  };
}

export function validateCompletedTaskBoard(
  boardState,
) {
  if (!boardState?.now?.found) {
    fail(
      "TASK_BOARD_NOW_MISSING",
      "docs/TASKS.md does not contain a ## Now section.",
    );
  }

  if (!boardState?.next?.found) {
    fail(
      "TASK_BOARD_NEXT_MISSING",
      "docs/TASKS.md does not contain a ## Next section.",
    );
  }

  if (
    !boardState.now.text.includes(
      "No active task",
    )
  ) {
    fail(
      "ACTIVE_TASK_REMAINS",
      "Completion merge requires docs/TASKS.md to show no active task.",
    );
  }

  if (
    !boardState.next.text.includes(
      "Define the next task",
    )
  ) {
    fail(
      "NEXT_TASK_STATE_INVALID",
      "Completion merge requires docs/TASKS.md Next to say Define the next task.",
    );
  }

  return boardState;
}

function normalizePullRequestFiles(files) {
  if (!Array.isArray(files)) {
    return [];
  }

  return files.map((file) => {
    const filePath = typeof file === "string"
      ? file
      : file?.path;

    if (
      typeof filePath !== "string"
      || filePath.length === 0
    ) {
      fail(
        "INVALID_PULL_REQUEST_FILES",
        "Pull request contains an invalid changed-file entry.",
      );
    }

    return filePath;
  });
}

function normalizePullRequestCommits(
  commits,
) {
  if (!Array.isArray(commits)) {
    return [];
  }

  return commits.map((commit) => {
    const oid = typeof commit === "string"
      ? commit
      : commit?.oid;

    return validateGitOid(
      oid,
      "Pull request commit OID",
    );
  });
}

export function normalizeMergePullRequest(
  pullRequest,
) {
  if (
    !pullRequest
    || typeof pullRequest !== "object"
    || Array.isArray(pullRequest)
  ) {
    fail(
      "INVALID_PULL_REQUEST",
      "Pull request response must be an object.",
    );
  }

  const mergeCommitOid =
    pullRequest.mergeCommit?.oid
    ?? pullRequest.mergeCommitOid
    ?? null;

  const normalized = normalizePullRequest({
    ...pullRequest,
    state: pullRequest.mergedAt
      ? "MERGED"
      : pullRequest.state,
    mergeCommitOid,
  });

  return {
    ...normalized,
    title: typeof pullRequest.title === "string"
      ? pullRequest.title
      : "",
    files: normalizePullRequestFiles(
      pullRequest.files,
    ),
    commits: normalizePullRequestCommits(
      pullRequest.commits,
    ),
  };
}

function parsePullRequestJson(
  source,
  label,
) {
  let parsed;

  try {
    parsed = JSON.parse(source);
  } catch {
    fail(
      "INVALID_GITHUB_RESPONSE",
      `${label} returned invalid JSON.`,
    );
  }

  return parsed;
}

export function readMergePullRequest({
  repositoryRoot,
  pullRequestNumber,
  commandRunner = defaultCommandRunner,
  retryOptions = {},
}) {
  const normalizedNumber =
    validatePositiveInteger(
      pullRequestNumber,
      "Pull request number",
    );

  const result =
    retryOperatorOperationSync({
      ...retryOptions,
      operationName:
        "Merge pull-request discovery",
      shouldRetry:
        isTransientGithubFailure,
      mutationState:
        "none",
      recoveryRecommendation:
        "Confirm GitHub availability and rerun pull-request discovery.",
      operation: () =>
        runCheckedCommand(
          "gh",
          [
            "pr",
            "view",
            String(normalizedNumber),
            "--json",
            MERGE_PR_FIELDS,
          ],
          {
            cwd: repositoryRoot,
            commandRunner,
            errorCode:
              "PULL_REQUEST_DISCOVERY_FAILED",
            errorLabel:
              "Pull-request discovery",
          },
        ),
    });

  return normalizeMergePullRequest(
    parsePullRequestJson(
      result.stdout,
      "Pull-request discovery",
    ),
  );
}

function allowedCompletionAdditionalFiles(
  task,
) {
  return task.allowedFiles.filter(
    (filePath) => (
      filePath.startsWith("docs/")
      && filePath !== "docs/TASKS.md"
    ),
  );
}

export function validateCompletionMergeInventory({
  task,
  pullRequest,
}) {
  const required = [
    `.forge/tasks/${task.taskId}.yaml`,
    "docs/TASKS.md",
  ];

  const allowed = new Set([
    ...required,
    ...allowedCompletionAdditionalFiles(
      task,
    ),
  ]);

  const files = [
    ...new Set(pullRequest.files),
  ].sort();

  const missing = required.filter(
    (filePath) => !files.includes(filePath),
  );

  if (missing.length > 0) {
    fail(
      "MISSING_COMPLETION_FILES",
      `Completion pull request is missing required files: ${missing.join(", ")}`,
      {
        missing,
      },
    );
  }

  const unexpected = files.filter(
    (filePath) => !allowed.has(filePath),
  );

  if (unexpected.length > 0) {
    fail(
      "UNEXPECTED_COMPLETION_FILES",
      `Completion pull request contains unexpected files: ${unexpected.join(", ")}`,
      {
        unexpected,
      },
    );
  }

  if (pullRequest.commits.length !== 1) {
    fail(
      "INVALID_COMPLETION_TOPOLOGY",
      `Completion pull request must contain exactly one commit, found ${pullRequest.commits.length}.`,
      {
        commits: pullRequest.commits,
      },
    );
  }

  return {
    files,
    commit: pullRequest.commits[0],
  };
}

function requireMergeablePullRequest({
  pullRequest,
  pullRequestNumber,
  branchName,
  headOid,
  allowedStates = [
    "OPEN",
  ],
}) {
  const normalized =
    assertPullRequestIdentity(
      pullRequest,
      {
        number: pullRequestNumber,
        headRefName: branchName,
        headRefOid: headOid,
        baseRefName: "main",
        allowedStates,
        allowDraft: false,
      },
    );

  if (
    allowedStates.includes("OPEN")
    && normalized.state === "OPEN"
  ) {
    if (
      normalized.mergeable
      !== "MERGEABLE"
    ) {
      fail(
        "PULL_REQUEST_NOT_MERGEABLE",
        `Pull request #${normalized.number} is not MERGEABLE.`,
        {
          mergeable:
            normalized.mergeable,
        },
      );
    }

    if (
      normalized.mergeStateStatus
      !== "CLEAN"
    ) {
      fail(
        "PULL_REQUEST_MERGE_STATE_NOT_CLEAN",
        `Pull request #${normalized.number} merge state is not CLEAN.`,
        {
          mergeStateStatus:
            normalized.mergeStateStatus,
        },
      );
    }
  }

  return {
    ...pullRequest,
    ...normalized,
  };
}

export function validateMergePrSnapshot({
  mergeKind,
  pullRequestNumber,
  task,
  worktree,
  currentBranch,
  branchName,
  localHead,
  remoteHead,
  pullRequest,
  boardState = null,
}) {
  const normalizedKind =
    validateMergeKind(mergeKind);

  const normalizedNumber =
    validatePositiveInteger(
      pullRequestNumber,
      "Pull request number",
    );

  validateTaskId(task.taskId);

  const expectedStatus =
    expectedTaskStatus(
      normalizedKind,
    );

  if (task.status !== expectedStatus) {
    fail(
      "INVALID_MERGE_TASK_STATUS",
      `Expected ${task.taskId} status ${expectedStatus}, found '${task.status}'.`,
      {
        mergeKind: normalizedKind,
        expected: expectedStatus,
        actual: task.status,
      },
    );
  }

  if (!worktree.clean) {
    fail(
      "DIRTY_WORKTREE",
      "Working tree must be clean before merging a pull request.",
      {
        entries: worktree.entries,
      },
    );
  }

  const normalizedBranch =
    validateBranchName(
      branchName,
      "Expected pull request head branch",
    );

  const normalizedCurrentBranch =
    validateBranchName(
      currentBranch,
      "Current branch",
    );

  if (
    normalizedBranch === "main"
    || normalizedCurrentBranch === "main"
  ) {
    fail(
      "MERGE_HEAD_MUST_NOT_BE_MAIN",
      "Pull-request merge must run from the non-main PR head branch.",
      {
        branchName: normalizedBranch,
        currentBranch:
          normalizedCurrentBranch,
      },
    );
  }

  if (
    normalizedCurrentBranch
    !== normalizedBranch
  ) {
    fail(
      "LOCAL_BRANCH_MISMATCH",
      `Current branch '${normalizedCurrentBranch}' does not match expected PR head '${normalizedBranch}'.`,
    );
  }

  if (
    normalizedKind === "completion"
    && normalizedBranch
      !== `chore/complete-${task.taskId}`
  ) {
    fail(
      "INVALID_COMPLETION_BRANCH",
      `Expected completion branch 'chore/complete-${task.taskId}', found '${normalizedBranch}'.`,
    );
  }

  const normalizedLocalHead =
    validateGitOid(
      localHead,
      "Local branch HEAD",
    );

  const normalizedRemoteHead =
    validateGitOid(
      remoteHead,
      "Remote branch HEAD",
    );

  if (
    normalizedLocalHead
    !== normalizedRemoteHead
  ) {
    fail(
      "LOCAL_REMOTE_HEAD_MISMATCH",
      "Local and remote PR branch HEADs differ.",
      {
        localHead:
          normalizedLocalHead,
        remoteHead:
          normalizedRemoteHead,
      },
    );
  }

  const normalizedPullRequest =
    requireMergeablePullRequest({
      pullRequest,
      pullRequestNumber:
        normalizedNumber,
      branchName:
        normalizedBranch,
      headOid:
        normalizedLocalHead,
    });

  let completionEvidence = null;

  if (normalizedKind === "completion") {
    validateCompletedTaskBoard(
      boardState,
    );

    completionEvidence =
      validateCompletionMergeInventory({
        task,
        pullRequest:
          normalizedPullRequest,
      });
  }

  return {
    mergeKind: normalizedKind,
    pullRequestNumber:
      normalizedNumber,
    task,
    branchName:
      normalizedBranch,
    headOid:
      normalizedLocalHead,
    pullRequest:
      normalizedPullRequest,
    completionEvidence,
  };
}

export function discoverMergePrState({
  repositoryRoot,
  mergeKind,
  pullRequestNumber,
  taskId,
  branchName,
  commandRunner = defaultCommandRunner,
  retryOptions = {},
}) {
  const normalizedKind =
    validateMergeKind(mergeKind);

  const normalizedBranch =
    validateBranchName(
      branchName,
      "Expected pull request head branch",
    );

  const task = readMergeTask(
    repositoryRoot,
    taskId,
  );

  const worktree = inspectWorkingTree({
    repositoryRoot,
    commandRunner,
  });

  const currentBranch = readCurrentBranch({
    repositoryRoot,
    commandRunner,
  });

  const localHead = readLocalRef({
    repositoryRoot,
    ref: "HEAD",
    commandRunner,
  });

  if (localHead === null) {
    fail(
      "LOCAL_HEAD_UNAVAILABLE",
      "Could not resolve local HEAD.",
    );
  }

  const remoteHead = readRemoteRef({
    repositoryRoot,
    remote: "origin",
    ref:
      `refs/heads/${normalizedBranch}`,
    commandRunner,
  });

  if (remoteHead === null) {
    fail(
      "REMOTE_HEAD_UNAVAILABLE",
      `Remote branch '${normalizedBranch}' does not exist.`,
    );
  }

  const pullRequest =
    readMergePullRequest({
      repositoryRoot,
      pullRequestNumber,
      commandRunner,
      retryOptions,
    });

  const boardState =
    normalizedKind === "completion"
      ? readTaskBoardState(
        repositoryRoot,
      )
      : null;

  return validateMergePrSnapshot({
    mergeKind: normalizedKind,
    pullRequestNumber,
    task,
    worktree,
    currentBranch,
    branchName:
      normalizedBranch,
    localHead,
    remoteHead,
    pullRequest,
    boardState,
  });
}

export function validatePostMergeState({
  mergeKind,
  task,
  localMainHead,
  remoteMainHead,
  pullRequestHead,
  mergeCommitOid,
  boardState = null,
}) {
  const normalizedKind =
    validateMergeKind(mergeKind);

  const normalizedLocalMain =
    validateGitOid(
      localMainHead,
      "Local main HEAD",
    );

  const normalizedRemoteMain =
    validateGitOid(
      remoteMainHead,
      "Remote main HEAD",
    );

  validateGitOid(
    pullRequestHead,
    "Merged pull-request HEAD",
  );

  validateGitOid(
    mergeCommitOid,
    "Pull-request merge commit",
  );

  if (
    normalizedLocalMain
    !== normalizedRemoteMain
  ) {
    fail(
      "MAIN_HEAD_MISMATCH",
      "Local main does not match origin/main after fast-forward.",
      {
        localMainHead:
          normalizedLocalMain,
        remoteMainHead:
          normalizedRemoteMain,
      },
    );
  }

  const expectedStatus =
    expectedTaskStatus(
      normalizedKind,
    );

  if (task.status !== expectedStatus) {
    fail(
      "POST_MERGE_TASK_STATUS_MISMATCH",
      `Expected ${task.taskId} status ${expectedStatus} on merged main, found '${task.status}'.`,
      {
        mergeKind:
          normalizedKind,
        expected: expectedStatus,
        actual: task.status,
      },
    );
  }

  if (normalizedKind === "completion") {
    validateCompletedTaskBoard(
      boardState,
    );
  }

  return {
    mergeKind: normalizedKind,
    task,
    localMainHead:
      normalizedLocalMain,
    remoteMainHead:
      normalizedRemoteMain,
    pullRequestHead,
    mergeCommitOid,
  };
}

export function synchronizeMergedMain({
  repositoryRoot,
  mergeKind,
  taskId,
  pullRequestHead,
  mergeCommitOid,
  commandRunner = defaultCommandRunner,
}) {
  runCheckedCommand(
    "git",
    [
      "fetch",
      "origin",
      "main",
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode: "MAIN_FETCH_FAILED",
      errorLabel: "origin/main fetch",
    },
  );

  runCheckedCommand(
    "git",
    [
      "switch",
      "main",
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode: "MAIN_SWITCH_FAILED",
      errorLabel: "main branch switch",
    },
  );

  runCheckedCommand(
    "git",
    [
      "merge",
      "--ff-only",
      "origin/main",
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode:
        "MAIN_FAST_FORWARD_FAILED",
      errorLabel:
        "main fast-forward",
    },
  );

  const localMainHead = readLocalRef({
    repositoryRoot,
    ref: "refs/heads/main",
    commandRunner,
  });

  const remoteMainHead = readRemoteRef({
    repositoryRoot,
    remote: "origin",
    ref: "refs/heads/main",
    commandRunner,
  });

  if (
    localMainHead === null
    || remoteMainHead === null
  ) {
    fail(
      "MAIN_HEAD_UNAVAILABLE",
      "Could not resolve local and remote main after merge.",
    );
  }

  runCheckedCommand(
    "git",
    [
      "merge-base",
      "--is-ancestor",
      pullRequestHead,
      localMainHead,
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode:
        "MERGED_HEAD_NOT_CONTAINED",
      errorLabel:
        "Merged pull-request HEAD containment",
    },
  );

  runCheckedCommand(
    "git",
    [
      "merge-base",
      "--is-ancestor",
      mergeCommitOid,
      localMainHead,
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode:
        "MERGE_COMMIT_NOT_CONTAINED",
      errorLabel:
        "Pull-request merge commit containment",
    },
  );

  const task = readMergeTask(
    repositoryRoot,
    taskId,
  );

  const boardState =
    mergeKind === "completion"
      ? readTaskBoardState(
        repositoryRoot,
      )
      : null;

  return validatePostMergeState({
    mergeKind,
    task,
    localMainHead,
    remoteMainHead,
    pullRequestHead,
    mergeCommitOid,
    boardState,
  });
}

function validateRefreshedOpenPullRequest({
  state,
  pullRequest,
}) {
  const normalized =
    requireMergeablePullRequest({
      pullRequest,
      pullRequestNumber:
        state.pullRequestNumber,
      branchName:
        state.branchName,
      headOid:
        state.headOid,
      allowedStates: [
        "OPEN",
      ],
    });

  if (
    state.mergeKind === "completion"
  ) {
    validateCompletionMergeInventory({
      task: state.task,
      pullRequest: normalized,
    });
  }

  return normalized;
}

function validateMergedPullRequest({
  state,
  pullRequest,
}) {
  const normalized =
    assertPullRequestIdentity(
      pullRequest,
      {
        number:
          state.pullRequestNumber,
        headRefName:
          state.branchName,
        headRefOid:
          state.headOid,
        baseRefName: "main",
        allowedStates: [
          "MERGED",
        ],
        allowDraft: false,
      },
    );

  const merged = {
    ...pullRequest,
    ...normalized,
  };

  const mergeCommitOid =
    validateGitOid(
      merged.mergeCommitOid,
      "Pull-request merge commit",
    );

  return {
    ...merged,
    mergeCommitOid,
  };
}

function createMergeCommandFailure({
  pullRequestNumber,
  mergeResult,
}) {
  const args = [
    "pr",
    "merge",
    String(pullRequestNumber),
    "--merge",
  ];

  return new MergePrError(
    "PULL_REQUEST_MERGE_FAILED",
    `Pull-request merge failed with exit code ${mergeResult.status}.`,
    {
      operation:
        "Pull-request merge",
      command: "gh",
      args,
      status:
        mergeResult.status,
      stdout:
        mergeResult.stdout,
      stderr:
        mergeResult.stderr,
      error:
        mergeResult.error,
      mergeResult,
    },
  );
}

function createMergeVisibilityFailure({
  pullRequestNumber,
}) {
  return new MergePrError(
    "PULL_REQUEST_MERGE_NOT_VISIBLE_YET",
    "The merged pull-request state is not visible yet.",
    {
      operation:
        "Post-merge pull-request rediscovery",
      command: "gh",
      args: [
        "pr",
        "view",
        String(pullRequestNumber),
        "--json",
        MERGE_PR_FIELDS,
      ],
      status: null,
      stdout: "",
      stderr:
        "GitHub still reports a non-merged pull-request state.",
    },
  );
}


export async function executeMergePr({
  repositoryRoot,
  mergeKind,
  pullRequestNumber,
  taskId,
  branchName,
  commandRunner = defaultCommandRunner,
  discoverState =
    discoverMergePrState,
  readPullRequest =
    readMergePullRequest,
  verifyRepository =
    verifyOperatorRepository,
  synchronizeMain =
    synchronizeMergedMain,
  retryOptions = {},
}) {
  const state = await discoverState({
    repositoryRoot,
    mergeKind,
    pullRequestNumber,
    taskId,
    branchName,
    commandRunner,
    retryOptions,
  });

  runCheckedCommand(
    "gh",
    [
      "pr",
      "checks",
      String(
        state.pullRequestNumber,
      ),
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode:
        "PULL_REQUEST_CHECKS_FAILED",
      errorLabel:
        "Pull-request CI checks",
    },
  );

  await verifyRepository({
    repositoryRoot,
    commandRunner,
  });

  const refreshedBeforeMerge =
    await readPullRequest({
      repositoryRoot,
      pullRequestNumber:
        state.pullRequestNumber,
      commandRunner,
      retryOptions,
    });

  validateRefreshedOpenPullRequest({
    state,
    pullRequest:
      refreshedBeforeMerge,
  });

  const mergeResult = runRawCommand({
    commandRunner,
    command: "gh",
    args: [
      "pr",
      "merge",
      String(
        state.pullRequestNumber,
      ),
      "--merge",
    ],
    repositoryRoot,
  });

  const mergeError = (
    mergeResult.error
    || mergeResult.status !== 0
  )
    ? createMergeCommandFailure({
      pullRequestNumber:
        state.pullRequestNumber,
      mergeResult,
    })
    : null;

  let refreshedAfterMerge;

  if (
    mergeError === null
    || isTransientGithubFailure(
      mergeError,
    )
  ) {
    refreshedAfterMerge =
      await retryOperatorOperation({
        ...retryOptions,
        operationName:
          "Post-merge pull-request rediscovery",

        shouldRetry(error) {
          return (
            error?.code
              === "PULL_REQUEST_MERGE_NOT_VISIBLE_YET"
            || isTransientGithubFailure(
              error,
            )
          );
        },

        mutationState:
          "pull-request merge may have occurred",

        recoveryRecommendation:
          "Inspect the exact pull request in GitHub before rerunning the merge operator.",

        async operation() {
          const candidate =
            await readPullRequest({
              repositoryRoot,
              pullRequestNumber:
                state.pullRequestNumber,
              commandRunner,

              retryOptions:
                singleAttemptRetryOptions(
                  retryOptions,
                ),
            });

          if (
            candidate.state === "MERGED"
          ) {
            return candidate;
          }

          throw createMergeVisibilityFailure({
            pullRequestNumber:
              state.pullRequestNumber,
          });
        },
      });
  } else {
    refreshedAfterMerge =
      await readPullRequest({
        repositoryRoot,
        pullRequestNumber:
          state.pullRequestNumber,
        commandRunner,
        retryOptions,
      });
  }

  let raceRecovered = false;

  if (mergeError !== null) {
    if (
      refreshedAfterMerge.state
      !== "MERGED"
    ) {
      fail(
        "PULL_REQUEST_MERGE_FAILED",
        mergeError.message,
        {
          ...mergeError.details,
          pullRequest:
            refreshedAfterMerge,
        },
      );
    }

    raceRecovered = true;
  }

  const mergedPullRequest =
    validateMergedPullRequest({
      state,
      pullRequest:
        refreshedAfterMerge,
    });

  const finalState =
    await synchronizeMain({
      repositoryRoot,
      mergeKind:
        state.mergeKind,
      taskId:
        state.task.taskId,
      pullRequestHead:
        state.headOid,
      mergeCommitOid:
        mergedPullRequest.mergeCommitOid,
      commandRunner,
    });

  await verifyRepository({
    repositoryRoot,
    commandRunner,
  });

  return {
    outcome: raceRecovered
      ? "MERGED_RACE_RECOVERED"
      : "MERGED",
    raceRecovered,
    mergeKind:
      state.mergeKind,
    taskId:
      state.task.taskId,
    pullRequestNumber:
      mergedPullRequest.number,
    pullRequestUrl:
      mergedPullRequest.url,
    branchName:
      state.branchName,
    headOid:
      state.headOid,
    mergeCommitOid:
      mergedPullRequest.mergeCommitOid,
    mainHead:
      finalState.localMainHead,
  };
}

export function renderMergePrResult(
  result,
) {
  return [
    "Rulden PR Merge",
    "",
    `Outcome: ${result.outcome}`,
    `Kind: ${result.mergeKind}`,
    `Task: ${result.taskId}`,
    `PR: #${result.pullRequestNumber}`,
    `URL: ${result.pullRequestUrl}`,
    `Head branch: ${result.branchName}`,
    `Head OID: ${result.headOid}`,
    `Merge commit: ${result.mergeCommitOid}`,
    `Main HEAD: ${result.mainHead}`,
    `Race recovered: ${result.raceRecovered}`,
    "",
    result.mergeKind === "completion"
      ? "MERGE_COMPLETION_PR_OK=1"
      : "MERGE_IMPLEMENTATION_PR_OK=1",
  ].join("\n");
}

export function renderMergePrError(
  error,
) {
  return renderOperatorRetryError(
    error,
  );
}

export async function runMergePrCli(
  argv = process.argv.slice(2),
  {
    cwd = process.cwd(),
    commandRunner = defaultCommandRunner,
    stdout = process.stdout,
    stderr = process.stderr,
  } = {},
) {
  try {
    const parsed =
      parseMergePrArgs(argv);

    if (parsed.kind === "help") {
      stdout.write(
        `${renderMergePrHelp()}\n`,
      );

      return 0;
    }

    const repositoryRoot =
      resolveOperatorRepositoryRoot({
        repoRoot: parsed.repoRoot,
        cwd,
        commandRunner,
      });

    const result = await executeMergePr({
      repositoryRoot,
      mergeKind:
        parsed.mergeKind,
      pullRequestNumber:
        parsed.pullRequestNumber,
      taskId:
        parsed.taskId,
      branchName:
        parsed.branchName,
      commandRunner,
    });

    stdout.write(
      `${renderMergePrResult(result)}\n`,
    );

    return 0;
  } catch (error) {
    stderr.write(
      `${renderMergePrError(error)}\n`,
    );

    return 1;
  }
}

const directInvocation = process.argv[1]
  ? path.resolve(process.argv[1])
  : null;

if (
  directInvocation
  && fileURLToPath(import.meta.url)
    === directInvocation
) {
  process.exitCode =
    await runMergePrCli();
}
