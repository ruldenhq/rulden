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
        nextCommand: `forge task check -- --id ${taskId}`,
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
