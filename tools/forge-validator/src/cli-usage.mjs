export const CLI_EXIT_SUCCESS = 0;
export const CLI_EXIT_FAILURE = 1;

export function stripOptionalSeparator(argv = []) {
  return argv[0] === "--"
    ? argv.slice(1)
    : [...argv];
}

export function isExplicitHelp(argv = []) {
  const args = stripOptionalSeparator(argv);

  return (
    args.length === 1
    && (
      args[0] === "--help"
      || args[0] === "-h"
    )
  );
}

export function ensureTrailingNewline(value) {
  const text = String(value);

  return text.endsWith("\n")
    ? text
    : `${text}\n`;
}

export function writeHelp(
  help,
  stdout = process.stdout,
) {
  stdout.write(
    ensureTrailingNewline(help),
  );

  return CLI_EXIT_SUCCESS;
}

export function missingRequiredArgument(flag) {
  return `Missing required ${flag} argument.`;
}
