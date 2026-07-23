#!/usr/bin/env node

import { spawn, spawnSync} from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

function stripSeparator(args) {
  if (args[0] === "--") {
    return args.slice(1);
  }

  return args;
}


const prOperatorRuntimeByCommand = Object.freeze({
  "create-implementation": {
    script: "implementation-pr.mjs",
    prefixArgs: [],
  },
  "merge-implementation": {
    script: "merge-pr.mjs",
    prefixArgs: [
      "--kind",
      "implementation",
    ],
  },
  "merge-completion": {
    script: "merge-pr.mjs",
    prefixArgs: [
      "--kind",
      "completion",
    ],
  },
});

function stripOptionalPrOperatorSeparator(args) {
  return args[0] === "--" ? args.slice(1) : args;
}

function readRequiredFlag(args, flagName) {
  const index = args.indexOf(flagName);

  if (index === -1 || index + 1 >= args.length || args[index + 1].startsWith("--")) {
    throw new Error(`Missing required ${flagName} argument.`);
  }

  return args[index + 1];
}

function rejectUnknownPrOperatorArgs(args, allowedFlags) {
  const allowed = new Set(allowedFlags);

  for (let index = 0; index < args.length; index += 1) {
    const value = args[index];

    if (!value.startsWith("--")) {
      continue;
    }

    if (!allowed.has(value)) {
      throw new Error(`Unknown argument: ${value}.`);
    }

    index += 1;
  }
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

  const runtime =
    prOperatorRuntimeByCommand[command];

  if (
    group !== "pr"
    || !runtime
  ) {
    return null;
  }

  const args =
    stripOptionalPrOperatorSeparator(
      rawArgs,
    );

  const helpOnly = (
    args.length === 1
    && [
      "--help",
      "-h",
    ].includes(args[0])
  );

  if (helpOnly) {
    return {
      command: process.execPath,
      args: [
        path.join(
          srcDir,
          runtime.script,
        ),
        args[0],
      ],
    };
  }

  if (
    command
    === "create-implementation"
  ) {
    rejectUnknownPrOperatorArgs(
      args,
      [
        "--id",
        "--title",
      ],
    );

    readRequiredFlag(
      args,
      "--id",
    );

    readRequiredFlag(
      args,
      "--title",
    );
  } else {
    rejectUnknownPrOperatorArgs(
      args,
      [
        "--pr",
        "--id",
        "--branch",
      ],
    );

    readRequiredFlag(
      args,
      "--pr",
    );

    readRequiredFlag(
      args,
      "--id",
    );

    readRequiredFlag(
      args,
      "--branch",
    );
  }

  return {
    command: process.execPath,
    args: [
      path.join(
        srcDir,
        runtime.script,
      ),
      ...runtime.prefixArgs,
      ...args,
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
    "  rulden task new -- --id TASK-XXXX --title \"Task title\"",
    "  rulden task stage -- --id TASK-XXXX --stage planner",
    "  rulden task complete -- --id TASK-XXXX",
    "  rulden task check -- --id TASK-XXXX",
    "  rulden artifact new -- --id TASK-XXXX --type build-report",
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
    return {
      kind: repositoryRootCommands.has(command)
        ? "repository-root-node-script"
        : "node-script",
      script: scriptByCommand[command],
      args: stripSeparator([subcommand, ...rest].filter((value) => value !== undefined)),
    };
  }


  if (command === "pr") {
    const prArgs = stripSeparator([subcommand, ...rest].filter((value) => value !== undefined));
    const [prSubcommand, ...prRest] = prArgs;

    if (!prSubcommand || prSubcommand === "status") {
      return {
        kind: "repository-root-node-script",
        script: "pr-status.mjs",
        args: prSubcommand === "status" ? stripSeparator(prRest) : prArgs,
      };
    }

    if (prSubcommand === "watch") {
      return {
        kind: "node-script",
        script: "pr-watch.mjs",
        args: stripSeparator(prRest),
      };
    }

    if (prSubcommand === "create-completion") {
      return {
        kind: "repository-node-script",
        script: "completion-pr.mjs",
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
      message: `Unknown pr subcommand '${prSubcommand}'. Expected one of: status, watch.`,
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
    return {
      kind: "package-script",
      command: "pnpm",
      args: ["run", "verify", ...stripSeparator([subcommand, ...rest].filter((value) => value !== undefined))],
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
    console.log(renderHelp());
    return 0;
  }

  if (resolved.kind === "version") {
    console.log(readPackageVersion());
    return 0;
  }

  if (resolved.kind === "error") {
    console.error(resolved.message);
    console.error("");
    console.error(renderHelp());
    return 1;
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
  return 1;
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

  if (baseHelp.includes("rulden pr create-implementation")) {
    return baseHelp;
  }

  return `${baseHelp}

PR operator commands:
  rulden pr create-implementation -- --id TASK-XXXX --title "TASK-XXXX: Implementation"
  rulden pr merge-implementation -- --pr 123 --id TASK-XXXX --branch task/TASK-XXXX-example
  rulden pr create-completion -- --id TASK-XXXX --branch chore/complete-TASK-XXXX
  rulden pr merge-completion -- --pr 124 --id TASK-XXXX --branch chore/complete-TASK-XXXX`;
}
