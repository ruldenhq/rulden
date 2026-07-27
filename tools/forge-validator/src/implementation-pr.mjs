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
  validateNonEmptyText,
  validateTaskId,
  verifyOperatorRepository,
} from "./operator-command.mjs";

import {
  getPrOperatorContract,
  renderPrOperatorCommand,
} from "./pr-command-contract.mjs";

const IMPLEMENTATION_PR_CONTRACT =
  getPrOperatorContract(
    "create-implementation",
  );

if (!IMPLEMENTATION_PR_CONTRACT) {
  throw new Error(
    "Missing create-implementation PR command contract.",
  );
}

const IMPLEMENTATION_PR_FIELDS = [
  "number",
  "state",
  "isDraft",
  "headRefName",
  "headRefOid",
  "baseRefName",
  "url",
  "mergeable",
  "mergeStateStatus",
  "mergedAt",
].join(",");

export class ImplementationPrError extends Error {
  constructor(code, message, details = {}) {
    super(message);

    this.name = "ImplementationPrError";
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = {}) {
  throw new ImplementationPrError(
    code,
    message,
    details,
  );
}

export function renderImplementationPrHelp() {
  return [
    "Rulden Implementation PR",
    "",
    "Usage:",
    `  ${renderPrOperatorCommand(
      "create-implementation",
      {
        id: "TASK-XXXX",
        title:
          "TASK-XXXX: Implementation",
        branch:
          "task/TASK-XXXX-example",
      },
    )}`,
    "",
    "Options:",
    "  --repo-root PATH  Consumer repository root.",
    "  --id TASK-XXXX    Task contract to validate.",
    "  --title TEXT       Pull-request title.",
    "  --branch BRANCH    Optional explicit implementation branch.",
    "  --help             Show this help.",
    "",
    "Argument forms:",
    "  The -- separator is optional.",
    "  Value options accept --flag value and --flag=value.",
    "",
    "Behavior:",
    "  Validates the task, artifacts, working tree, branch, and exact HEAD.",
    "  Runs canonical and consumer verification before remote mutation.",
    "  Pushes only when the remote branch is absent.",
    "  Never force-pushes or rewrites history.",
    "  Reuses one exact matching open pull request.",
  ].join("\n");
}

export function parseImplementationPrArgs(argv) {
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
      valueFlags:
          IMPLEMENTATION_PR_CONTRACT.valueFlags,
    },
  );

  if (!parsed.id) {
    fail(
      "MISSING_TASK_ID",
      "Missing required --id argument.",
    );
  }

  if (!parsed.title) {
    fail(
      "MISSING_PULL_REQUEST_TITLE",
      "Missing required --title argument.",
    );
  }

  return {
    kind: "run",
    repoRoot: parsed["repo-root"] ?? null,
    taskId: validateTaskId(parsed.id),
    title: validateNonEmptyText(
      parsed.title,
      "Pull request title",
    ),
    branchName: parsed.branch
      ? validateBranchName(
        parsed.branch,
        "Implementation branch",
      )
      : null,
  };
}

export function readImplementationTask(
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

  const contractId = document.get("id");
  const status = document.get("status");
  const taskTitle = document.get("title");

  if (contractId !== taskId) {
    fail(
      "TASK_CONTRACT_ID_MISMATCH",
      `Expected task contract ${taskId}, found '${contractId ?? ""}'.`,
      {
        expected: taskId,
        actual: contractId,
      },
    );
  }

  if (
    typeof status !== "string"
    || status.length === 0
  ) {
    fail(
      "TASK_STATUS_MISSING",
      `Task ${taskId} does not define a status.`,
    );
  }

  return {
    taskId,
    status,
    title: typeof taskTitle === "string"
      ? taskTitle
      : "",
    taskPath,
  };
}

function normalizePullRequestInventory(
  pullRequests,
) {
  if (!Array.isArray(pullRequests)) {
    fail(
      "INVALID_PULL_REQUEST_INVENTORY",
      "GitHub pull-request inventory must be an array.",
    );
  }

  return pullRequests.map(
    (pullRequest) => normalizePullRequest({
      ...pullRequest,
      state: pullRequest.mergedAt
        ? "MERGED"
        : pullRequest.state,
    }),
  );
}

export function classifyImplementationPrState({
  taskId,
  taskStatus,
  clean,
  dirtyEntries = [],
  currentBranch,
  requestedBranch,
  localHead,
  remoteHead = null,
  pullRequests = [],
}) {
  validateTaskId(taskId);

  if (taskStatus !== "ready_for_pr") {
    fail(
      "INVALID_IMPLEMENTATION_TASK_STATUS",
      `Expected ${taskId} status ready_for_pr, found '${taskStatus}'.`,
      {
        taskId,
        expected: "ready_for_pr",
        actual: taskStatus,
      },
    );
  }

  if (!clean) {
    fail(
      "DIRTY_WORKTREE",
      "Working tree must be clean before creating an implementation PR.",
      {
        dirtyEntries,
      },
    );
  }

  const normalizedCurrentBranch =
    validateBranchName(
      currentBranch,
      "Current branch",
    );

  const normalizedRequestedBranch =
    validateBranchName(
      requestedBranch,
      "Implementation branch",
    );

  if (
    normalizedCurrentBranch === "main"
    || normalizedRequestedBranch === "main"
  ) {
    fail(
      "MAIN_BRANCH_FORBIDDEN",
      "Refusing to create an implementation PR from main.",
      {
        currentBranch: normalizedCurrentBranch,
        requestedBranch:
          normalizedRequestedBranch,
      },
    );
  }

  if (
    normalizedCurrentBranch
    !== normalizedRequestedBranch
  ) {
    fail(
      "IMPLEMENTATION_BRANCH_MISMATCH",
      `Current branch '${normalizedCurrentBranch}' does not match requested branch '${normalizedRequestedBranch}'.`,
      {
        currentBranch:
          normalizedCurrentBranch,
        requestedBranch:
          normalizedRequestedBranch,
      },
    );
  }

  const normalizedLocalHead =
    validateGitOid(
      localHead,
      "Local implementation HEAD",
    );

  const normalizedRemoteHead =
    remoteHead === null
      ? null
      : validateGitOid(
        remoteHead,
        "Remote implementation HEAD",
      );

  if (
    normalizedRemoteHead !== null
    && normalizedRemoteHead
      !== normalizedLocalHead
  ) {
    fail(
      "DIVERGENT_REMOTE_BRANCH",
      `Remote branch '${normalizedRequestedBranch}' does not match local HEAD.`,
      {
        localHead: normalizedLocalHead,
        remoteHead: normalizedRemoteHead,
      },
    );
  }

  const matchingPullRequests =
    normalizePullRequestInventory(
      pullRequests,
    ).filter(
      (pullRequest) => (
        pullRequest.headRefName
        === normalizedRequestedBranch
      ),
    );

  if (matchingPullRequests.length > 1) {
    fail(
      "AMBIGUOUS_IMPLEMENTATION_PULL_REQUESTS",
      `Multiple pull requests use implementation branch '${normalizedRequestedBranch}'.`,
      {
        pullRequestNumbers:
          matchingPullRequests.map(
            (pullRequest) =>
              pullRequest.number,
          ),
      },
    );
  }

  const pullRequest =
    matchingPullRequests[0] ?? null;

  if (pullRequest) {
    if (normalizedRemoteHead === null) {
      fail(
        "OPEN_PR_WITHOUT_REMOTE_BRANCH",
        `Implementation PR #${pullRequest.number} has no matching remote branch.`,
        {
          pullRequest,
        },
      );
    }

    assertPullRequestIdentity(
      pullRequest,
      {
        headRefName:
          normalizedRequestedBranch,
        headRefOid:
          normalizedLocalHead,
        baseRefName: "main",
        allowedStates: [
          "OPEN",
        ],
        allowDraft: false,
      },
    );

    return {
      kind: "OPEN_PR",
      taskId,
      branchName:
        normalizedRequestedBranch,
      localHead:
        normalizedLocalHead,
      remoteHead:
        normalizedRemoteHead,
      pullRequest,
      requiresPush: false,
      requiresPrCreation: false,
    };
  }

  if (normalizedRemoteHead === null) {
    return {
      kind: "LOCAL_ONLY",
      taskId,
      branchName:
        normalizedRequestedBranch,
      localHead:
        normalizedLocalHead,
      remoteHead: null,
      pullRequest: null,
      requiresPush: true,
      requiresPrCreation: true,
    };
  }

  return {
    kind: "REMOTE_MATCH",
    taskId,
    branchName:
      normalizedRequestedBranch,
    localHead:
      normalizedLocalHead,
    remoteHead:
      normalizedRemoteHead,
    pullRequest: null,
    requiresPush: false,
    requiresPrCreation: true,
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

export function discoverImplementationPrState({
  repositoryRoot,
  taskId,
  branchName = null,
  commandRunner = defaultCommandRunner,
}) {
  const task = readImplementationTask(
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

  const requestedBranch = branchName
    ?? currentBranch;

  validateBranchName(
    requestedBranch,
    "Implementation branch",
  );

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
    ref: `refs/heads/${requestedBranch}`,
    commandRunner,
  });

  const pullRequestResult =
    runCheckedCommand(
      "gh",
      [
        "pr",
        "list",
        "--state",
        "all",
        "--head",
        requestedBranch,
        "--json",
        IMPLEMENTATION_PR_FIELDS,
      ],
      {
        cwd: repositoryRoot,
        commandRunner,
        errorCode:
          "PULL_REQUEST_DISCOVERY_FAILED",
        errorLabel:
          "Implementation pull-request discovery",
      },
    );

  const pullRequests = parsePullRequestJson(
    pullRequestResult.stdout,
    "Implementation pull-request discovery",
  );

  return classifyImplementationPrState({
    taskId,
    taskStatus: task.status,
    clean: worktree.clean,
    dirtyEntries: worktree.entries,
    currentBranch,
    requestedBranch,
    localHead,
    remoteHead,
    pullRequests,
  });
}

export function renderImplementationPrBody({
  taskId,
}) {
  validateTaskId(taskId);

  return [
    "## Summary",
    "",
    `Implementation PR for ${taskId}.`,
    "",
    "This PR contains the task implementation and its Rulden evidence chain.",
    "",
    "## Verification",
    "",
    "- Rulden contract validation passed.",
    "- Consumer project verification passed.",
    "",
    "## Artifacts",
    "",
    `- .forge/artifacts/${taskId}/plan-001.md`,
    `- .forge/artifacts/${taskId}/build-report-001.md`,
    `- .forge/artifacts/${taskId}/test-report-001.md`,
    `- .forge/artifacts/${taskId}/review-report-001.md`,
  ].join("\n");
}

function readCreatedPullRequest({
  repositoryRoot,
  reference,
  commandRunner,
}) {
  const result = runCheckedCommand(
    "gh",
    [
      "pr",
      "view",
      reference,
      "--json",
      IMPLEMENTATION_PR_FIELDS,
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode:
        "CREATED_PULL_REQUEST_DISCOVERY_FAILED",
      errorLabel:
        "Created implementation pull-request discovery",
    },
  );

  const pullRequest = parsePullRequestJson(
    result.stdout,
    "Created implementation pull-request discovery",
  );

  if (
    !pullRequest
    || Array.isArray(pullRequest)
    || typeof pullRequest !== "object"
  ) {
    fail(
      "INVALID_CREATED_PULL_REQUEST",
      "Created pull-request response must be an object.",
    );
  }

  return pullRequest;
}

export async function executeImplementationPr({
  repositoryRoot,
  taskId,
  title,
  branchName = null,
  commandRunner = defaultCommandRunner,
  discoverState =
    discoverImplementationPrState,
  verifyRepository =
    verifyOperatorRepository,
}) {
  validateTaskId(taskId);

  const normalizedTitle =
    validateNonEmptyText(
      title,
      "Pull request title",
    );

  const state = await discoverState({
    repositoryRoot,
    taskId,
    branchName,
    commandRunner,
  });

  await verifyRepository({
    repositoryRoot,
    commandRunner,
  });

  if (state.requiresPush) {
    runCheckedCommand(
      "git",
      [
        "push",
        "-u",
        "origin",
        state.branchName,
      ],
      {
        cwd: repositoryRoot,
        commandRunner,
        errorCode:
          "IMPLEMENTATION_BRANCH_PUSH_FAILED",
        errorLabel:
          "Implementation branch push",
      },
    );
  }

  if (state.pullRequest) {
    return {
      outcome: "REUSED",
      taskId,
      branchName: state.branchName,
      head: state.localHead,
      baseBranch: "main",
      pushed: false,
      pullRequest: state.pullRequest,
    };
  }

  const body = renderImplementationPrBody({
    taskId,
  });

  const createResult = runCheckedCommand(
    "gh",
    [
      "pr",
      "create",
      "--base",
      "main",
      "--head",
      state.branchName,
      "--title",
      normalizedTitle,
      "--body",
      body,
    ],
    {
      cwd: repositoryRoot,
      commandRunner,
      errorCode:
        "IMPLEMENTATION_PULL_REQUEST_CREATE_FAILED",
      errorLabel:
        "Implementation pull-request creation",
    },
  );

  const pullRequestReference =
    validateNonEmptyText(
      createResult.stdout.trim(),
      "Created pull-request reference",
    );

  const pullRequest =
    readCreatedPullRequest({
      repositoryRoot,
      reference: pullRequestReference,
      commandRunner,
    });

  const normalizedPullRequest =
    assertPullRequestIdentity(
      pullRequest,
      {
        headRefName: state.branchName,
        headRefOid: state.localHead,
        baseRefName: "main",
        allowedStates: [
          "OPEN",
        ],
        allowDraft: false,
      },
    );

  return {
    outcome: "CREATED",
    taskId,
    branchName: state.branchName,
    head: state.localHead,
    baseBranch: "main",
    pushed: state.requiresPush,
    pullRequest:
      normalizedPullRequest,
  };
}

export function renderImplementationPrResult(
  result,
) {
  return [
    "Rulden Implementation PR",
    "",
    `Outcome: ${result.outcome}`,
    `Task: ${result.taskId}`,
    `PR: #${result.pullRequest.number}`,
    `URL: ${result.pullRequest.url}`,
    `State: ${result.pullRequest.state}`,
    `Draft: ${result.pullRequest.isDraft}`,
    `Head branch: ${result.branchName}`,
    `Head OID: ${result.head}`,
    `Base: ${result.baseBranch}`,
    `Pushed: ${result.pushed}`,
    "",
    `PR_URL=${result.pullRequest.url}`,
  ].join("\n");
}

function renderImplementationPrError(error) {
  if (
    error instanceof ImplementationPrError
    || error instanceof OperatorCommandError
  ) {
    return `ERROR: ${error.message}`;
  }

  return `ERROR: ${error?.message ?? String(error)}`;
}

export async function runImplementationPrCli(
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
      parseImplementationPrArgs(argv);

    if (parsed.kind === "help") {
      stdout.write(
        `${renderImplementationPrHelp()}\n`,
      );

      return 0;
    }

    const repositoryRoot =
      resolveOperatorRepositoryRoot({
        repoRoot: parsed.repoRoot,
        cwd,
        commandRunner,
      });

    const result =
      await executeImplementationPr({
        repositoryRoot,
        taskId: parsed.taskId,
        title: parsed.title,
        branchName: parsed.branchName,
        commandRunner,
      });

    stdout.write(
      `${renderImplementationPrResult(result)}\n`,
    );

    return 0;
  } catch (error) {
    stderr.write(
      `${renderImplementationPrError(error)}\n`,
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
    await runImplementationPrCli();
}
