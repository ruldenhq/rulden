import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  dirname,
  resolve,
} from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(
  dirname(
    fileURLToPath(import.meta.url),
  ),
  "../../..",
);

function readRepoFile(relativePath) {
  return readFileSync(
    resolve(
      repoRoot,
      relativePath,
    ),
    "utf8",
  );
}

function executableShellLines(source) {
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) => (
        line.length > 0
        && !line.startsWith("#")
      ),
    )
    .join("\n");
}

const adapters = [
  {
    path:
      "scripts/operator/create-implementation-pr.sh",
    runtime:
      "implementation-pr.mjs",
    required:
      [
        '--repo-root "$PWD"',
        '--id "$TASK_ID"',
        '--title "$PR_TITLE"',
      ],
  },
  {
    path:
      "scripts/operator/merge-implementation-pr.sh",
    runtime:
      "merge-pr.mjs",
    required:
      [
        "--kind implementation",
        '--pr "$PR_NUMBER"',
        '--id "$TASK_ID"',
        '--branch "$BRANCH_NAME"',
      ],
  },
  {
    path:
      "scripts/operator/merge-completion-pr.sh",
    runtime:
      "merge-pr.mjs",
    required:
      [
        "--kind completion",
        '--pr "$PR_NUMBER"',
        '--id "$TASK_ID"',
        '--branch "$BRANCH_NAME"',
      ],
  },
];

test(
  "operator library resolves packaged runtime modules",
  () => {
    const library = readRepoFile(
      "scripts/operator/lib.sh",
    );

    assert.match(
      library,
      /forge_runtime_module\(\)/,
    );

    assert.match(
      library,
      /FORGE_RUNTIME_ROOT/,
    );

    assert.match(
      library,
      /npm_package_json/,
    );

    assert.match(
      library,
      /INIT_CWD/,
    );
  },
);

test(
  "PR compatibility scripts are thin packaged-runtime adapters",
  () => {
    for (
      const adapter
      of adapters
    ) {
      const source = readRepoFile(
        adapter.path,
      );

      const executable =
        executableShellLines(
          source,
        );

      assert.match(
        source,
        /Preferred Rulden command:/,
      );

      assert.match(
        source,
        /Compatibility script:/,
      );

      assert.match(
        source,
        new RegExp(
          adapter.runtime
            .replace(
              ".",
              "\\.",
            ),
        ),
      );

      assert.match(
        executable,
        /exec node "\$RUNTIME"/,
      );

      for (
        const required
        of adapter.required
      ) {
        assert.equal(
          executable.includes(required),
          true,
          `${adapter.path} must forward ${required}`,
        );
      }
    }
  },
);

test(
  "thin PR adapters do not duplicate operator mutation logic",
  () => {
    for (
      const adapter
      of adapters
    ) {
      const executable =
        executableShellLines(
          readRepoFile(
            adapter.path,
          ),
        );

      for (
        const forbidden
        of [
          "forge_run_compact_verify",
          "forge_run_verify_summary",
          "gh pr create",
          "gh pr merge",
          "gh pr checks",
          "git push",
          "git switch",
          "git merge",
          "git fetch",
          "git commit",
          "git reset",
          "git rebase",
        ]
      ) {
        assert.equal(
          executable.includes(
            forbidden,
          ),
          false,
          `${adapter.path} duplicates ${forbidden}`,
        );
      }
    }
  },
);

test(
  "prompt compatibility script delegates to prompt.mjs",
  () => {
    const source = readRepoFile(
      "scripts/operator/prompt.sh",
    );

    const executable =
      executableShellLines(
        source,
      );

    assert.match(
      source,
      /Preferred Rulden command:/,
    );

    assert.match(
      source,
      /Compatibility script:/,
    );

    assert.match(
      source,
      /prompt\.mjs/,
    );

    assert.match(
      executable,
      /exec node "\$RUNTIME" "\$@"/,
    );

    assert.doesNotMatch(
      executable,
      /python3|sed -n|re\.findall/,
    );
  },
);

test(
  "compatibility scripts never execute a full validator command directly",
  () => {
    for (
      const scriptPath
      of [
        ...adapters.map(
          ({ path }) => path,
        ),
        "scripts/operator/prompt.sh",
      ]
    ) {
      const source = readRepoFile(
        scriptPath,
      );

      assert.doesNotMatch(
        source,
        /pnpm -C tools\/forge-validator verify/,
      );
    }
  },
);

test(
  "legacy compact verification remains centralized in operator lib",
  () => {
    const library = readRepoFile(
      "scripts/operator/lib.sh",
    );

    const matches =
      library.match(
        /pnpm -C tools\/forge-validator verify/g,
      )
      ?? [];

    assert.equal(
      matches.length,
      1,
    );
  },
);

test(
  "create-completion compatibility adapter remains unchanged and thin",
  () => {
    const source = readRepoFile(
      "scripts/operator/create-completion-pr.sh",
    );

    assert.match(
      source,
      /exec node tools\/forge-validator\/src\/completion-pr\.mjs/,
    );

    assert.match(
      source,
      /--repo-root "\$PWD"/,
    );

    assert.doesNotMatch(
      source,
      /gh pr create|git push|git commit/,
    );
  },
);

test(
  "corrected compatibility scripts expose exactly one runtime exec",
  () => {
    const scriptPaths = [
      ...adapters.map(
        ({ path }) => path,
      ),
      "scripts/operator/prompt.sh",
    ];

    for (
      const scriptPath
      of scriptPaths
    ) {
      const executable =
        executableShellLines(
          readRepoFile(
            scriptPath,
          ),
        );

      const runtimeExecs =
        executable.match(
          /exec node "\$RUNTIME"/g,
        )
        ?? [];

      assert.equal(
        runtimeExecs.length,
        1,
        `${scriptPath} must delegate exactly once`,
      );
    }
  },
);
