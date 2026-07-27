#!/usr/bin/env node

import { spawn, spawnSync} from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  PR_OPERATOR_COMMANDS,
  renderPrOperatorCommand,
  resolvePrOperatorInvocation,
} from "./pr-command-contract.mjs";
import {
  CLI_EXIT_FAILURE,
  CLI_EXIT_SUCCESS,
  isExplicitHelp,
  writeHelp,
} from "./cli-usage.mjs";
import { readPackageVersion } from "./version.mjs";

const currentFile = fileURLToPath(import.meta.url);
const srcDir = path.dirname(currentFile);
const packageRoot = path.resolve(srcDir, "..");

const scriptByCommand = {
  next: "next.mjs",
  status: "status.mjs",
  validate: "validate.mjs",
  smoke: "workflow-smoke.mjs",
  run: "operator-runner.mjs",
};

const repositoryRootCommands = new Set([
  "next",
  "status",
]);

const taskScriptByCommand = {
  new: "scaffold-task.mjs",
  stage: "stage-task.mjs",
  complete: "complete-task.mjs",
  check: "post-task-check.mjs",
};

const artifactScriptByCommand = {
  new: "scaffold-artifact.mjs",
  finalize: "finalize-artifact.mjs",
};

const publicPrSubcommands = Object.freeze([
  "status",
  "watch",
  ...PR_OPERATOR_COMMANDS,
]);

function stripSeparator(args) {
  if (args[0] === "--") {
    return args.slice(1);
  }

  return args;
}


export function resolveCallerRepositoryRoot(
  cwd = process.cwd(),
  run = spawnSync,
) {
  const result = run(
    "git",
    [
      "rev-parse",
      "--show-toplevel",
    ],
    {
      cwd,
      encoding: "utf8",
      shell: false,
    },
  );

  if (
    result.error
    || result.status !== 0
  ) {
    return path.resolve(cwd);
  }

  const repositoryRoot =
    String(result.stdout ?? "").trim();

  return repositoryRoot
    ? path.resolve(repositoryRoot)
    : path.resolve(cwd);
}


export function resolvePrOperatorCommand(argv) {
  const [
    group,
    command,
    ...rawArgs
  ] = argv;

  if (group !== "pr") {
    return null;
  }

  const invocation =
    resolvePrOperatorInvocation(
      command,
      rawArgs,
    );

  if (!invocation) {
    return null;
  }

  return {
    command: process.execPath,
    args: [
      path.join(
        srcDir,
        invocation.script,
      ),
      ...invocation.prefixArgs,
      ...invocation.args,
    ],
  };
}
export function runPrOperatorCommand(
  resolved,
  options = {},
) {
  const run =
    options.spawnSync
    ?? spawnSync;

  const result = run(
    resolved.command,
    resolved.args,
    {
      cwd:
        options.cwd
        ?? process.cwd(),
      stdio: "inherit",
    },
  );

  return result.status ?? 1;
}


export function renderVerifyHelp() {
  return [
    "Rulden Verify",
    "",
    "Usage:",
    "  rulden verify",
    "  rulden verify --help",
    "",
    "Behavior:",
    "  Runs tests and contract validation.",
    "  Explicit help does not run verification.",
  ].join("\n");
}


function baseRenderHelp() {
  return [
    "Rulden CLI",
    "",
    "Usage:",
    "  rulden help",
    "  rulden --version",

    "  rulden next                         Show the next recommended operator action.",
    "  rulden pr status                    Show read-only PR workflow status.",
    "  rulden release status -- --tag v0.4.0 --target COMMIT --title \"Rulden v0.4.0\"",
    "  rulden status",
    "  rulden validate [REPOSITORY]",
    "  rulden smoke",
    "  rulden verify",
    "  rulden run inspect -- --id TASK-XXXX",
    "  rulden run verify -- --id TASK-XXXX",
    "  rulden task new --id TASK-XXXX --title \"Task title\"",
    "  rulden task stage --id TASK-XXXX --stage planner",
    "  rulden task complete --id TASK-XXXX",
    "  rulden task check -- --id TASK-XXXX",
    "  rulden artifact new --id TASK-XXXX --type build-report",
    "  rulden artifact finalize -- --id TASK-XXXX --type build-report --attempt 1 [--body-file PATH]",
    "  Artifact types: plan, build-report, test-report, review-report.",
    "  rulden prompt ROLE [TASK_ID] [PR_NUMBER]",
    "  rulden prompt --help",
    "  rulden prompt --list",
    "",
    "Notes:",
    "  Existing pnpm scripts remain supported.",
    "  The optional -- separator is accepted for compatibility with current command usage.",
  ].join("\n");
}

export function resolveCommand(rawArgs) {
  const args = stripSeparator(rawArgs);
  const [command, subcommand, ...rest] = args;

  if (!command || command === "help" || command === "-h" || command === "--help") {
    return {
      kind: "help",
    };
  }

  if (command === "--version" || command === "-v") {
    return {
      kind: "version",
    };
  }

  if (command in scriptByCommand) {
    const commandArgs = stripSeparator(
      [
        subcommand,
        ...rest,
      ].filter(
        (value) => value !== undefined,
      ),
    );

    return {
      kind:
        repositoryRootCommands.has(command)
        && !isExplicitHelp(commandArgs)
          ? "repository-root-node-script"
          : "node-script",
      script: scriptByCommand[command],
      args: commandArgs,
    };
  }


  if (command === "pr") {
    const prArgs = stripSeparator([subcommand, ...rest].filter((value) => value !== undefined));
    const [prSubcommand, ...prRest] = prArgs;

    if (!prSubcommand || prSubcommand === "status") {
      const statusArgs =
        prSubcommand === "status"
          ? stripSeparator(prRest)
          : prArgs;

      return {
        kind: isExplicitHelp(statusArgs)
          ? "node-script"
          : "repository-root-node-script",
        script: "pr-status.mjs",
        args: statusArgs,
      };
    }

    if (prSubcommand === "watch") {
      return {
        kind: "node-script",
        script: "pr-watch.mjs",
        args: stripSeparator(prRest),
      };
    }

    if (prSubcommand === "help" || prSubcommand === "-h" || prSubcommand === "--help") {
      return {
        kind: "help",
      };
    }

    return {
      kind: "error",
      message: `Unknown pr subcommand '${prSubcommand}'. Expected one of: ${publicPrSubcommands.join(", ")}.`,
    };
  }

  if (command === "release") {
    const releaseArgs = stripSeparator([subcommand, ...rest].filter((value) => value !== undefined));
    const [releaseSubcommand, ...releaseRest] = releaseArgs;

    if (!releaseSubcommand || releaseSubcommand === "help" || releaseSubcommand === "-h" || releaseSubcommand === "--help") {
      return {
        kind: "error",
        message: "Missing release subcommand. Expected: status.",
      };
    }

    if (releaseSubcommand !== "status") {
      return {
        kind: "error",
        message: `Unknown release subcommand '${releaseSubcommand}'. Expected: status.`,
      };
    }

    return {
      kind: "node-script",
      script: "release-status.mjs",
      args: stripSeparator(releaseRest),
    };
  }

  if (command === "verify") {
    const verifyArgs = stripSeparator(
      [
        subcommand,
        ...rest,
      ].filter(
        (value) => value !== undefined,
      ),
    );

    if (isExplicitHelp(verifyArgs)) {
      return {
        kind: "command-help",
        help: renderVerifyHelp(),
      };
    }

    return {
      kind: "package-script",
      command: "pnpm",
      args: [
        "run",
        "verify",
        ...verifyArgs,
      ],
    };
  }

  if (command === "prompt") {
    const promptArgs = stripSeparator([subcommand, ...rest].filter((value) => value !== undefined));

    if (promptArgs[0] === "help") {
      promptArgs[0] = "--help";
    }

    return {
      kind: "repository-node-script",
      script: "prompt.mjs",
      args: promptArgs,
    };
  }

  if (command === "task") {
    if (!subcommand || subcommand === "help" || subcommand === "-h" || subcommand === "--help") {
      return {
        kind: "error",
        message: "Missing task subcommand. Expected one of: new, stage, complete.",
      };
    }

    if (!(subcommand in taskScriptByCommand)) {
      return {
        kind: "error",
        message: `Unknown task subcommand '${subcommand}'. Expected one of: new, stage, complete.`,
      };
    }

    return {
      kind: "node-script",
      script: taskScriptByCommand[subcommand],
      args: stripSeparator(rest),
    };
  }

  if (command === "artifact") {
    if (!subcommand || subcommand === "help" || subcommand === "-h" || subcommand === "--help") {
      return {
        kind: "error",
        message: "Missing artifact subcommand. Expected one of: new, finalize.",
      };
    }

    if (!(subcommand in artifactScriptByCommand)) {
      return {
        kind: "error",
        message: `Unknown artifact subcommand '${subcommand}'. Expected one of: new, finalize.`,
      };
    }

    return {
      kind: "node-script",
      script: artifactScriptByCommand[subcommand],
      args: stripSeparator(rest),
    };
  }

  return {
    kind: "error",
    message: `Unknown command '${command}'.`,
  };
}

function spawnCommand(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: packageRoot,
      stdio: "inherit",
      shell: process.platform === "win32",
      ...options,
    });

    child.on("error", (error) => {
      console.error(error.message);
      resolve(1);
    });

    child.on("close", (code) => {
      resolve(code ?? 1);
    });
  });
}

export async function runResolvedCommand(resolved) {
  if (resolved.kind === "help") {
    return writeHelp(renderHelp());
  }

  if (resolved.kind === "command-help") {
    return writeHelp(resolved.help);
  }

  if (resolved.kind === "version") {
    console.log(readPackageVersion());
    return CLI_EXIT_SUCCESS;
  }

  if (resolved.kind === "error") {
    console.error(resolved.message);
    console.error("");
    console.error(renderHelp());
    return CLI_EXIT_FAILURE;
  }

  if (resolved.kind === "repository-root-node-script") {
    const scriptPath = path.join(
      srcDir,
      resolved.script,
    );

    const repositoryRoot =
      resolveCallerRepositoryRoot();

    const args = resolved.args.includes(
      "--repo-root",
    )
      ? resolved.args
      : [
          "--repo-root",
          repositoryRoot,
          ...resolved.args,
        ];

    return spawnCommand(
      process.execPath,
      [
        scriptPath,
        ...args,
      ],
      {
        cwd: repositoryRoot,
      },
    );
  }

  if (resolved.kind === "repository-node-script") {
    const scriptPath = path.join(srcDir, resolved.script);

    return spawnCommand(
      process.execPath,
      [scriptPath, ...resolved.args],
      {
        cwd: process.cwd(),
      },
    );
  }

  if (resolved.kind === "node-script") {
    const scriptPath = path.join(srcDir, resolved.script);

    return spawnCommand(process.execPath, [scriptPath, ...resolved.args]);
  }


  if (resolved.kind === "package-script") {
    return spawnCommand(resolved.command, resolved.args);
  }

  console.error("Internal CLI error: unsupported command resolution.");
  return CLI_EXIT_FAILURE;
}

export async function main(argv = process.argv.slice(2)) {
  try {
    const prOperatorCommand = resolvePrOperatorCommand(argv);

    if (prOperatorCommand) {
      return runPrOperatorCommand(prOperatorCommand);
    }
  } catch (error) {
    console.error(error.message);
    return 1;
  }

  return runResolvedCommand(resolveCommand(argv));
}

export function isDirectExecution(
  argvEntry = process.argv[1],
) {
  if (!argvEntry) {
    return false;
  }

  try {
    return realpathSync(argvEntry) === currentFile;
  } catch {
    return path.resolve(argvEntry) === currentFile;
  }
}

if (isDirectExecution()) {
  process.exitCode = await main();
}

export function renderHelp() {
  const baseHelp = baseRenderHelp();

  const prCommands = [
    renderPrOperatorCommand(
      "create-implementation",
      {
        id: "TASK-XXXX",
        title:
          "TASK-XXXX: Implementation",
        branch:
          "task/TASK-XXXX-example",
      },
    ),
    renderPrOperatorCommand(
      "merge-implementation",
      {
        pr: 123,
        id: "TASK-XXXX",
        branch:
          "task/TASK-XXXX-example",
      },
    ),
    renderPrOperatorCommand(
      "create-completion",
      {
        id: "TASK-XXXX",
        branch:
          "chore/complete-TASK-XXXX",
      },
    ),
    renderPrOperatorCommand(
      "merge-completion",
      {
        pr: 124,
        id: "TASK-XXXX",
        branch:
          "chore/complete-TASK-XXXX",
      },
    ),
  ];

  return [
    baseHelp,
    "",
    "PR operator commands:",
    ...prCommands.map(
      (command) => `  ${command}`,
    ),
    "",
    "PR argument forms:",
    "  The -- separator is optional.",
    "  Value options accept both --flag value and --flag=value.",
  ].join("\n");
}
