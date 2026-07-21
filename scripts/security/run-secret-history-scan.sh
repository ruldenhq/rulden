#!/usr/bin/env bash
set -Eeuo pipefail

GITLEAKS_VERSION=8.30.1
GITLEAKS_ARCHIVE=gitleaks_8.30.1_linux_x64.tar.gz
GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
GITLEAKS_URL=https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz

SOURCE=.
CI_MODE=0
TMP_DIR=
REPORT=
SCANNER_LOG=
SAFE_METADATA=

usage() {
  cat <<'USAGE'
Usage:
  bash scripts/security/run-secret-history-scan.sh [--repo PATH] [--ci]

Exit codes:
  0   complete reachable history scanned with zero findings
  42  one or more redacted findings detected
  2   scanner, integrity, environment, or report-processing failure
USAGE
}

fail_closed() {
  printf 'security_scan_state=error\n' >&2
  printf 'security_scan_error=%s\n' "$1" >&2
  exit 2
}

cleanup() {
  [[ -z "${TMP_DIR:-}" ]] || rm -rf -- "$TMP_DIR"
}

trap cleanup EXIT

while [[ $# -gt 0 ]]; do
  case "$1" in
    --repo)
      [[ $# -ge 2 ]] || fail_closed "missing value for --repo"
      SOURCE=$2
      shift 2
      ;;
    --ci)
      CI_MODE=1
      shift
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      fail_closed "unknown argument: $1"
      ;;
  esac
done

for command_name in git curl tar sha256sum node awk grep sed head wc tr rm uname mktemp chmod; do
  command -v "$command_name" >/dev/null 2>&1 ||
    fail_closed "missing required command: $command_name"
done

[[ "$(uname -s)" == "Linux" ]] ||
  fail_closed "supported local runner platform is Linux"

[[ "$(uname -m)" == "x86_64" ]] ||
  fail_closed "supported local runner architecture is x86_64"

REPO=$(
  git -C "$SOURCE" rev-parse --show-toplevel 2>/dev/null
) || fail_closed "target is not a Git repository"

[[ -f "$REPO/.gitleaks.toml" ]] ||
  fail_closed "repository-owned .gitleaks.toml is missing"

SHALLOW=$(
  git -C "$REPO" rev-parse --is-shallow-repository 2>/dev/null
) || fail_closed "cannot determine shallow-repository state"

[[ "$SHALLOW" == "false" ]] ||
  fail_closed "full-history scan refuses a shallow clone"

REF_COUNT=$(
  git -C "$REPO" for-each-ref \
    --format='%(refname)' \
    refs/heads refs/remotes refs/tags |
    wc -l |
    tr -d '[:space:]'
)

[[ "$REF_COUNT" =~ ^[0-9]+$ && "$REF_COUNT" -gt 0 ]] ||
  fail_closed "no reachable branch, remote, or tag refs were found"

TMP_DIR=$(mktemp -d /tmp/project-forge-gitleaks.XXXXXX)
ARCHIVE=$TMP_DIR/$GITLEAKS_ARCHIVE
BIN=$TMP_DIR/gitleaks
REPORT=$TMP_DIR/report.json
SCANNER_LOG=$TMP_DIR/scanner.log
SAFE_METADATA=$TMP_DIR/safe-metadata.txt

curl \
  --fail \
  --location \
  --silent \
  --show-error \
  --proto '=https' \
  --tlsv1.2 \
  --retry 2 \
  --retry-all-errors \
  --output "$ARCHIVE" \
  "$GITLEAKS_URL" ||
  fail_closed "official Gitleaks archive download failed"

ACTUAL_SHA=$(sha256sum "$ARCHIVE" | awk '{ print $1 }')

[[ "$ACTUAL_SHA" == "$GITLEAKS_SHA256" ]] ||
  fail_closed "Gitleaks archive checksum mismatch"

tar -xzf "$ARCHIVE" -C "$TMP_DIR" gitleaks ||
  fail_closed "Gitleaks archive extraction failed"

chmod +x "$BIN"

VERSION_OUTPUT=$("$BIN" version 2>/dev/null | tr -d '\r') ||
  fail_closed "Gitleaks version command failed"

grep -Fq -- "$GITLEAKS_VERSION" <<< "$VERSION_OUTPUT" ||
  fail_closed "Gitleaks binary version mismatch"

set +e
"$BIN" git \
  --config "$REPO/.gitleaks.toml" \
  --log-opts="--all" \
  --redact=100 \
  --no-banner \
  --no-color \
  --log-level error \
  --report-format json \
  --report-path "$REPORT" \
  --exit-code 42 \
  "$REPO" \
  >"$SCANNER_LOG" 2>&1
SCAN_RC=$?
set -e

[[ -f "$REPORT" ]] || printf '[]\n' > "$REPORT"

node - "$REPORT" > "$SAFE_METADATA" <<'NODE'
const fs = require('node:fs');

const reportPath = process.argv[2];
let rows;

try {
  rows = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
} catch {
  process.exit(2);
}

if (!Array.isArray(rows)) {
  process.exit(2);
}

const sanitize = (value) =>
  String(value ?? '').replace(/[\u0000-\u001f\u007f|]/g, '?');

const safeRows = rows.map((row) => ({
  rule_id: sanitize(row?.RuleID),
  file: sanitize(row?.File),
  start_line: Number(row?.StartLine ?? 0),
  commit: sanitize(row?.Commit),
  fingerprint: sanitize(row?.Fingerprint),
}));

safeRows.sort((left, right) =>
  JSON.stringify(left).localeCompare(JSON.stringify(right)),
);

console.log(`finding_count=${safeRows.length}`);

for (const [index, row] of safeRows.entries()) {
  console.log(
    [
      `finding_${String(index + 1).padStart(3, '0')}`,
      `rule=${row.rule_id}`,
      `file=${row.file}`,
      `line=${row.start_line}`,
      `commit=${row.commit}`,
      `fingerprint=${row.fingerprint}`,
    ].join('|'),
  );
}
NODE
PARSE_RC=$?

[[ "$PARSE_RC" == "0" ]] ||
  fail_closed "Gitleaks JSON report could not be safely reduced"

FINDING_COUNT=$(
  sed -n 's/^finding_count=//p' "$SAFE_METADATA" |
    head -1
)

[[ "$FINDING_COUNT" =~ ^[0-9]+$ ]] ||
  fail_closed "safe finding count is invalid"

REPORT_SHA=$(sha256sum "$REPORT" | awk '{ print $1 }')
SCANNER_LOG_SHA=$(sha256sum "$SCANNER_LOG" | awk '{ print $1 }')

printf 'security_scan=gitleaks\n'
printf 'scanner_version=%s\n' "$GITLEAKS_VERSION"
printf 'archive_sha256=%s\n' "$ACTUAL_SHA"
printf 'repository=%s\n' "$REPO"
printf 'revision=%s\n' "$(git -C "$REPO" rev-parse HEAD)"
printf 'history_scope=all_reachable_refs\n'
printf 'ref_count=%s\n' "$REF_COUNT"
printf 'shallow_repository=false\n'
printf 'redaction=100_percent\n'
printf 'report_sha256=%s\n' "$REPORT_SHA"
printf 'raw_report_persisted=no\n'
printf 'raw_scanner_log_persisted=no\n'
printf 'ci_mode=%s\n' "$CI_MODE"

case "$SCAN_RC" in
  0)
    [[ "$FINDING_COUNT" == "0" ]] ||
      fail_closed "scanner returned success with a non-empty report"
    printf 'classification=CLEAN\n'
    printf 'finding_count=0\n'
    printf 'scanner_exit_code=0\n'
    exit 0
    ;;
  42)
    [[ "$FINDING_COUNT" -gt 0 ]] ||
      fail_closed "scanner returned finding status with an empty report"
    printf 'classification=FINDINGS\n'
    cat "$SAFE_METADATA"
    printf 'scanner_exit_code=42\n'
    exit 42
    ;;
  *)
    printf 'classification=SCANNER_ERROR\n' >&2
    printf 'scanner_exit_code=%s\n' "$SCAN_RC" >&2
    printf 'scanner_log_sha256=%s\n' "$SCANNER_LOG_SHA" >&2
    printf 'scanner_log_persisted=no\n' >&2
    exit 2
    ;;
esac
