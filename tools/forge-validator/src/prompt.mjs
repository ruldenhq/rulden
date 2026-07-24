import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parseDocument } from "yaml";

import {
  OperatorCommandError,
  readCurrentBranch,
  resolveOperatorRepositoryRoot,
  validatePositiveInteger,
  validateTaskId,
} from "./operator-command.mjs";

export const SUPPORTED_PROMPT_ROLES = Object.freeze([
  "planner",
  "builder",
  "tester",
  "reviewer",
  "recovery",
  "implementation-pr",
  "completion-pr",
]);

const PR_ROLES = new Set([
  "implementation-pr",
  "completion-pr",
]);

export class PromptCommandError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = "PromptCommandError";
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = {}) {
  throw new PromptCommandError(code, message, details);
}

export function renderPromptHelp() {
  return [
    "Rulden prompt generator",
    "",
    "Usage:",
    "  rulden prompt --help",
    "  rulden prompt --list",
    "  rulden prompt ROLE [TASK_ID] [PR_NUMBER]",
    "  rulden prompt implementation-pr [TASK_ID] PR_NUMBER",
    "  rulden prompt completion-pr [TASK_ID] PR_NUMBER",
    "",
    "Behavior:",
    "  ROLE without TASK_ID reads the active task from docs/TASKS.md.",
    "  PR_NUMBER substitutes {{PR_NUMBER}}.",
    "  Output is printed to stdout only.",
    "  The repository is not modified.",
    "",
    "Supported roles:",
    ...SUPPORTED_PROMPT_ROLES.map((role) => `  ${role}`),
  ].join("\n");
}

export function renderPromptRoleList() {
  return SUPPORTED_PROMPT_ROLES.join("\n");
}

export function parsePromptArgs(argv) {
  if (!Array.isArray(argv)) {
    fail(
      "INVALID_ARGUMENT_VECTOR",
      "Prompt arguments must be an array.",
    );
  }

  if (argv.length === 1 && ["--help", "-h"].includes(argv[0])) {
    return { kind: "help" };
  }

  if (argv.length === 1 && argv[0] === "--list") {
    return { kind: "list" };
  }

  if (argv.length === 0) {
    fail(
      "MISSING_PROMPT_ROLE",
      "Missing prompt role.",
    );
  }

  if (argv.length > 3) {
    fail(
      "TOO_MANY_PROMPT_ARGUMENTS",
      "Too many prompt arguments.",
    );
  }

  const [role, second, third] = argv;

  if (!SUPPORTED_PROMPT_ROLES.includes(role)) {
    fail(
      "UNKNOWN_PROMPT_ROLE",
      `Unknown role: ${role}. Run: rulden prompt --list`,
      { role },
    );
  }

  let taskId = null;
  let prNumber = null;
  let useActiveTask = false;

  if (argv.length === 1) {
    useActiveTask = true;
  } else if (argv.length === 2) {
    if (/^TASK-\d{4}$/.test(second)) {
      taskId = validateTaskId(second);
    } else if (
      PR_ROLES.has(role)
      && /^\d+$/.test(second)
    ) {
      useActiveTask = true;
      prNumber = validatePositiveInteger(
        second,
        "Pull request number",
      );
    } else {
      taskId = validateTaskId(second);
    }
  } else {
    taskId = validateTaskId(second);
    prNumber = validatePositiveInteger(
      third,
      "Pull request number",
    );
  }

  return {
    kind: "run",
    role,
    taskId,
    prNumber,
    useActiveTask,
  };
}

export function resolveActiveTaskId(repositoryRoot) {
  const boardPath = path.join(
    repositoryRoot,
    "docs",
    "TASKS.md",
  );

  let content;

  try {
    content = fs.readFileSync(boardPath, "utf8");
  } catch (error) {
    fail(
      "TASK_BOARD_UNAVAILABLE",
      `Could not read docs/TASKS.md: ${error.message}`,
      { boardPath },
    );
  }

  const lines = content.split(/\r?\n/);
  const nowLines = [];
  let insideNow = false;
  let foundNow = false;

  for (const line of lines) {
    if (line.trim() === "## Now") {
      insideNow = true;
      foundNow = true;
      continue;
    }

    if (
      insideNow
      && /^##\s+/.test(line)
    ) {
      break;
    }

    if (insideNow) {
      nowLines.push(line);
    }
  }

  if (!foundNow) {
    fail(
      "TASK_BOARD_NOW_MISSING",
      "docs/TASKS.md does not contain a ## Now section.",
    );
  }

  const taskIds = [
    ...new Set(
      nowLines.flatMap(
        (line) => line.match(/TASK-\d{4}/g) ?? [],
      ),
    ),
  ];

  if (taskIds.length === 0) {
    fail(
      "ACTIVE_TASK_MISSING",
      "No active task was found in docs/TASKS.md.",
    );
  }

  if (taskIds.length > 1) {
    fail(
      "ACTIVE_TASK_AMBIGUOUS",
      `Multiple active tasks were found: ${taskIds.join(", ")}`,
      { taskIds },
    );
  }

  return validateTaskId(taskIds[0]);
}

export function readPromptTask(repositoryRoot, taskId) {
  validateTaskId(taskId);

  const taskPath = path.join(
    repositoryRoot,
    ".forge",
    "tasks",
    `${taskId}.yaml`,
  );

  let content;

  try {
    content = fs.readFileSync(taskPath, "utf8");
  } catch (error) {
    fail(
      "TASK_CONTRACT_UNAVAILABLE",
      `Could not read .forge/tasks/${taskId}.yaml: ${error.message}`,
      { taskPath },
    );
  }

  const document = parseDocument(content);

  if (document.errors.length > 0) {
    fail(
      "TASK_CONTRACT_INVALID",
      `Could not parse .forge/tasks/${taskId}.yaml: ${document.errors[0].message}`,
      { taskPath },
    );
  }

  const title = document.get("title");

  if (
    typeof title !== "string"
    || title.trim().length === 0
  ) {
    fail(
      "TASK_TITLE_MISSING",
      `Task ${taskId} does not define a non-empty title.`,
    );
  }

  return {
    taskId,
    title: title.trim(),
    taskPath,
  };
}

export function renderPromptTemplate({
  repositoryRoot,
  role,
  taskId,
  taskTitle,
  branchName,
  prNumber = null,
}) {
  if (!SUPPORTED_PROMPT_ROLES.includes(role)) {
    fail(
      "UNKNOWN_PROMPT_ROLE",
      `Unknown role: ${role}.`,
      { role },
    );
  }

  const templatePath = path.join(
    repositoryRoot,
    ".forge",
    "prompts",
    `${role}.md`,
  );

  let template;

  try {
    template = fs.readFileSync(templatePath, "utf8");
  } catch (error) {
    fail(
      "PROMPT_TEMPLATE_UNAVAILABLE",
      `Could not read .forge/prompts/${role}.md: ${error.message}`,
      { templatePath },
    );
  }

  const replacements = new Map([
    ["{{TASK_ID}}", taskId],
    ["{{TASK_TITLE}}", taskTitle],
    ["{{REPO_PATH}}", repositoryRoot],
    ["{{BRANCH_NAME}}", branchName],
    [
      "{{PR_NUMBER}}",
      prNumber === null ? "" : String(prNumber),
    ],
  ]);

  let rendered = template;

  for (const [placeholder, value] of replacements) {
    rendered = rendered.split(placeholder).join(value);
  }

  return rendered;
}

function readGitHubPromptBranch(
  environment,
) {
  for (
    const value
    of [
      environment?.GITHUB_HEAD_REF,
      environment?.GITHUB_REF_NAME,
    ]
  ) {
    if (
      typeof value === "string"
      && value.trim().length > 0
    ) {
      return value.trim();
    }
  }

  return "";
}

export function resolvePromptBranchName({
  repositoryRoot,
  commandRunner,
  environment = process.env,
}) {
  try {
    return readCurrentBranch({
      repositoryRoot,
      commandRunner,
    });
  } catch (error) {
    const message = String(
      error?.message ?? "",
    );

    const detachedBranchFailure =
      message.includes(
        "require an attached Git branch",
      );

    if (!detachedBranchFailure) {
      throw error;
    }

    const githubBranch =
      readGitHubPromptBranch(
        environment,
      );

    if (githubBranch.length === 0) {
      throw error;
    }

    return githubBranch;
  }
}


export function buildPrompt({
  repositoryRoot,
  role,
  taskId,
  prNumber = null,
  commandRunner,
}) {
  const resolvedTaskId = taskId
    ?? resolveActiveTaskId(repositoryRoot);

  const task = readPromptTask(
    repositoryRoot,
    resolvedTaskId,
  );

  const branchName = resolvePromptBranchName({
    repositoryRoot,
    commandRunner,
  });

  return renderPromptTemplate({
    repositoryRoot,
    role,
    taskId: task.taskId,
    taskTitle: task.title,
    branchName,
    prNumber,
  });
}

function renderPromptError(error) {
  const originalMessage =
    error?.message
    ?? String(error);

  const compatibilityRules = [
    {
      pattern:
        /^No active task was found in docs\/TASKS\.md\.$/,
      prefix:
        "No active task found.",
    },
    {
      pattern:
        /^docs\/TASKS\.md does not contain a ## Now section\.$/,
      prefix:
        "Could not parse active task.",
    },
    {
      pattern:
        /^Multiple active tasks were found:/,
      prefix:
        "Ambiguous active task board.",
    },
    {
      pattern:
        /^Invalid task id '.+'\. Expected TASK-XXXX\.$/,
      prefix:
        "Task ID must match TASK-0000 format.",
    },
    {
      pattern:
        /^Could not read \.forge\/tasks\/TASK-\d{4}\.yaml:/,
      prefix:
        "Task contract not found.",
    },
    {
      pattern:
        /^Could not read \.forge\/prompts\/[a-z-]+\.md:/,
      prefix:
        "Prompt template not found.",
    },
  ];

  for (
    const {
      pattern,
      prefix,
    }
    of compatibilityRules
  ) {
    if (pattern.test(originalMessage)) {
      return [
        "ERROR:",
        prefix,
        originalMessage,
      ].join(" ");
    }
  }

  if (
    error instanceof PromptCommandError
    || error instanceof OperatorCommandError
  ) {
    return `ERROR: ${originalMessage}`;
  }

  return `ERROR: ${originalMessage}`;
}

export function runPromptCli(
  argv = process.argv.slice(2),
  {
    cwd = process.cwd(),
    commandRunner,
    stdout = process.stdout,
    stderr = process.stderr,
  } = {},
) {
  try {
    const parsed = parsePromptArgs(argv);

    if (parsed.kind === "help") {
      stdout.write(`${renderPromptHelp()}\n`);
      return 0;
    }

    if (parsed.kind === "list") {
      stdout.write(`${renderPromptRoleList()}\n`);
      return 0;
    }

    const repositoryRoot =
      resolveOperatorRepositoryRoot({
        cwd,
        commandRunner,
      });

    const rendered = buildPrompt({
      repositoryRoot,
      role: parsed.role,
      taskId: parsed.useActiveTask
        ? null
        : parsed.taskId,
      prNumber: parsed.prNumber,
      commandRunner,
    });

    stdout.write(rendered);
    return 0;
  } catch (error) {
    stderr.write(
      `${renderPromptError(error)}\n`,
    );

    return 1;
  }
}

const directInvocation = process.argv[1]
  ? path.resolve(process.argv[1])
  : null;

if (
  directInvocation
  && fileURLToPath(import.meta.url) === directInvocation
) {
  process.exitCode = runPromptCli();
}
