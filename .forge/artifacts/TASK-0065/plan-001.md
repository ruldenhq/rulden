---
schema_version: 1
task_id: TASK-0065
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0065 Plan

## Outcome

READY_FOR_APPROVAL

## Objective

Close the independent public-launch secret and Git-history scanning gate with a
reproducible, fail-closed local and CI control.

The task must produce evidence strong enough to distinguish:

- a clean full-history scan;
- a scanner or environment failure;
- a likely false positive requiring narrow review;
- a confirmed secret requiring a separate credential and history-remediation
  task.

No secret value may enter tracked files, lifecycle artifacts, terminal
summaries, CI summaries, or pull-request output.

## Baseline

- TASK-0064 concluded that no confirmed secret was found by manual evidence.
- GitHub secret scanning was unavailable or disabled for the private
  repository.
- An independent Gitleaks-class full-history result was absent.
- The public launch therefore remains blocked on security and history
  clearance.
- TASK-0065 starts from main commit
  `f5f5c572cd7d3a69a589a055c007d8082a6629e9`.

## Implementation sequence

### 1. Inspect and select the scanner contract

- Inspect existing workflow conventions and least-privilege patterns.
- Verify the current official upstream scanner release and CI integration.
- Record the selected scanner version, action commit, binary checksum, or image
  digest from primary upstream sources.
- Reject floating tags such as `main`, `latest`, or an unpinned major tag.

### 2. Define repository-owned configuration

Create `.gitleaks.toml` with:

- explicit scan scope;
- deterministic rule behavior;
- narrow allowlist entries only when backed by reviewed evidence;
- comments explaining every exception;
- no global rule disablement;
- no blanket path, commit, or repository exclusions.

### 3. Add a reproducible local runner

Create `scripts/security/run-secret-history-scan.sh` that:

- resolves the repository root independently of caller working directory;
- verifies required tools or a verified scanner artifact;
- scans complete reachable Git history rather than only the worktree;
- fails closed for missing tools, malformed output, scan errors, or findings;
- emits redacted metadata only;
- never uses shell tracing around scanner output;
- returns stable exit classes documented for operators and CI.

### 4. Add the CI gate

Create `.github/workflows/security-history-scan.yml` that:

- runs on pull requests targeting main and pushes to main;
- uses `permissions: contents: read`;
- checks out complete history with `fetch-depth: 0`;
- pins checkout and scanner integrations immutably;
- invokes the same repository-owned scanner contract;
- does not upload raw finding payloads containing secret material;
- fails the workflow on scanner errors or findings.

### 5. Add contract tests

Create
`tools/forge-validator/test/security-history-scan.test.mjs` with focused static
and execution-contract coverage for:

- workflow triggers;
- least-privilege permissions;
- complete-history checkout;
- immutable third-party pins;
- shared local and CI command path;
- fail-closed runner behavior;
- absence of trace modes and unsafe raw-output persistence;
- narrow configuration policy.

The canonical test runner must discover the new test automatically.

### 6. Run the baseline scan

Run the exact local scanner contract against the Builder commit.

Record only:

- scanner identity and immutable version;
- repository revision;
- scan mode and history scope;
- exit classification;
- redacted finding count;
- finding rule IDs, paths, and commit identifiers only when safe;
- evidence hashes for non-sensitive logs.

If the scan identifies a credible secret:

- do not print or commit the value;
- mark the Builder outcome `BLOCKED`;
- document the minimum separate remediation task;
- do not rotate credentials or rewrite history inside TASK-0065.

### 7. Update launch evidence

Create `docs/SECURITY_HISTORY_SCAN.md`.

Update:

- `docs/PUBLIC_LAUNCH_READINESS.md`;
- `docs/DOGFOODING_BACKLOG.md`;
- `docs/DECISIONS.md` only for durable decisions proven by implementation and
  baseline evidence.

Do not close the security gate merely because CI configuration exists. Close it
only when the independent full-history baseline passes and the recurring gate
is enforced.

## Tester strategy

Tester must independently verify:

- exact changed-file scope;
- scanner pin provenance;
- complete-history behavior;
- fail-closed error handling;
- redaction guarantees;
- workflow least privilege;
- configuration exception quality;
- baseline evidence integrity;
- protected-surface immutability;
- canonical Forge verification.

Tester must include at least one controlled synthetic-secret fixture outside
the repository history or another safe fixture mechanism that proves detection
without committing real credentials.

## Reviewer strategy

Reviewer must reject the task when:

- the scanner uses a floating reference;
- only the current worktree is scanned;
- an unavailable scanner is treated as success;
- raw scanner findings are persisted or echoed;
- allowlists are broad or unexplained;
- a real finding is suppressed;
- launch documentation claims clearance without a passing baseline;
- protected files or out-of-scope launch gates are modified.

## Risks

- Scanner output can itself leak a secret.
- Shallow checkout can create false confidence.
- Floating actions can invalidate supply-chain evidence.
- Broad allowlists can silently disable the control.
- Generated or vendor fixtures can produce false positives.
- A real historical secret may require credential rotation and a separately
  approved history rewrite.

## Rollback

Before local mutation, back up every tracked file that may change.

On pre-commit failure:

- restore tracked files exactly;
- remove newly created task-scoped files;
- preserve no partial lifecycle transition.

After a valid local commit, never rewrite or amend it automatically. A later
stage failure must leave the last valid clean commit and report the exact
recovery state.

## Acceptance mapping

- AC-01: local complete-history runner.
- AC-02: recurring CI workflow.
- AC-03: immutable upstream pins and verification.
- AC-04: narrow evidence-backed scanner configuration.
- AC-05: redacted reporting.
- AC-06: passing baseline or explicit blocked outcome.
- AC-07: focused contract tests.
- AC-08: security scan baseline document.
- AC-09: accurate launch and dogfooding state.
- AC-10: protected and out-of-scope mutation prevention.
- AC-11: focused and canonical verification.
- AC-12: complete lifecycle evidence chain.

## Approval recommendation

Approve this plan.

It closes one technically independent launch gate while preserving naming,
licensing, npm publication, repository visibility, ForgePilot, and history
remediation as separate explicitly authorized tasks.
