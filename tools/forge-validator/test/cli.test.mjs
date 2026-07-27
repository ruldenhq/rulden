import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs"; import { tmpdir } from "node:os";
import path from "node:path"; import test from "node:test"; import { fileURLToPath } from "node:url";  import { renderHelp,
  resolveCommand,
  resolvePrOperatorCommand,
  runPrOperatorCommand,
} from "../src/cli.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(testDir, "..");
const cliPath = path.join(packageRoot, "src", "cli.mjs");
const repoRoot = path.resolve(packageRoot, "../..");

function runCli(
  args,
  {
    cwd = packageRoot,
  } = {},
) {
  return spawnSync(
    process.execPath,
    [
      cliPath,
      ...args,
    ],
    {
      cwd,
      encoding: "utf8",
    },
  );
}

function gitStatus(cwd = repoRoot) {
  const result = spawnSync("git", ["status", "--porcelain"], {
    cwd,
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);

  return result.stdout;
}

function withActiveTaskBoard(fn) {
  const fixtureRoot = mkdtempSync(
    path.join(
      tmpdir(),
      "forge-cli-active-task-",
    ),
  );

  const taskId = "TASK-0033";
  const taskTitle =
    "Add Rulden prompt CLI command";

  mkdirSync(
    path.join(
      fixtureRoot,
      ".forge",
      "tasks",
    ),
    {
      recursive: true,
    },
  );

  mkdirSync(
    path.join(
      fixtureRoot,
      ".forge",
      "prompts",
    ),
    {
      recursive: true,
    },
  );

  mkdirSync(
    path.join(
      fixtureRoot,
      "docs",
    ),
    {
      recursive: true,
    },
  );

  writeFileSync(
    path.join(
      fixtureRoot,
      ".forge",
      "tasks",
      `${taskId}.yaml`,
    ),
    [
      "schema_version: 1",
      "",
      `id: ${taskId}`,
      `title: "${taskTitle}"`,
      "status: ready_for_pr",
      "workflow: .forge/workflows/feature.yaml",
      "",
    ].join("\n"),
  );

  for (
    const role
    of [
      "builder",
      "implementation-pr",
    ]
  ) {
    writeFileSync(
      path.join(
        fixtureRoot,
        ".forge",
        "prompts",
        `${role}.md`,
      ),
      [
        `Role: ${role}`,
        "Task: {{TASK_ID}}",
        "Title: {{TASK_TITLE}}",
        "Repository: {{REPO_PATH}}",
        "Branch: {{BRANCH_NAME}}",
        "PR: {{PR_NUMBER}}",
        "",
      ].join("\n"),
    );
  }

  writeFileSync(
    path.join(
      fixtureRoot,
      "docs",
      "TASKS.md",
    ),
    [
      "# Tasks",
      "",
      "## Now",
      "",
      `- [ ] \`${taskId}\` — ${taskTitle} (\`ready_for_pr\`).`,
      "",
      "## Next",
      "",
      `- [ ] Prepare PR for \`${taskId}\`.`,
      "",
      "## Later",
      "",
      "- [ ] No later tasks.",
      "",
      "## Completed",
      "",
    ].join("\n"),
  );

  const init = spawnSync(
    "git",
    [
      "init",
      "-b",
      "task/TASK-0033-active-prompt",
    ],
    {
      cwd: fixtureRoot,
      encoding: "utf8",
    },
  );

  assert.equal(
    init.status,
    0,
    init.stderr,
  );

  try {
    return fn(
      fixtureRoot,
    );
  } finally {
    rmSync(
      fixtureRoot,
      {
        recursive: true,
        force: true,
      },
    );
  }
}

test("renderHelp includes the concise Rulden commands", () => {
  const help = renderHelp();

  assert.match(help, /rulden status/);
  assert.match(help, /rulden pr status/);
  assert.match(help, /rulden release status/);
  assert.match(help, /rulden smoke/);
  assert.match(help, /rulden verify/);
  assert.match(help, /rulden task new/);
  assert.match(help, /rulden artifact new/);
  assert.match(help, /rulden prompt ROLE \[TASK_ID\] \[PR_NUMBER\]/);
});

test("help exits successfully", () => {
  const result = runCli(["help"]);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Rulden CLI/);
  assert.equal(result.stderr, "");
});

test("unknown command exits non-zero", () => {
  const result = runCli(["does-not-exist"]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown command 'does-not-exist'/);
});


test("resolveCommand maps pr status to the caller-repository script", () => {
  assert.deepEqual(resolveCommand(["pr", "status"]), {
    kind: "repository-root-node-script",
    script: "pr-status.mjs",
    args: [],
  });
});

test("resolveCommand maps pr alias to the caller-repository script", () => {
  assert.deepEqual(resolveCommand(["pr"]), {
    kind: "repository-root-node-script",
    script: "pr-status.mjs",
    args: [],
  });
});

test("rulden pr status dispatches successfully", () => {
  const result = runCli(["pr", "status"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Rulden PR Status/);
  assert.equal(result.stderr, "");
});

test("resolveCommand maps release status to the Rulden release status script", () => {
  assert.deepEqual(resolveCommand(["release", "status", "--", "--tag", "v0.4.0"]), {
    kind: "node-script",
    script: "release-status.mjs",
    args: ["--tag", "v0.4.0"],
  });
});

test("rulden release status help dispatches successfully", () => {
  const result = runCli(["release", "status", "--help"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Rulden Release Status/);
  assert.equal(result.stderr, "");
});

test("resolveCommand maps status to the caller-repository script", () => {
  assert.deepEqual(resolveCommand(["status"]), {
    kind: "repository-root-node-script",
    script: "status.mjs",
    args: [],
  });
});

test("resolveCommand maps smoke to the existing workflow smoke script", () => {
  assert.deepEqual(resolveCommand(["smoke"]), {
    kind: "node-script",
    script: "workflow-smoke.mjs",
    args: [],
  });
});

test("resolveCommand maps verify to the existing package verify script", () => {
  assert.deepEqual(resolveCommand(["verify"]), {
    kind: "package-script",
    command: "pnpm",
    args: ["run", "verify"],
  });
});

test("resolveCommand maps task new and strips the optional separator", () => {
  assert.deepEqual(resolveCommand(["task", "new", "--", "--id", "TASK-1234", "--title", "Example"]), {
    kind: "node-script",
    script: "scaffold-task.mjs",
    args: ["--id", "TASK-1234", "--title", "Example"],
  });
});

test("resolveCommand maps task stage", () => {
  assert.deepEqual(resolveCommand(["task", "stage", "--id", "TASK-1234", "--stage", "planner"]), {
    kind: "node-script",
    script: "stage-task.mjs",
    args: ["--id", "TASK-1234", "--stage", "planner"],
  });
});

test("resolveCommand maps task complete", () => {
  assert.deepEqual(resolveCommand(["task", "complete", "--id", "TASK-1234"]), {
    kind: "node-script",
    script: "complete-task.mjs",
    args: ["--id", "TASK-1234"],
  });
});

test("resolveCommand maps artifact new", () => {
  assert.deepEqual(resolveCommand(["artifact", "new", "--type", "plan"]), {
    kind: "node-script",
    script: "scaffold-artifact.mjs",
    args: ["--type", "plan"],
  });
});

test("rulden status dispatches against the caller Git repository", () => {
  const result = runCli(["status"]);

  assert.equal(
    result.status,
    0,
    result.stderr,
  );

  assert.match(
    result.stdout,
    /Rulden Lifecycle Status/,
  );

  assert.equal(
    result.stdout.includes(
      `Repository: ${repoRoot}`,
    ),
    true,
  );
});


test("resolveCommand maps prompt to the existing prompt generator", () => {
  assert.deepEqual(resolveCommand(["prompt", "builder", "TASK-0032"]), {
    kind: "repository-node-script",
    script: "prompt.mjs",
    args: ["builder", "TASK-0032"],
  });
});

test("resolveCommand maps prompt and strips the optional separator", () => {
  assert.deepEqual(resolveCommand(["prompt", "--", "reviewer", "TASK-0032"]), {
    kind: "repository-node-script",
    script: "prompt.mjs",
    args: ["reviewer", "TASK-0032"],
  });
});

test("resolveCommand maps prompt help alias", () => {
  assert.deepEqual(resolveCommand(["prompt", "help"]), {
    kind: "repository-node-script",
    script: "prompt.mjs",
    args: ["--help"],
  });
});

test("resolveCommand keeps prompt PR shorthand arguments", () => {
  assert.deepEqual(resolveCommand(["prompt", "implementation-pr", "68"]), {
    kind: "repository-node-script",
    script: "prompt.mjs",
    args: ["implementation-pr", "68"],
  });
});

test("rulden prompt help delegates successfully", () => {
  const result = runCli(["prompt", "--help"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Rulden prompt generator/);
  assert.match(result.stdout, /Supported roles:/);
  assert.equal(result.stderr, "");
});

test("rulden prompt list delegates successfully", () => {
  const result = runCli(["prompt", "--list"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^planner$/m);
  assert.match(result.stdout, /^builder$/m);
  assert.match(result.stdout, /^completion-pr$/m);
  assert.equal(result.stderr, "");
});

test("rulden prompt renders explicit task without mutating the working tree", () => {
  const before = gitStatus();

  const result = runCli(["prompt", "builder", "TASK-0032"]);

  const after = gitStatus();

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-0032/);
  assert.equal(result.stderr, "");
  assert.equal(after, before, "rulden prompt must not modify repository state");
});

test("rulden prompt forwards explicit PR role arguments", () => {
  const result = runCli(["prompt", "implementation-pr", "TASK-0032", "68"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-0032/);
  assert.match(result.stdout, /68/);
  assert.equal(result.stderr, "");
});

test("rulden prompt reports delegated failures", () => {
  const result = runCli(["prompt", "unknown-role", "TASK-0032"]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown role/);
});


test(
  "rulden prompt resolves active task shorthand without mutating the working tree",
  () => {
    withActiveTaskBoard(
      (fixtureRoot) => {
        const before =
          gitStatus(
            fixtureRoot,
          );

        const result =
          runCli(
            [
              "prompt",
              "builder",
            ],
            {
              cwd:
                fixtureRoot,
            },
          );

        const after =
          gitStatus(
            fixtureRoot,
          );

        assert.equal(
          result.status,
          0,
          result.stderr,
        );

        assert.match(
          result.stdout,
          /TASK-0033/,
        );

        assert.match(
          result.stdout,
          new RegExp(
            fixtureRoot.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&",
            ),
          ),
        );

        assert.doesNotMatch(
          result.stdout,
          /TASK-0062/,
        );

        assert.equal(
          result.stderr,
          "",
        );

        assert.equal(
          after,
          before,
          "rulden prompt must not modify isolated fixture state",
        );
      },
    );
  },
);

test(
  "rulden prompt forwards active-task PR shorthand arguments",
  () => {
    withActiveTaskBoard(
      (fixtureRoot) => {
        const before =
          gitStatus(
            fixtureRoot,
          );

        const result =
          runCli(
            [
              "prompt",
              "implementation-pr",
              "68",
            ],
            {
              cwd:
                fixtureRoot,
            },
          );

        const after =
          gitStatus(
            fixtureRoot,
          );

        assert.equal(
          result.status,
          0,
          result.stderr,
        );

        assert.match(
          result.stdout,
          /TASK-0033/,
        );

        assert.match(
          result.stdout,
          /68/,
        );

        assert.match(
          result.stdout,
          new RegExp(
            fixtureRoot.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&",
            ),
          ),
        );

        assert.doesNotMatch(
          result.stdout,
          /TASK-0062/,
        );

        assert.equal(
          result.stderr,
          "",
        );

        assert.equal(
          after,
          before,
          "PR shorthand must not modify isolated fixture state",
        );
      },
    );
  },
);

test("renderHelp includes rulden next", () => {
  const help = renderHelp();

  assert.match(help, /rulden next/);
});

test("resolveCommand maps next to the caller-repository script", () => {
  assert.deepEqual(resolveCommand(["next"]), {
    kind: "repository-root-node-script",
    script: "next.mjs",
    args: [],
  });
});

test("rulden next dispatches successfully", () => {
  const result = runCli(["next"]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Rulden Next/);
  assert.match(result.stdout, /Next recommended action:/);
});

test("rulden next does not mutate the working tree", () => {
  const before = gitStatus();

  const result = runCli(["next"]);

  const after = gitStatus();

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.equal(after, before, "rulden next must not modify repository state");
});

test("resolveCommand maps pr watch to the Rulden PR checks watch script", () => {
  const resolved = resolveCommand(["pr", "watch", "--", "--pr", "89"]);

  assert.equal(resolved.kind, "node-script");
  assert.equal(resolved.script, "pr-watch.mjs");
  assert.deepEqual(resolved.args, ["--pr", "89"]);
});

test("rulden pr watch help dispatches successfully", () => {
  const result = runCli(["pr", "watch", "--help"]);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Rulden PR Checks Watch/);
});


test("renderHelp includes Rulden PR operator commands", () => {
  const help = renderHelp();

  assert.match(help, /rulden pr create-implementation -- --id TASK-XXXX/);
  assert.match(help, /rulden pr merge-implementation -- --pr 123/);
  assert.match(help, /rulden pr create-completion -- --id TASK-XXXX/);
  assert.match(help, /rulden pr merge-completion -- --pr 124/);
});

test("resolvePrOperatorCommand maps create-implementation to packaged Node", () => {
  const resolved = resolvePrOperatorCommand([
    "pr",
    "create-implementation",
    "--",
    "--id",
    "TASK-0045",
    "--title",
    "TASK-0045: Implementation",
  ]);

  assert.equal(
    resolved.command,
    process.execPath,
  );

  assert.match(
    resolved.args[0],
    /src\/implementation-pr\.mjs$/,
  );

  assert.deepEqual(
    resolved.args.slice(1),
    [
      "--id",
      "TASK-0045",
      "--title",
      "TASK-0045: Implementation",
    ],
  );

  assert.doesNotMatch(
    resolved.args.join(" "),
    /scripts\/operator/,
  );
});


test("resolvePrOperatorCommand accepts the documented implementation branch and repository root", () => {
  const resolved = resolvePrOperatorCommand([
    "pr",
    "create-implementation",
    "--repo-root",
    "/tmp/consumer",
    "--id",
    "TASK-0045",
    "--title",
    "TASK-0045: Implementation",
    "--branch",
    "task/TASK-0045-example",
  ]);

  assert.match(
    resolved.args[0],
    /src\/implementation-pr\.mjs$/,
  );

  assert.deepEqual(
    resolved.args.slice(1),
    [
      "--repo-root",
      "/tmp/consumer",
      "--id",
      "TASK-0045",
      "--title",
      "TASK-0045: Implementation",
      "--branch",
      "task/TASK-0045-example",
    ],
  );
});

test("resolvePrOperatorCommand normalizes equals-form implementation arguments without a separator", () => {
  const resolved = resolvePrOperatorCommand([
    "pr",
    "create-implementation",
    "--repo-root=/tmp/consumer",
    "--id=TASK-0045",
    "--title=TASK-0045: Implementation",
    "--branch=task/TASK-0045-example",
  ]);

  assert.deepEqual(
    resolved.args.slice(1),
    [
      "--repo-root",
      "/tmp/consumer",
      "--id",
      "TASK-0045",
      "--title",
      "TASK-0045: Implementation",
      "--branch",
      "task/TASK-0045-example",
    ],
  );
});

test("resolvePrOperatorCommand maps merge-implementation to packaged Node", () => {
  const resolved = resolvePrOperatorCommand([
    "pr",
    "merge-implementation",
    "--",
    "--pr",
    "94",
    "--id",
    "TASK-0045",
    "--branch",
    "task/TASK-0045-pr-operator-commands",
  ]);

  assert.equal(
    resolved.command,
    process.execPath,
  );

  assert.match(
    resolved.args[0],
    /src\/merge-pr\.mjs$/,
  );

  assert.deepEqual(
    resolved.args.slice(1),
    [
      "--kind",
      "implementation",
      "--pr",
      "94",
      "--id",
      "TASK-0045",
      "--branch",
      "task/TASK-0045-pr-operator-commands",
    ],
  );

  assert.doesNotMatch(
    resolved.args.join(" "),
    /scripts\/operator/,
  );
});

test("resolvePrOperatorCommand maps create-completion through the shared PR contract", () => {
  const withSeparator = resolvePrOperatorCommand([
    "pr",
    "create-completion",
    "--",
    "--id",
    "TASK-0045",
    "--branch",
    "chore/complete-TASK-0045",
  ]);

  const withoutSeparator = resolvePrOperatorCommand([
    "pr",
    "create-completion",
    "--id=TASK-0045",
    "--branch=chore/complete-TASK-0045",
  ]);

  for (const resolved of [
    withSeparator,
    withoutSeparator,
  ]) {
    assert.equal(
      resolved.command,
      process.execPath,
    );

    assert.match(
      resolved.args[0],
      /src\/completion-pr\.mjs$/,
    );

    assert.deepEqual(
      resolved.args.slice(1),
      [
        "--id",
        "TASK-0045",
        "--branch",
        "chore/complete-TASK-0045",
      ],
    );
  }
});

test("rulden pr create-completion help uses the packaged runtime", () => {
  const result = runCli([
    "pr",
    "create-completion",
    "--help",
  ]);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Rulden Completion PR/);
});

test("resolvePrOperatorCommand maps merge-completion to packaged Node", () => {
  const resolved = resolvePrOperatorCommand([
    "pr",
    "merge-completion",
    "--",
    "--pr",
    "95",
    "--id",
    "TASK-0045",
    "--branch",
    "chore/complete-TASK-0045",
  ]);

  assert.equal(
    resolved.command,
    process.execPath,
  );

  assert.match(
    resolved.args[0],
    /src\/merge-pr\.mjs$/,
  );

  assert.deepEqual(
    resolved.args.slice(1),
    [
      "--kind",
      "completion",
      "--pr",
      "95",
      "--id",
      "TASK-0045",
      "--branch",
      "chore/complete-TASK-0045",
    ],
  );

  assert.doesNotMatch(
    resolved.args.join(" "),
    /scripts\/operator/,
  );
});

test("corrected PR route help executes packaged modules", () => {
  const cases = [
    {
      args: [
        "pr",
        "create-implementation",
        "--help",
      ],
      expected:
        /Rulden Implementation PR/,
    },
    {
      args: [
        "pr",
        "merge-implementation",
        "--help",
      ],
      expected:
        /Rulden PR Merge/,
    },
    {
      args: [
        "pr",
        "merge-completion",
        "--help",
      ],
      expected:
        /Rulden PR Merge/,
    },
  ];

  for (
    const {
      args,
      expected,
    }
    of cases
  ) {
    const result = runCli(args);

    assert.equal(
      result.status,
      0,
      result.stderr,
    );

    assert.match(
      result.stdout,
      expected,
    );

    assert.doesNotMatch(
      `${result.stdout}${result.stderr}`,
      /scripts[\\/]operator/,
    );
  }
});

test("resolvePrOperatorCommand returns null for non-operator PR commands", () => {
  assert.equal(resolvePrOperatorCommand(["pr", "status"]), null);
  assert.equal(resolvePrOperatorCommand(["pr", "watch", "--", "--pr", "95"]), null);
});

test("resolvePrOperatorCommand rejects missing required flags", () => {
  assert.throws(
    () => resolvePrOperatorCommand(["pr", "create-implementation", "--", "--id", "TASK-0045"]),
    /Missing required --title argument/,
  );
});

test("packaged create-completion rejects unknown flags", () => {
  const result = runCli([
    "pr",
    "create-completion",
    "--",
    "--id",
    "TASK-0045",
    "--branch",
    "chore/complete-TASK-0045",
    "--bad",
    "y",
  ]);

  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /Unknown argument: --bad/,
  );
});

test("runPrOperatorCommand preserves the caller working directory", () => {
  let observed = null;

  const exitCode = runPrOperatorCommand(
    {
      command: process.execPath,
      args: [
        "-e",
        "process.exit(0)",
      ],
    },
    {
      spawnSync(
        command,
        args,
        options,
      ) {
        observed = {
          command,
          args,
          options,
        };

        return {
          status: 0,
        };
      },
    },
  );

  assert.equal(exitCode, 0);
  assert.equal(
    observed.command,
    process.execPath,
  );

  assert.deepEqual(
    observed.args,
    [
      "-e",
      "process.exit(0)",
    ],
  );

  assert.equal(
    observed.options.cwd,
    process.cwd(),
  );
});

test("renderHelp includes Rulden run operator commands", () => {
  assert.match(renderHelp(), /rulden run inspect -- --id TASK-XXXX/);
  assert.match(renderHelp(), /rulden run verify -- --id TASK-XXXX/);
});

test("resolveCommand maps run inspect to the operator runner script", () => {
  assert.deepEqual(resolveCommand(["run", "inspect", "--", "--id", "TASK-0050"]), {
    kind: "node-script",
    script: "operator-runner.mjs",
    args: ["inspect", "--", "--id", "TASK-0050"],
  });
});

test("resolveCommand maps run verify to the operator runner script", () => {
  assert.deepEqual(resolveCommand(["run", "verify", "--", "--id", "TASK-0050"]), {
    kind: "node-script",
    script: "operator-runner.mjs",
    args: ["verify", "--", "--id", "TASK-0050"],
  });
});

test("renderHelp includes artifact finalize", () => {
  const help = renderHelp();

  assert.match(help, /rulden artifact finalize/);
  assert.match(help, /--attempt 1/);
});

test("resolveCommand maps artifact finalize", () => {
  assert.deepEqual(
    resolveCommand([
      "artifact",
      "finalize",
      "--",
      "--id",
      "TASK-1234",
      "--type",
      "plan",
      "--attempt",
      "1",
      "--body-file",
      "body.md",
    ]),
    {
      kind: "node-script",
      script: "finalize-artifact.mjs",
      args: [
        "--id",
        "TASK-1234",
        "--type",
        "plan",
        "--attempt",
        "1",
        "--body-file",
        "body.md",
      ],
    },
  );
});

test("rulden artifact finalize help dispatches successfully", () => {
  const result = runCli([
    "artifact",
    "finalize",
    "--help",
  ]);

  assert.equal(result.status, 0, result.stderr);
  assert.match(
    result.stdout,
    /Rulden Artifact Finalize/,
  );
  assert.equal(result.stderr, "");
});


test("renderHelp documents version and canonical artifact selectors", () => {
  const help = renderHelp();

  assert.match(help, /rulden --version/);
  assert.match(
    help,
    /plan, build-report, test-report, review-report/,
  );
});

test("resolveCommand maps version flags to version output", () => {
  assert.deepEqual(resolveCommand(["--version"]), {
    kind: "version",
  });

  assert.deepEqual(resolveCommand(["-v"]), {
    kind: "version",
  });
});

test("rulden version flags exit successfully", () => {
  for (const flag of ["--version", "-v"]) {
    const result = runCli([flag]);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "0.7.0-beta.1\n");
    assert.equal(result.stderr, "");
  }
});


test("renderHelp includes canonical repository validation", () => {
  assert.match(
    renderHelp(),
    /rulden validate \[REPOSITORY\]/,
  );
});

test("resolveCommand maps validate to the canonical validator", () => {
  assert.deepEqual(
    resolveCommand([
      "validate",
      "/tmp/rulden-consumer",
    ]),
    {
      kind: "node-script",
      script: "validate.mjs",
      args: ["/tmp/rulden-consumer"],
    },
  );
});


test("CLI executes through an installed-style symlink", async () => {
  const {
    mkdtemp,
    rm,
    symlink,
  } = await import("node:fs/promises");

  const {
    tmpdir,
  } = await import("node:os");

  const fixtureRoot = await mkdtemp(
    path.join(
      tmpdir(),
      "forge-cli-symlink-",
    ),
  );

  const linkedCli = path.join(
    fixtureRoot,
    "rulden",
  );

  try {
    await symlink(
      cliPath,
      linkedCli,
    );

    const result = spawnSync(
      linkedCli,
      [
        "--help",
      ],
      {
        cwd: packageRoot,
        encoding: "utf8",
        shell: false,
      },
    );

    assert.equal(
      result.status,
      0,
      result.stderr,
    );

    assert.match(
      result.stdout,
      /Rulden CLI/,
    );

    assert.equal(
      result.stderr,
      "",
    );
  } finally {
    await rm(
      fixtureRoot,
      {
        recursive: true,
        force: true,
      },
    );
  }
});
