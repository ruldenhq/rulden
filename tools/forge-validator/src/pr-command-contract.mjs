import {
  parseStrictFlags,
  stripOptionalSeparator,
} from "./operator-command.mjs";

const definitions = Object.freeze({
  "create-implementation": Object.freeze({
    command: "create-implementation",
    script: "implementation-pr.mjs",
    prefixArgs: Object.freeze([]),
    valueFlags: Object.freeze([
      "--repo-root",
      "--id",
      "--title",
      "--branch",
    ]),
    requiredFlags: Object.freeze([
      "--id",
      "--title",
    ]),
  }),

  "create-completion": Object.freeze({
    command: "create-completion",
    script: "completion-pr.mjs",
    prefixArgs: Object.freeze([]),
    valueFlags: Object.freeze([
      "--repo-root",
      "--id",
      "--branch",
    ]),
    requiredFlags: Object.freeze([
      "--id",
    ]),
  }),

  "merge-implementation": Object.freeze({
    command: "merge-implementation",
    script: "merge-pr.mjs",
    prefixArgs: Object.freeze([
      "--kind",
      "implementation",
    ]),
    valueFlags: Object.freeze([
      "--repo-root",
      "--pr",
      "--id",
      "--branch",
    ]),
    requiredFlags: Object.freeze([
      "--pr",
      "--id",
      "--branch",
    ]),
  }),

  "merge-completion": Object.freeze({
    command: "merge-completion",
    script: "merge-pr.mjs",
    prefixArgs: Object.freeze([
      "--kind",
      "completion",
    ]),
    valueFlags: Object.freeze([
      "--repo-root",
      "--pr",
      "--id",
      "--branch",
    ]),
    requiredFlags: Object.freeze([
      "--pr",
      "--id",
      "--branch",
    ]),
  }),
});

export const PR_OPERATOR_COMMANDS = Object.freeze(
  Object.keys(definitions),
);

export function getPrOperatorContract(command) {
  return definitions[command] ?? null;
}

function normalizedFlagArguments(contract, parsed) {
  const args = [];

  for (const flag of contract.valueFlags) {
    const key = flag.slice(2);

    if (!Object.hasOwn(parsed, key)) {
      continue;
    }

    args.push(
      flag,
      parsed[key],
    );
  }

  return args;
}

export function resolvePrOperatorInvocation(
  command,
  rawArgs,
) {
  const contract = getPrOperatorContract(command);

  if (!contract) {
    return null;
  }

  const args = stripOptionalSeparator(rawArgs);

  if (
    args.length === 1
    && [
      "--help",
      "-h",
    ].includes(args[0])
  ) {
    return {
      ...contract,
      prefixArgs: [],
      args: [
        args[0],
      ],
    };
  }

  const parsed = parseStrictFlags(
    args,
    {
      valueFlags: contract.valueFlags,
    },
  );

  for (const flag of contract.requiredFlags) {
    const key = flag.slice(2);

    if (!Object.hasOwn(parsed, key)) {
      throw new Error(
        `Missing required ${flag} argument.`,
      );
    }
  }

  return {
    ...contract,
    args: normalizedFlagArguments(
      contract,
      parsed,
    ),
  };
}

function quoteCommandValue(value) {
  const text = String(value);

  if (/^[A-Za-z0-9_./:@+-]+$/.test(text)) {
    return text;
  }

  return `"${text
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\$/g, "\\$")
    .replace(/`/g, "\\`")}"`;
}

export function renderPrOperatorCommand(
  command,
  values = {},
  options = {},
) {
  const contract = getPrOperatorContract(command);

  if (!contract) {
    throw new Error(
      `Unknown PR operator command: ${command}`,
    );
  }

  for (const flag of contract.requiredFlags) {
    const key = flag.slice(2);
    const value = values[key];

    if (
      value === undefined
      || value === null
      || String(value).length === 0
    ) {
      throw new Error(
        `Missing required ${flag} argument.`,
      );
    }
  }

  const renderedFlags = [];

  for (const flag of contract.valueFlags) {
    const key = flag.slice(2);

    if (
      !Object.hasOwn(values, key)
      || values[key] === undefined
      || values[key] === null
    ) {
      continue;
    }

    renderedFlags.push(
      `${flag} ${quoteCommandValue(values[key])}`,
    );
  }

  const separator =
    options.separator === false
      ? ""
      : " --";

  const suffix = renderedFlags.length > 0
    ? ` ${renderedFlags.join(" ")}`
    : "";

  return `rulden pr ${command}${separator}${suffix}`;
}
