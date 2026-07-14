---
schema_version: 1
task_id: TASK-0058
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---


# TASK-0058 Release Readiness Audit Plan

## Objective

Determine whether the reliability and artifact-finalization improvements delivered by TASK-0055, TASK-0056, and TASK-0057 are ready for a containing Project Forge release.

The audit must produce an evidence-backed final decision of either `READY` or `BLOCKED`. It must not publish a release, change a package version, create a tag, modify a GitHub Release, update ForgePilot, or mark any dogfooding finding as released.

The audit report will be stored in the TASK-0058 build report. Temporary command logs, tarballs, clean-install directories, and detached checkouts will remain outside the repository.

## Confirmed starting baseline

The task begins from the following verified state:

- Project Forge main baseline: `3119e2bc939c7ee82f9e6b1463c21ad8c5101ddc`.
- Latest published release: `v0.5.0`.
- Open Project Forge pull requests at task definition: none.
- TASK-0001 through TASK-0057: completed.
- TASK-0055 through TASK-0057: merged after `v0.5.0`.
- Canonical verification baseline: 438 tests, 438 passed, 0 failed.
- Forge contract validation baseline: passed.
- Known implemented but unreleased findings include DF-001, DF-002, DF-003, DF-004, DF-C001, DF-C002, and DF-C003.
- DF-C004 remains a candidate concerning the supported CLI installation contract.
- The Validator package declares a `forge` bin but currently exposes no confirmed package version and no working `forge --version` command.
- ForgePilot currently uses a repository-embedded Validator copy rather than a declared Project Forge package dependency.

These observations are starting inputs, not final audit conclusions. Every release-relevant claim must be rechecked and preserved in task evidence.

## Safety boundaries

All audit probes must follow these rules:

1. Repository-tracked changes are limited to the TASK-0058 contract, board, and lifecycle artifacts.
2. Package archives, installation projects, copied repositories, logs, and generated evidence inventories must be created under temporary directories.
3. No release command that creates or modifies a tag, GitHub Release, registry package, version field, release note, or remote branch may run during the audit.
4. Existing completed task contracts and artifacts are read-only.
5. `docs/DOGFOODING_BACKLOG.md` is read-only during TASK-0058.
6. ForgePilot is read-only during TASK-0058.
7. Expected probe failures must be captured with their exit codes and output instead of being hidden or converted into false success.
8. Temporary installations must not depend on the source checkout's `node_modules`.
9. Temporary work must be removed only after relevant evidence has been copied into the build report.
10. The audit must distinguish repository defects from diagnostic-script mistakes, unsupported command usage, unavailable external services, and behavior working as designed.

## Audit workstreams

### Workstream 1 — Release state and versioning

Inspect:

- local tags;
- remote tags;
- GitHub Releases;
- the peeled target of `v0.5.0`;
- commits between `v0.5.0` and the current release candidate baseline;
- completed tasks represented in that commit range;
- existing release-note conventions;
- existing release task conventions;
- release-status command behavior;
- current main and task-branch divergence.

Determine:

- the actual currently released source state;
- which changes are not contained in `v0.5.0`;
- whether the next release should be patch, minor, or another version according to existing repository conventions;
- the minimum commit range the containing release must include;
- whether any release metadata is missing or internally inconsistent.

No tag or version mutation is permitted.

### Workstream 2 — Dogfooding finding inventory

Read the canonical dogfooding backlog and build a structured inventory containing:

- finding ID;
- classification;
- severity;
- current upstream status;
- target task;
- regression evidence;
- resolution commit or commits;
- current containing-release field;
- expected treatment in the next release.

The inventory must explicitly cover:

- DF-001;
- DF-002;
- DF-003;
- DF-004;
- DF-C001;
- DF-C002;
- DF-C003;
- DF-C004 as a candidate or follow-up.

The audit must detect inconsistent status vocabulary such as equivalent findings using different implemented-but-unreleased wording.

### Workstream 3 — Release and package contract reconnaissance

Inspect, without modifying:

- `tools/forge-validator/package.json`;
- workspace and lockfile configuration;
- package scripts;
- declared `bin`;
- package name;
- package version metadata;
- package entry points;
- runtime dependencies;
- included and excluded package files;
- root-level installation assumptions;
- README installation and command examples;
- release documentation;
- operator scripts;
- CLI help;
- version command behavior;
- release-status command help and required inputs.

Determine whether Forge currently has one coherent supported model:

- installable CLI package;
- repository-embedded tool;
- or another explicitly documented contract.

A contradiction between documentation, package metadata, and executable behavior must be classified rather than silently accepted.

### Workstream 4 — Tarball construction and inventory

Create a temporary audit directory and attempt to build the Validator package archive using the package manager and package metadata currently present in the repository.

Capture:

- exact command;
- working directory;
- Node.js version;
- pnpm version;
- npm version where relevant;
- exit code;
- stdout and stderr;
- produced archive filename;
- archive checksum;
- complete archive file inventory;
- package metadata contained in the archive.

Check for:

- missing runtime source files;
- missing executable entry point;
- missing package metadata;
- test-only files that should not ship;
- repository history or task evidence accidentally included;
- absolute or checkout-specific paths;
- secrets or local configuration;
- unexpected package size;
- executable permission problems;
- package-manager warnings that affect installation or publication.

If no valid archive can be produced, preserve the failure as candidate blocker evidence.

### Workstream 5 — Clean tarball installation

When a tarball is produced, create a new temporary project outside the source repository.

The clean-install probe must:

- initialize an isolated package project;
- install the tarball by absolute path;
- avoid linking the source workspace;
- avoid using source-checkout `node_modules`;
- locate the installed `forge` bin;
- inspect the installed package metadata;
- run CLI help;
- run version behavior;
- run a bounded smoke command where supported;
- run contract validation against a controlled fixture or copied Forge project where supported;
- record all exit codes and outputs.

Check whether the installed command relies on files that were not packed or paths that only exist in the source checkout.

An unsupported or failing version command must be recorded accurately and compared with the intended release contract.

### Workstream 6 — Fresh-checkout verification

Create an isolated checkout at a recorded commit without copying source `node_modules`.

Capture:

- checkout path;
- source commit;
- checkout basename;
- branch or detached-HEAD state;
- environment versions;
- dependency installation command and exit code;
- canonical verification command and exit code;
- discovered test count;
- passed test count;
- failed test count;
- Forge contract validation result.

The fresh checkout should use a different directory basename so repository-name assumptions remain covered.

Any dependency on caller cwd, original checkout basename, live task history, or untracked local files must be classified as a blocker or regression.

### Workstream 7 — Documentation and operator UX comparison

Compare actual behavior against:

- README commands;
- `.forge` documentation;
- CLI help;
- release documentation;
- operator scripts;
- package metadata;
- ForgePilot consumption behavior.

Check specifically:

- whether documented `forge` commands are guaranteed to exist;
- whether repository-local commands are clearly distinguished from installed commands;
- whether the version can be queried;
- whether installation prerequisites are explicit;
- whether upgrade behavior is defined;
- whether release verification can be performed from packaged or installed Forge;
- whether the documented launcher matches the supported product contract.

Documentation inconsistencies must be classified even when the underlying local launcher works.

### Workstream 8 — Decision and follow-up classification

Every observation must receive one classification:

- `release_blocker`;
- `non_blocking_follow_up`;
- `candidate_finding`;
- `working_as_designed`;
- `diagnostic_error`;
- `environment_limitation`.

A release blocker includes any condition that prevents the officially supported distribution from being built, installed, invoked, verified, or understood safely.

The final result is `READY` only when all mandatory release gates pass and remaining findings are explicitly non-blocking.

The final result is `BLOCKED` when any mandatory distribution, installation, runtime, verification, versioning, or contract gate remains unresolved.

## Probe matrix

The Builder will execute and document at least the following probes:

| Probe | Purpose | Required evidence |
| --- | --- | --- |
| R-01 | Confirm local and remote release state | Tags, release metadata, commit targets, exit codes |
| R-02 | Inspect unreleased commit range | Commit and changed-file inventory from v0.5.0 to baseline |
| R-03 | Inspect release conventions | Prior release tasks, notes, scripts, and status commands |
| D-01 | Inventory unreleased findings | Structured DF-001 through DF-C004 matrix |
| P-01 | Inspect package metadata | Name, version, bin, scripts, dependencies, included-file controls |
| P-02 | Build package archive | Command, exit code, archive path, checksum |
| P-03 | Inspect archive | Complete packed-file inventory and metadata |
| I-01 | Install archive in clean project | Install command, exit code, dependency tree |
| I-02 | Invoke installed CLI help | Resolved binary path, output, exit code |
| I-03 | Invoke installed version behavior | Command, output, exit code, classification |
| I-04 | Execute installed smoke or validation | Controlled input, output, exit code |
| F-01 | Verify isolated renamed checkout | Environment, install, 438-or-current tests, contract validation |
| U-01 | Compare documentation with behavior | Documented versus available command matrix |
| N-01 | Prove audit non-mutation | Git status, tags, releases, versions, and protected-file comparison |

The actual test count may increase in later repository states. The report must use observed totals rather than permanently assuming 438.

## Evidence format

The TASK-0058 build report will contain:

1. executive decision;
2. audited commit and environment;
3. current release state;
4. unreleased change inventory;
5. dogfooding finding matrix;
6. package metadata findings;
7. tarball construction results;
8. tarball file inventory summary;
9. clean-install results;
10. installed CLI results;
11. fresh-checkout results;
12. documentation and operator-contract comparison;
13. blocker table;
14. non-blocking follow-up table;
15. proposed owner tasks;
16. minimum safe release sequence;
17. protected-state and non-mutation evidence;
18. exact verification totals;
19. limitations and unresolved uncertainty.

Large raw logs may remain in temporary files during execution, but all decision-relevant excerpts, exit codes, checksums, and commands must be copied into the tracked report.

## Decision rubric

The audit result must be `BLOCKED` when at least one of the following is true:

- the intended package archive cannot be created;
- required runtime files are absent from the archive;
- a clean tarball installation fails;
- the documented CLI cannot be resolved after the documented installation;
- the supported CLI depends on source-checkout-only paths;
- canonical verification fails in a clean checkout;
- release metadata cannot identify a deterministic release target;
- package versioning is required by the chosen release model but absent or inconsistent;
- documentation presents an installation model that the repository does not actually support;
- the supported installation contract remains ambiguous in a way that prevents safe release or upgrade;
- a known high-severity regression is not covered by current evidence;
- protected release state was mutated during the audit.

The audit may conclude `READY` only when:

- the supported distribution model is explicit;
- the release artifact can be created reproducibly;
- clean installation succeeds;
- the installed interface behaves as documented;
- fresh-checkout verification passes;
- known implemented findings have complete release treatment;
- remaining follow-ups do not compromise installation, execution, verification, or upgrade safety;
- the exact release sequence is defined.

## Expected follow-up ownership

The audit may propose, but must not implement:

- TASK-0059 for the containing release when the audit result is READY;
- TASK-0060 or an earlier blocker-resolution task for DF-C004 and installation-contract work;
- additional focused blocker tasks when package, documentation, or runtime defects are found;
- ForgePilot TASK-0014 only after a containing release is created and independently verified.

The audit must not force the originally suggested numbering when evidence shows that blockers must be resolved before release.

## Planned lifecycle execution

### Builder

The Builder will:

1. perform read-only reconnaissance;
2. create temporary audit workspaces;
3. execute the probe matrix;
4. preserve expected failures;
5. classify all observations;
6. write the build report as the canonical readiness report;
7. run canonical verification;
8. transition to Tester only when the report is complete.

### Tester

The Tester will independently verify:

- tracked-file scope;
- protected-file non-mutation;
- release-state claims;
- finding inventory;
- tarball checksum and inventory;
- clean-install behavior;
- installed CLI behavior;
- fresh-checkout verification;
- blocker classification;
- READY or BLOCKED decision consistency;
- canonical verification.

The Tester must not convert a correctly documented release blocker into a task failure. TASK-0058 succeeds when it produces an accurate audit, even when the release itself is BLOCKED.

### Reviewer

The Reviewer will assess:

- evidence completeness;
- command reproducibility;
- classification correctness;
- absence of false claims;
- release-risk analysis;
- compatibility implications;
- task scope;
- protected-file integrity;
- follow-up sequencing;
- whether the final recommendation follows from the evidence.

## Acceptance-criteria mapping

- AC-01: Workstream 1 and probes R-01 through R-03.
- AC-02: Workstream 2 and probe D-01.
- AC-03: Workstreams 3 and 7, probes P-01 and U-01.
- AC-04: Workstream 4, probes P-02 and P-03.
- AC-05: Workstream 5, probes I-01 through I-04.
- AC-06: Workstream 6 and probe F-01.
- AC-07: Workstream 8 and the classification vocabulary.
- AC-08: Decision rubric and final readiness report.
- AC-09: Safety boundaries and probe N-01.
- AC-10: Planned Builder, Tester, Reviewer, and canonical verification stages.

## Rollback and recovery

The audit does not modify implementation or release files, so repository rollback is limited to TASK-0058 lifecycle files.

If artifact finalization fails:

- preserve the command output;
- inspect the existing artifact before retrying;
- rely on the finalizer's rollback guarantees;
- do not recreate an artifact that already exists.

If a probe partially completes:

- preserve generated archives, logs, checksums, and directories;
- determine the first incomplete probe;
- continue from that probe;
- do not rerun successful remote or packaging operations without checking their outputs.

If a lifecycle transition partially fails:

- inspect task status, task board, artifact chain, branch, and HEAD;
- do not blindly rerun the stage command;
- use canonical verificationxact diffs to determine recovery.

No reset, tag deletion, release deletion, publication rollback, or completed-evidence rewrite is part of TASK-0058.
