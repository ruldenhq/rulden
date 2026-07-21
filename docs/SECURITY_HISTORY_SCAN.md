# Security and Git-history scanning

Status: independent full-history control implemented by TASK-0065
Scanner: Gitleaks 8.30.1
Repository visibility: unchanged and private
History rewrite: not performed

## Control objective

Project Forge must detect likely credentials in complete reachable Git history
before public launch and on every pull request to `main`.

This control supplements repository review. It does not prove that no secret
exists, replace credential rotation, or authorize a visibility change.

## Pinned supply-chain inputs

- Gitleaks release: `v8.30.1`;
- Linux x64 archive:
  `gitleaks_8.30.1_linux_x64.tar.gz`;
- archive SHA-256:
  `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`;
- checkout action:
  `actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5`
  (`v4.3.1`).

Floating scanner tags, floating action tags, unverified downloads, and
consumer-provided scanner binaries are not accepted by this control.

## Local command

From any clean, non-shallow clone:

```bash
bash scripts/security/run-secret-history-scan.sh
```

An explicit repository may be supplied:

```bash
bash scripts/security/run-secret-history-scan.sh --repo /path/to/repository
```

The local runner:

- verifies Linux x64 support;
- downloads the official pinned archive over HTTPS;
- verifies the exact SHA-256 before extraction;
- refuses shallow repositories;
- scans all reachable branch, remote, and tag refs with
  `--log-opts="--all"`;
- uses repository-owned `.gitleaks.toml`;
- requests 100 percent redaction;
- deletes raw report and scanner log material;
- emits only redacted finding metadata.

## Exit contract

| Exit | Meaning |
| --- | --- |
| `0` | Complete reachable history scanned with zero findings. |
| `42` | One or more findings were detected; only safe metadata is printed. |
| `2` | Scanner, integrity, environment, or report processing failed closed. |

Missing tools, checksum mismatch, shallow history, malformed output, and
scanner errors are never treated as a clean result.

## CI contract

`.github/workflows/security-history-scan.yml` runs on:

- pull requests targeting `main`;
- pushes to `main`.

The workflow uses:

- `permissions: contents: read`;
- complete checkout with `fetch-depth: 0`;
- `persist-credentials: false`;
- one immutable checkout action SHA;
- the same repository-owned local runner.

Raw Gitleaks JSON and scanner logs are not uploaded as artifacts.

## Configuration policy

`.gitleaks.toml` extends Gitleaks defaults.

TASK-0065 adds no allowlist, ignored commit, ignored path, disabled rule, or
baseline suppression because the independent prescan returned zero findings.

Any future exception must identify one exact false positive, document evidence,
and receive normal Planner, Tester, and Reviewer scrutiny.

## Read-only prescan

- revision:
  `b9af83423cc88db4bdcb3f5da61b983ad5182b87`;
- scanner: Gitleaks `8.30.1`;
- scope: all reachable refs;
- classification: `CLEAN`;
- findings: `0`;
- local safe summary:
  `/home/remem/TASK-0065-prescan-20260721T202957Z.txt`;
- summary SHA-256:
  `8425240d0ec606146f8f53708ddf6c623d7241c0a5fab28dd14420e4a489a2fd`.

The summary is outside the repository. Raw scanner output was deleted.

## Confirmed-secret protocol

When a credible finding appears:

1. do not print, paste, or commit the secret value;
2. preserve only rule ID, path, line, commit, and fingerprint when safe;
3. treat the gate as blocked;
4. determine whether the credential is still active;
5. rotate or revoke it through an explicitly authorized process;
6. define a separate task before any Git-history rewrite or force push;
7. repeat the complete-history scan after remediation.

## Evidence boundary

A clean Gitleaks result closes the independent scanner requirement identified by
TASK-0064.

It does not close licensing, ownership, naming, npm publication,
cross-platform consumer, repository-governance, ForgePilot, public-visibility,
or public-beta gates.

## Exact implementation baseline

- scanned revision:
  `25c17c95499cd87f3574877bc5ac1989b0a948df`;
- classification: `CLEAN`;
- findings: `0`;
- safe summary:
  `/home/remem/TASK-0065-builder-baseline-25c17c95499cd87f3574877bc5ac1989b0a948df.txt`;
- summary SHA-256:
  `6a88a0805e97fa64ff28245acd6ed8f1cd9de6d5bc239c1523940dad02b13e2c`.

This baseline was produced after the security runner, workflow, configuration,
tests, and documentation were committed. Raw Gitleaks output was deleted.
