# Rulden release readiness record

Current status: **PUBLIC SOURCE RESEARCH BETA; NOT READY FOR NPM
DISTRIBUTION OR STABLE 1.0**

Current reconciliation task: `TASK-0086`

Current state baseline: post-TASK-0085 governance, 2026-07-28

## Current authoritative state

Rulden is a substantial working research beta and reference implementation
for contract-driven, evidence-based AI-assisted software delivery.

It is not a validated commercial SaaS product, autonomous coding agent, or
proven workflow for broad external adoption.

Verified current repository state:

- canonical repository: public at `ruldenhq/rulden`;
- unauthenticated repository API access: HTTP 200;
- canonical repository description applied;
- GitHub repository homepage intentionally remains unset;
- package metadata homepage points to the canonical GitHub README;
- private vulnerability reporting enabled and independently read back;
- selected immutable GitHub Actions references enforced;
- repository SHA-pinning enforcement enabled;
- protected-main ruleset and strict required checks active;
- force pushes and protected-branch deletion rejected;
- dedicated release environment: `npm-release`.

Current distribution and release boundary:

- `@ruldenhq/cli@0.7.0-beta.1` is not published to npm;
- source checkout is the current executable path;
- trusted-publisher configuration is unverified;
- npm provenance is unverified;
- public-registry installation and clean-room package validation remain
  unavailable;
- no npm publication, new Git tag, GitHub Release, history rewrite, or
  organization-level mutation is authorized by this assessment.

Remaining material release gates include authenticated npm publisher
control, exact beta publication, trusted-publisher and provenance read-back,
published-package installation validation, external onboarding, supported
platform evidence, and independent consumer workflows.

## 19C. TASK-0085 applied governance state

The following post-TASK-0085 controls remain the verified current baseline:

- visibility: public;
- unauthenticated repository API access: HTTP 200;
- active ruleset: `19858669`;
- repository SHA-pinning enforcement enabled;
- release environment: `npm-release`;
- private vulnerability reporting enabled;
- strict required checks active;
- force pushes and protected-branch deletion rejected.

No npm publication, trusted-publisher configuration, provenance verification,
new Git tag, or GitHub Release occurred as part of TASK-0085.

## Historical baseline - TASK-0081, 2026-07-26

The remaining numbered sections preserve the original TASK-0081 readiness
assessment as historical evidence.

Statements in those sections describing a private repository, missing
governance, absent vulnerability reporting, or an absent release environment
refer only to the 2026-07-26 baseline and are superseded by the current
authoritative state above.

The historical TASK-0081 roadmap identifiers are also preserved as evidence
and must not be interpreted as the current task sequence.

## 1. Executive verdict

Rulden has a substantial and functioning contract-driven workflow, but it is
not yet a publicly available product and does not meet the release gates for
stable version 1.0.0.

Confirmed strengths:

- task, role, workflow, and lifecycle contracts;
- linked plan, build, test, and review artifacts;
- fail-closed repository validation;
- deterministic canonical test discovery;
- implementation and completion pull-request operators;
- selected GitHub retry and recovery behavior;
- npm-compatible package construction;
- self-dogfooding through TASK-0080;
- pinned GitHub Actions in checked-in workflows;
- successful full-history Gitleaks checks.

Primary unresolved release gates:

- the GitHub repository is private;
- the npm package is absent from the public registry;
- npm account and organization control are not authenticated;
- the publish workflow has never run;
- trusted publishing has not been verified through npm;
- branch protection and repository rulesets are unavailable;
- public CLI help and the beta 0/1 exit baseline are standardized by TASK-0084; machine-readable output and repository-wide non-retry diagnostic normalization remain open;
- `rulden next` and `rulden pr status` now enforce fail-closed implementation-delivery sequencing, while stable machine-readable recommendation output remains undefined;
- retry composition and structured retry diagnostics are closed for the completion and merge operator paths by TASK-0082;
- no verified private vulnerability-reporting route exists;
- Windows, macOS, and public-registry support are unproven;
- two independent external consumer workflows have not completed.

No stable release, npm publication, public visibility change, or public support
claim is authorized by this assessment.

## 2. Evidence classification

- **Confirmed** - reproduced through local commands, repository files,
  authenticated GitHub read-only calls, or public npm read-only calls.
- **Partially confirmed** - some required evidence exists, but a material part
  remains absent.
- **Unconfirmed** - the project claims or implies a capability without adequate
  current evidence.
- **Blocked** - verification requires missing permissions, accounts, platforms,
  consumers, or published artifacts.
- **Not applicable** - the gate does not apply and the reason is recorded.

Severity:

- **P0** - immediate safety, security, or destructive-operation blocker.
- **P1** - blocker for public beta or stable 1.0.
- **P2** - quality, maintainability, or policy issue that must be corrected or
  explicitly accepted.

## 3. Live repository baseline

| Item | Evidence | State |
|---|---|---|
| Repository path | `/home/remem/templates/ai-project-template` | Confirmed |
| Branch | `main` | Confirmed |
| HEAD | `e1487d870bb54efa49fb2db8955b66383f100a08` | Confirmed |
| Local main | `e1487d870bb54efa49fb2db8955b66383f100a08` | Confirmed |
| Origin main | `e1487d870bb54efa49fb2db8955b66383f100a08` | Confirmed |
| TASK-0080 implementation commit | `e1e47f2cebcac340020ec700794e0be13b3aa23c` | Confirmed |
| TASK-0080 implementation merge | `0916535753560e4cded1502535d93d8ed168aa13` | Confirmed |
| TASK-0080 completion merge | `e1487d870bb54efa49fb2db8955b66383f100a08` | Confirmed |
| PR #164 | Merged; contract and Gitleaks checks succeeded | Confirmed |
| PR #165 | Merged; contract and Gitleaks checks succeeded | Confirmed |
| Completed task range | TASK-0001 through TASK-0080 | Confirmed |
| Current active task | TASK-0081 | Confirmed |

TASK-0080 post-task validation passed before TASK-0081 started. It currently
returns failure because TASK-0081 intentionally makes the working tree dirty
and places an active task on the board. That result is not a regression.

## 4. GitHub repository state

| Item | Current evidence | State |
|---|---|---|
| Canonical repository | `ruldenhq/rulden` | Confirmed |
| Default branch | `main` | Confirmed |
| Visibility | `PRIVATE` | Confirmed, P1 |
| Description | Historical template description | Confirmed, P2 |
| Homepage | Empty | Confirmed, P2 |
| Issues | Enabled | Confirmed |
| Wiki | Disabled through API | Confirmed |
| License metadata | Apache-2.0 | Confirmed |
| Delete branches after merge | Disabled | Confirmed |
| Merge methods | Merge, squash, and rebase enabled | Confirmed |
| Branch protection | HTTP 403 in current private-plan state | Blocked, P1 |
| Repository rulesets | HTTP 403 in current private-plan state | Blocked, P1 |
| Actions policy | All actions allowed | Confirmed, P2 |
| Repository SHA pinning | Not enforced | Confirmed, P2 |
| Environments | Only `github-pages` | Confirmed |
| Release environment | Absent | Confirmed, P1 |

The repository description still states:

> Minimal AI-ready project template with product specs, task tracking,
> decisions, and a safe agent workflow.

It does not accurately describe the current Rulden product.

## 5. Tag and GitHub Release state

Remote tag `v0.7.0-beta.1` exists and peels to:

`57b922eee629ef62171f4baa7c168d71071410ac`

GitHub Release evidence:

- name: `Rulden v0.7.0-beta.1`;
- tag: `v0.7.0-beta.1`;
- published: 2026-07-25;
- draft: false;
- prerelease: false;
- assets: none;
- target commitish: `main`.

This is a real GitHub Release, but not a public product release because the
repository is private and no npm package or downloadable release asset is
available to an external consumer.

The beta-named release is not marked as a GitHub prerelease. This is a release
metadata inconsistency.

## 6. npm registry and publisher state

| Item | Current evidence | State |
|---|---|---|
| Registry | `https://registry.npmjs.org/` | Confirmed |
| Local npm identity | `npm whoami` returns E401 | Blocked, P1 |
| npm profile | Authentication token invalid | Blocked, P1 |
| `ruldenhq` organization membership | Cannot be verified due E401 | Blocked, P1 |
| Scope package access | Cannot be verified due E401 | Blocked, P1 |
| `@ruldenhq/cli` registry view | E404 | Confirmed unavailable, P1 |
| Package owner list | E404 | Unconfirmed, P1 |
| Trusted publisher | No authenticated npm read-back | Unconfirmed, P1 |
| Public installation | Not possible | Confirmed blocker |
| Publish workflow runs | Zero | Confirmed blocker |

The E404 response proves that the package is not publicly retrievable by the
operator. It does not independently prove scope ownership.

Before publication, npm access must be restored and the following must be
verified:

1. account identity;
2. organization membership;
3. scope control;
4. package creation rights;
5. two-factor authentication policy;
6. trusted-publisher identity;
7. provenance support.

Tokens, OTP values, passwords, and recovery codes must not be stored in the
repository or task artifacts.

## 7. Package and local distribution state

| Field | Value |
|---|---|
| Package | `@ruldenhq/cli` |
| Version | `0.7.0-beta.1` |
| Binary | `rulden` |
| Entry point | `./src/cli.mjs` |
| Module type | ESM |
| Node engines | `>=24 <25` |
| License | Apache-2.0 |
| Repository | `ruldenhq/rulden` |
| Homepage | `https://rulden.dev/` |
| Bugs | GitHub issues |
| Publish access | Public |
| Runtime dependency | `yaml@2.9.0` |
| packageManager | Missing |

`npm pack --dry-run` succeeds:

- package: `@ruldenhq/cli@0.7.0-beta.1`;
- tarball: `ruldenhq-cli-0.7.0-beta.1.tgz`;
- package size: 71.3 kB;
- unpacked size: 337.3 kB;
- total files: 28.

The tarball includes required runtime modules, including
`operator-retry.mjs`, and excludes test files and the lockfile.

This proves local npm-compatible packaging. It does not prove registry
installation, npx execution, or cross-platform support.

## 8. Canonical verification

Reproduced runtime:

- Node.js `v24.16.0`;
- npm `11.13.0`;
- pnpm `11.6.0`;
- GitHub CLI `2.94.0`.

Verification:

- tests: 589;
- passed: 589;
- failed: 0;
- contract validation: passed;
- `git diff --check`: passed.

The canonical runner discovers top-level test files deterministically and
rejects empty, duplicate, malformed, escaping, and nested inventory entries.

## 9. GitHub Actions and publication workflow

Active workflows:

- Rulden Contracts;
- Publish Rulden CLI;
- Deploy GitHub Pages Demo;
- Security History Scan.

Contract and security workflows have successful runs for TASK-0080 pull
requests and final main commits.

The npm publication workflow has zero runs.

Positive workflow properties:

- manual `workflow_dispatch`;
- source-repository identity checks;
- private-repository guard;
- Node 24;
- pinned pnpm;
- frozen lockfile;
- canonical verification;
- tarball inspection;
- `id-token: write`;
- `npm publish --provenance`;
- public access;
- beta dist-tag.

Unresolved publication issues:

- version is hard-coded to `0.7.0-beta.1`;
- publication mode is beta-only;
- no stable mode;
- no release environment;
- no trusted-publisher read-back;
- no duplicate-publication preflight;
- no public-registry post-publish installation;
- no npx smoke test against the published artifact;
- no post-publication dist-tag verification;
- no tag and GitHub Release coordination;
- no rollback or incident procedure;
- no proof that published bytes match inspected bytes.

The job cannot run while the repository is private because its condition
requires a public repository.

## 10. Public CLI contract

TASK-0084 standardizes the public help, stream, argument-failure, and beta
exit-code baseline.

The tested contract is:

1. every public command form accepts `--help` and `-h`;
2. explicit help exits with code 0;
3. help is written to stdout and stderr remains empty;
4. help works both inside and outside a Rulden repository;
5. explicit help performs no repository discovery, validation, verification,
   smoke, network, or mutation work;
6. successful commands, version output, and explicit help use exit code 0;
7. usage, validation, operational, verification, and safety failures use exit
   code 1;
8. TASK-0084 intentionally does not introduce exit code 2;
9. missing required arguments are classified before value-format validation;
10. the direct source runtime and npm-compatible installed package preserve
    the same public behavior.

The matrix covers 47 command forms with both help aliases in both repository
contexts, producing 94 help rows.

| Command family | Explicit help | Exit and streams | Repository dependency | TASK-0084 result |
|---|---|---|---|---|
| Top-level CLI and version | `--help`, `-h` where applicable | Exit 0; stdout only | None | Confirmed |
| `status` and `next` | `--help`, `-h` | Exit 0; stdout only | None for help | Confirmed |
| `validate`, `smoke`, and `verify` | `--help`, `-h` | Exit 0; stdout only | None for help | Confirmed; no operation executes |
| `run inspect` and `run verify` | `--help`, `-h` | Exit 0; stdout only | None for help | Confirmed |
| `task new`, `task stage`, and `task complete` | `--help`, `-h` | Exit 0; stdout only | None for help | Confirmed |
| `task check` | Existing help contract preserved | Exit 0; stdout only | None for help | Confirmed |
| `artifact new` and `artifact finalize` | `--help`, `-h` | Exit 0; stdout only | None for help | Confirmed |
| `prompt` commands | Existing help contract preserved | Exit 0; stdout only | None for help | Confirmed |
| `pr status` and `pr watch` | `--help`, `-h` | Exit 0; stdout only | None for help | Confirmed |
| Four PR mutation commands | Generated shared help | Exit 0; stdout only | None for help | TASK-0083 contract preserved |
| `release status` | Existing help contract preserved | Exit 0; stdout only | None for help | Confirmed |

Argument-failure corrections include:

- `rulden task new`, `task stage`, `task complete`, and `artifact new` without
  an ID report `Missing required --id argument.` instead of a malformed-ID
  diagnostic;
- `rulden artifact finalize` without required arguments exits with code 1
  instead of displaying help and succeeding;
- unknown PR subcommands report `status`, `watch`, `create-implementation`,
  `merge-implementation`, `create-completion`, and `merge-completion`.

The shared runtime helper centralizes:

- beta success and failure exit constants;
- optional argument-separator removal;
- exact explicit-help recognition;
- trailing-newline normalization;
- help output to stdout;
- missing-required-argument diagnostics.

The new behavior is covered by direct-source tests, all 94 discovery help
rows, all 16 Planner usage probes, installed-package tests, and isolated
global-prefix installation tests.

The remaining CLI-contract limitations are:

- no stable JSON or other machine-readable output schema;
- no public failure taxonomy more granular than exit codes 0 and 1;
- no repository-wide normalization of unrelated non-retry diagnostics.

## 11. `next` and `pr status`

`rulden next` remains a deterministic local-first command. TASK-0083 reconciles its PR lifecycle sequencing with the GitHub-aware evidence collected by `rulden pr status`.

For a `ready_for_pr` task:

1. a dirty working tree blocks remote mutation guidance;
2. a non-main task branch can recommend implementation PR creation;
3. `main` is never treated as proof that implementation delivery occurred;
4. on `main`, `rulden next` directs the operator to `rulden pr status`;
5. `rulden pr status` identifies implementation PR evidence by task metadata, base branch, and non-completion head identity;
6. unavailable, missing, ambiguous, open, failing, or stale implementation evidence fails closed;
7. completion is recommended only after the implementation PR is positively identified as merged and the merge commit is contained in synchronized local and remote `main`;
8. completion PR states remain deterministic across missing, open, passing, failing, pending, merged, unavailable, and ambiguous conditions.

This removes the previous branch-equals-`main` completion heuristic and prevents completion guidance before positive implementation delivery. The commands still have separate local and remote collectors, and no stable JSON or machine-readable recommendation schema is claimed.

## 12. TASK-0080 follow-up findings

### Nested retry amplification

TASK-0082 Builder implementation removes the confirmed multiplicative retry
composition.

The completion post-create recovery loop remains the single multi-attempt retry
owner. Every nested completion discovery call now receives a derived policy
with:

- `maxAttempts: 1`;
- `delayMs: 0`;
- a no-op `sleep`.

Merge post-mutation recovery uses the same shared single-attempt policy instead
of maintaining an independent inline version.

Regression evidence asserts:

- delayed completion visibility performs three total discovery calls, including
  the initial pre-mutation discovery, while creating the pull request exactly
  once;
- each post-create nested discovery receives `maxAttempts: 1`;
- delayed and ambiguous merge recovery perform three total PR reads, including
  the pre-merge identity read, while invoking merge exactly once;
- each post-merge nested discovery receives `maxAttempts: 1`;
- nested no-op sleeps do not increment outer retry delay counters;
- deterministic authentication failures remain fail-fast.

This closes the implementation portion of P1-11. Independent Tester and Reviewer evidence now passes, including the adversarial actionable-output boundary correction.

### Diagnostic exposure

TASK-0082 Builder implementation introduces
`operator-diagnostics.mjs` as the shared safety boundary for retry diagnostics
rendered by completion and merge operator paths.

The boundary now provides:

- ANSI CSI, OSC, and common escape-sequence removal;
- CRLF and CR normalization;
- visible escaping of unsafe C0 and DEL control characters;
- bearer and basic authorization-header redaction;
- GitHub token-family redaction;
- npm token redaction;
- credential-bearing URL redaction;
- sensitive flag and key-value assignment redaction;
- deterministic field truncation;
- deterministic total rendered-output truncation.

Current limits are:

- command: 512 characters;
- command argument: 512 characters;
- ordinary structured text field: 2,048 characters;
- stdout: 4,096 characters;
- stderr: 4,096 characters;
- total rendered retry diagnostic: 12,288 characters.

Redaction occurs before truncation. Transient classification uses complete
ANSI-normalized evidence before public details are sanitized, so terminal
formatting cannot prevent an otherwise valid `HTTP 503` classification.

Builder verification recorded:

- diagnostic and retry unit tests passing;
- completion and merge recovery suites passing;
- independent package installation and distribution-contract testing passing;
- canonical verification passing with 604 tests and zero failures.

The implemented scope is intentionally limited to structured retry diagnostics
used by completion and merge operator workflows. Repository-wide logging,
non-retry CLI diagnostics, parser/help parity, and machine-readable output
contracts remain open.

This closes the implementation portion of P1-12. Independent Tester and Reviewer evidence now passes, including the adversarial actionable-output boundary correction.

## 13. Namespace policy

The functional repository namespace is `.forge`.

Current runtime and documentation depend on:

- `.forge/project.yaml`;
- `.forge/tasks`;
- `.forge/artifacts`;
- `.forge/workflows`;
- `.forge/roles`;
- `tools/forge-validator`.

No current evidence proves complete `.rulden` discovery, dual discovery,
precedence, or migration behavior.

Minimal version-1 policy:

- preserve `.forge` as the supported compatibility namespace;
- treat Forge names as historical or internal;
- document that `.rulden` is not currently supported;
- avoid mass rename before 1.0;
- require a separate ADR and compatibility task for future migration.

A `.rulden` rename is not currently a 1.0 blocker.

## 14. Security and open-source readiness

Positive evidence:

- Apache-2.0 LICENSE;
- SECURITY.md;
- SUPPORT.md;
- CONTRIBUTING.md;
- CODE_OF_CONDUCT.md;
- successful full-history Gitleaks workflow;
- source-level action pinning;
- no tracked file over 1 MiB reported;
- no tracked binary candidate reported;
- Git history uses a GitHub noreply email;
- the reported localhost URL belongs to local-demo documentation.

Unresolved security gates:

- no verified private vulnerability-reporting channel;
- private vulnerability reporting has not been tested;
- no dependency-update automation;
- branch protection and rulesets are unavailable;
- repository action restrictions are absent;
- repository-level SHA enforcement is absent;
- release environment is absent;
- diagnostics have no central sanitization;
- npm publisher state is unauthenticated.

A public release must not begin until a private security-reporting route is
enabled and tested.

## 14A. Author, attribution, and personal-data assessment

Confirmed package metadata currently contains:

- package author: `Teslia Oleksandr Oleksiyovych`;
- license: Apache-2.0;
- repository history authors: GitHub noreply identity;
- observed commit-email domain: `users.noreply.github.com`.

The package author field will be exposed through npm metadata after public
publication. TASK-0081 does not establish whether publishing the full personal
name is an intentional attribution decision.

Classification:

- package author value: confirmed;
- public-attribution intent: unconfirmed;
- Git-history email privacy: confirmed acceptable through noreply addresses;
- severity: P2 policy and privacy decision;
- release action: explicitly approve the public author value or replace it with
  the intended public maintainer identity before the first npm publication.

No email address, token, OTP, password, recovery code, or private npm
credential is recorded in this readiness document.

## 15. Platform and installation matrix

| Scenario | State | Evidence |
|---|---|---|
| WSL/Linux source checkout | Confirmed | TASK-0081 execution |
| Linux GitHub Actions | Confirmed | Contract and security workflows |
| Local npm-compatible tarball | Confirmed | `npm pack --dry-run` |
| Local isolated package fixture | Partially confirmed | Distribution tests |
| Local global-prefix fixture | Partially confirmed | Global-prefix test |
| Public npm global install | Blocked | Package E404 |
| Public npm project install | Blocked | Package E404 |
| Public npx execution | Blocked | Package E404 |
| macOS | Unconfirmed | No clean-runner evidence |
| Windows native | Unconfirmed | No clean-runner evidence |
| WSL clean consumer | Partially confirmed | Historical and local evidence |
| Multiple Node 24 versions | Unconfirmed | Current runtime and CI major only |
| Published artifact outside source | Blocked | No published artifact |

Claims must be limited to reproduced environments.

## 16. External consumer validation

Confirmed:

- self-dogfooding through TASK-0080;
- historical Forge and ForgePilot findings;
- local isolated consumer fixtures;
- repository-root independence tests.

Not confirmed:

- ForgePilot adoption of `@ruldenhq/cli`;
- an existing independent repository using the public beta;
- a clean new repository using the public beta;
- full Planner-to-completion-PR lifecycle outside Rulden;
- interrupted-command recovery in an independent consumer;
- public-registry installation in an external consumer.

Stable 1.0 requires:

1. existing-repository adoption with a real task and complete PR lifecycle;
2. clean new-repository adoption with installation, onboarding, lifecycle,
   interruption recovery, and completion.

Neither may rely on copied runtime files or the Rulden source checkout.

## 17. Documentation and onboarding

Before public beta, documentation must provide:

- one truthful installation path;
- npm publication prerequisites;
- GitHub CLI installation and `gh auth` setup;
- repository bootstrap;
- first-task walkthrough;
- role responsibilities;
- artifact finalization;
- implementation and completion PR workflows;
- terminal-closure recovery;
- ambiguous mutation recovery;
- troubleshooting;
- stable exit-code expectations;
- supported-platform statement;
- private security-reporting route;
- support process;
- expected outputs.

The historical launch-readiness document is retained but superseded by this
document.

## 18. Release-readiness matrix

| Area | Status | Release effect |
|---|---|---|
| Lifecycle contracts | Confirmed | Ready |
| Artifact integrity | Confirmed | Ready |
| Canonical verification | Confirmed | Ready |
| TASK-0080 self-dogfooding | Confirmed | Ready |
| Local package construction | Confirmed | Ready |
| Canonical GitHub identity | Partially confirmed | P1 |
| Public repository | Blocked | P1 |
| Repository governance | Blocked | P1 |
| npm account control | Blocked | P1 |
| Public npm package | Blocked | P1 |
| Trusted publishing | Unconfirmed | P1 |
| Provenance execution | Unconfirmed | P1 |
| Stable release workflow | Not ready | P1 |
| CLI help contract | Confirmed for public help and the beta 0/1 exit baseline by TASK-0084; machine-readable output remains open | Ready for public-beta help baseline |
| `next` and PR consistency | Confirmed for implementation and completion sequencing by TASK-0083 | Ready |
| Retry composition | Confirmed for completion and merge recovery by TASK-0082 | Ready |
| Diagnostic sanitization | Confirmed for structured completion and merge retry diagnostics by TASK-0082 | Ready |
| Private security reporting | Blocked | P1 |
| Cross-platform evidence | Not ready | P1 |
| External consumers | Not ready | P1 |
| Public onboarding | Not ready | P1 |
| Namespace policy | Partially confirmed | P2 |
| Dependency update policy | Missing | P2 |
| Repository metadata | Stale | P2 |
| Stable 1.0 release | Blocked | P1 |

## 19. Severity register

### P0

No confirmed P0 issue was found.

### P1

1. Repository remains private.
2. Public npm package is unavailable.
3. npm control is not authenticated.
4. Trusted publishing is unverified.
5. Publish workflow has zero runs.
6. Stable release orchestration is absent.
7. Branch protection and rulesets are unavailable.
8. No release environment exists.
9. Closed by TASK-0084: public CLI help and beta 0/1 exit behavior are standardized; machine-readable output and repository-wide non-retry diagnostic normalization remain open.
10. Closed by TASK-0083: `next` and `pr status` now enforce fail-closed implementation and completion sequencing.
11. Closed by TASK-0082: completion and merge recovery use one multi-attempt retry owner.
12. Closed by TASK-0082 for structured completion and merge retry diagnostics: redaction, control safety, and deterministic bounds are enforced.
13. No verified private vulnerability-reporting route exists.
14. Public clean-room installation is absent.
15. Windows and macOS support are unproven.
16. Two independent consumer workflows are absent.
17. Public onboarding has not been externally validated.
18. Current release claims are not fully reconciled.

### P2

1. Repository description is stale.
2. Repository homepage is empty.
3. Beta GitHub Release is not marked prerelease.
4. Beta GitHub Release has no assets.
5. Actions policy allows all actions.
6. Repository-level SHA pinning is not enforced.
7. `packageManager` is absent.
8. Dependency-update automation is absent.
9. Top-level help has an obsolete release example.
10. Historical Forge naming remains dispersed.
11. Package author metadata contains a full personal name and requires an explicit public-attribution decision.

## 19A. Actionable finding register

This register maps every material P1 and P2 finding to reproducible evidence,
user impact, the minimum corrective action, regression surface, dependency,
and release-gate effect.

| ID | Severity | Evidence | User impact | Minimum corrective action | Regression surface | Dependency | Release gate |
|---|---|---|---|---|---|---|---|
| P1-01 | P1 | GitHub reports `PUBLIC`; unauthenticated repository API returns HTTP 200 | External users cannot inspect or clone the canonical repository | Closed by TASK-0085: public visibility was applied and independently read back | Links, Pages, workflows, security settings | TASK-0085 | Closed for public repository visibility |
| P1-02 | P1 | Public `npm view @ruldenhq/cli` returns E404 | Supported registry installation is impossible | Publish exact reviewed beta | Package identity, tarball, dist-tag, provenance | TASK-0086, TASK-0087 | Public beta |
| P1-03 | P1 | `npm whoami` and profile queries return E401 | Publisher control cannot be proven | Restore authenticated npm access | Account, organization, 2FA, recovery | TASK-0086 | Public beta |
| P1-04 | P1 | No authenticated trusted-publisher read-back | OIDC publication identity is unverified | Configure and verify trusted publisher | GitHub workflow identity, npm package settings | TASK-0086 | Public beta |
| P1-05 | P1 | Publish workflow run list is empty | Publication path has never executed | Run reviewed beta publication | OIDC, provenance, registry, dist-tag | TASK-0087 | Public beta |
| P1-06 | P1 | Workflow is hard-coded to one beta version and mode | Stable release cannot use a reviewed generic process | Add versioned beta/stable release contract | Workflow, tags, changelog, registry | TASK-0092 | Stable 1.0 |
| P1-07 | P1 | Active ruleset `19858669` governs the default branch | Required checks cannot be proven enforced | Closed by TASK-0085: PR delivery, strict checks, force-push rejection, and deletion rejection are enforced | Merge policy and required checks | TASK-0085 | Closed for public-beta main governance |
| P1-08 | P1 | GitHub environments include `github-pages` and `npm-release` | Release approvals and environment controls are absent | Closed by TASK-0085: dedicated release environment was created without dispatching publication | Publish workflow and OIDC permissions | TASK-0085 | Closed for public-beta release environment |
| P1-09 | P1 | Public help and beta exit behavior were inconsistent across non-PR command families | Users could trigger operations while requesting help or receive inconsistent failure diagnostics | Closed by TASK-0084: all 94 help rows use exit 0, stdout-only help, no repository dependency, and no operation execution; 16 usage probes use beta failure code 1 | CLI dispatch, direct runtimes, installed package, distribution fixture, documentation | TASK-0084 | Closed for public-beta help and exit baseline; machine-readable output remains future work |
| P1-10 | P1 | Previous `next` main-branch heuristic could recommend completion without delivery proof | Premature completion guidance could violate lifecycle ordering | Closed by TASK-0083: `next` delegates main-branch proof to `pr status`, which requires a merged implementation PR and synchronized `main` | Local state, GitHub enrichment, deterministic PR states, dirty-tree blocking | TASK-0083 | Ready for public-beta sequencing gate |
| P1-11 | P1 | Completion rediscovery previously allowed nested multi-attempt discovery | Multiplicative read calls and misleading attempt counts | Closed by TASK-0082: one retry owner and single-attempt nested discovery are enforced with invocation-count tests | Completion and merge call-count and retry-policy tests | TASK-0082 | Closed for public-beta retry composition |
| P1-12 | P1 | Retry diagnostics previously rendered raw command-result fields | Secrets, terminal controls, or oversized output could be exposed | Closed by TASK-0082: shared redaction, escaping, and bounded rendering are enforced by deterministic tests | Retry diagnostics for completion and merge operator paths | TASK-0082 | Closed for public-beta diagnostic safety |
| P1-13 | P1 | SECURITY.md says private reporting is unverified | Researchers have no safe intake route | Closed by TASK-0085: GitHub private vulnerability reporting was enabled and authenticated and unauthenticated API read-backs returned `enabled=true` | SECURITY.md and repository security settings | TASK-0085 | Closed for public-beta security intake |
| P1-14 | P1 | Registry package is unavailable | Real clean-room installation cannot run | Test the exact published package outside source checkout | Global, local, npx, PATH, repository discovery | TASK-0087, TASK-0089 | Public beta |
| P1-15 | P1 | No current macOS or Windows-native proof | Compatibility claims could mislead users | Execute clean runners on declared platforms | Paths, shells, process spawning, Git and gh behavior | TASK-0089 | Stable 1.0 |
| P1-16 | P1 | No two current independent consumers completed | Self-dogfooding may hide consumer defects | Complete existing and new repository workflows | Installation, lifecycle, PRs, recovery | TASK-0090 | Stable 1.0 |
| P1-17 | P1 | Onboarding has not been followed by a new external user | Documentation usability is unproven | Run and record external onboarding validation | Quick Start, setup, errors, recovery | TASK-0088 | Public beta |
| P1-18 | P1 | Historical documents contain obsolete readiness language | Users or maintainers may rely on stale release claims | Keep one authoritative record and reconcile public docs | README, release docs, readiness links | TASK-0088 | Public beta |
| P2-01 | P2 | GitHub description identifies the current Rulden product | Search and repository context are misleading | Closed by TASK-0085: canonical repository description was updated and read back | GitHub metadata only | TASK-0085 | Closed for public-beta repository metadata |
| P2-02 | P2 | GitHub homepage remains unset because no verified Rulden-owned destination was available | Product discovery and canonical link are weaker | TASK-0085 intentionally preserved an empty homepage rather than publishing an unverified destination | GitHub metadata and domain ownership | TASK-0085 | Truthful non-blocking deferral |
| P2-03 | P2 | Beta-named GitHub Release has `prerelease=false` | Release channel is represented inconsistently | Mark future beta releases as prereleases | Release creation and latest-release behavior | TASK-0087 | Public-beta quality |
| P2-04 | P2 | Beta GitHub Release has no assets | Release page provides no independently downloadable artifact | Decide whether npm-only or attach verified asset | Release checklist and checksum evidence | TASK-0087 | Explicit policy |
| P2-05 | P2 | Actions policy is `selected` with an exact 10-reference allowlist | Future workflows may use unreviewed actions | Closed by TASK-0085: broad GitHub-owned and verified-publisher allowances were disabled | All GitHub Actions workflows | TASK-0085 | Closed for governance quality |
| P2-06 | P2 | Repository reports `sha_pinning_required=true`; workflow actions use immutable SHAs | Source-level pinning can regress later | Closed by TASK-0085: remote SHA enforcement and source verification are active | Workflow dependency updates | TASK-0085 | Closed for governance quality |
| P2-07 |  Package metadata lacks `packageManager` | Contributor toolchain version is less explicit | Add reviewed pnpm version declaration | Corepack, CI, contributor setup | Future package task | Stable-quality item |
| P2-08 | P2 | No Dependabot or Renovate configuration found | Dependency updates rely on manual discovery | Add bounded dependency-update policy | Lockfile, Actions, runtime dependency | Future security task | Stable-quality item |
| P2-09 | P2 | Top-level help references release `v0.4.0` | Users see stale examples | Replace with current non-stale example and test it | CLI help snapshots and docs | TASK-0083 | Public-beta quality |
| P2-10 | P2 | Historical Forge names remain across internal paths and evidence | Maintainers may confuse historical and public identity | Document compatibility boundary; avoid broad rename | Docs, paths, migrations, historical artifacts | Separate ADR if pursued | Not a 1.0 blocker |
| P2-11 | P2 | Package author contains a full personal name | Public npm metadata may expose unintended attribution data | Explicitly approve or replace the public author identity | Package metadata and npm profile presentation | Before TASK-0087 | Public-beta decision |

No finding in this table authorizes implementation inside TASK-0081.

## 19B. TASK-0085 public-governance baseline

Read-only evidence captured on 2026-07-28 established the following state:

- canonical repository: `ruldenhq/rulden`;
- authenticated viewer permission: `ADMIN`;
- authenticated visibility: `PRIVATE`;
- unauthenticated repository API request: HTTP 404;
- repository description: obsolete AI project-template description;
- repository homepage: unset;
- ruleset API: HTTP 403 while the repository remains private;
- branch-protection API: HTTP 403 while the repository remains private;
- repository Actions policy: all actions allowed;
- repository SHA-pinning enforcement: disabled;
- deployment environments: only `github-pages`;
- private vulnerability reporting endpoint: HTTP 404;
- organization Actions policy: not readable without additional organization
  administration permission or token scope;
- currently observed passing checks:
  `Verify Rulden contracts` and `Gitleaks full history`;
- current workflow action references are pinned to immutable commit SHAs.

No remote repository setting was changed while collecting this evidence.

The canonical future repository description is:

`Contract-driven CLI and workflow for evidence-based AI-assisted software delivery.`

The repository homepage must remain unset until ownership and public
availability of a Rulden-controlled destination are independently verified.

Repository visibility and GitHub security-setting mutations require a
separate explicit operator approval after local preparation and verification.


## 20. Dependency-ordered roadmap

### TASK-0082 - Retry composition and diagnostic safety

- remove nested retry amplification;
- establish one retry owner per operation;
- add exact invocation-count tests;
- add redaction, truncation, and escaping.

### TASK-0083 - Public PR command contract and lifecycle recommendations

Implemented Builder scope:

- one shared contract for implementation and completion PR creation and merge commands;
- optional `--` separator and supported separated or equals value forms;
- packaged routing and direct runtime parser parity;
- generated help and public documentation parity;
- internal-only merge `--kind` handling;
- fail-closed dirty-tree behavior;
- removal of the `main`-branch-as-delivery-evidence heuristic;
- positive merged-implementation and synchronized-main proof before completion guidance;
- deterministic tests for packaged, direct, distribution, and lifecycle states.

Still outside TASK-0083:

- normalization of help behavior for every non-PR public command, later closed by TASK-0084;
- stable exit-code taxonomy for the complete CLI;
- stable JSON or other machine-readable output;
- repository-wide non-retry diagnostic policy.

### TASK-0084 - Public CLI help and beta exit baseline

Completed scope:

- standardized explicit help across the public CLI command surface;
- successful help exits 0 and writes to stdout only;
- help is repository-independent and does not execute operations;
- current beta failures preserve exit code 1;
- direct, packaged, distribution, and documentation contracts are aligned.

### TASK-0085 - Public repository governance

- reconcile this roadmap after the TASK-0084 identifier collision;
- correct repository description and verify any homepage destination;
- execute a separately approved public-visibility transition;
- enable private vulnerability reporting after public visibility;
- configure main rulesets or branch protection and required checks;
- restrict Actions and verify SHA-pinning enforcement where supported;
- create and read back the `npm-release` environment;
- do not publish an npm package.

### TASK-0086 - npm publisher control

- restore npm authentication;
- verify account, organization, and scope control;
- verify package creation rights;
- configure and read back trusted publishing;
- confirm 2FA and recovery policy;
- resolve the public package-author attribution decision.

### TASK-0087 - First real public beta publication

- publish an exact reviewed beta through OIDC;
- require provenance;
- verify dist-tag;
- install the registry artifact;
- run global, local, and npx smoke tests;
- reconcile Git tag and GitHub prerelease metadata.

### TASK-0088 - Onboarding and support

- verify one Quick Start;
- document bootstrap, GitHub CLI, CI, lifecycle, recovery, security, and support;
- remove contradictory claims;
- test instructions with a new user.

### TASK-0089 - Clean-room platform matrix

- Linux;
- WSL;
- macOS;
- Windows native;
- supported Node 24 versions;
- global install;
- project-local install;
- npx;
- execution outside source checkout.

### TASK-0090 - Two independent consumers

- existing repository;
- clean new repository;
- full implementation and completion PR workflow;
- interruption recovery;
- no copied runtime.

### TASK-0091 - Public beta stabilization

- close all P1 findings;
- classify remaining P2 findings;
- execute a defined beta observation period;
- record real operator workflows.

### TASK-0092 - Stable 1.0 rehearsal

- exact version transition;
- stable dist-tag;
- immutable tag;
- GitHub Release;
- provenance;
- post-publish installation;
- rollback and incident rehearsal.

### TASK-0093 - Release Rulden 1.0.0

Only after all stable gates pass independently.

## 21. Public beta entry criteria

A public beta requires:

- public repository governance;
- working private security reporting;
- authenticated npm publisher control;
- verified trusted publishing;
- successful beta publication;
- provenance;
- successful published installation;
- stable CLI help contract;
- closed retry and diagnostic P1 findings;
- truthful public documentation;
- no P0 issue.

## 22. Stable 1.0 entry criteria

Stable 1.0 requires:

- no P0 or P1 issue;
- public package installable through supported paths;
- completed platform matrix;
- two completed independent consumers;
- aligned `next`, `status`, and `pr status`;
- bounded retries;
- sanitized diagnostics;
- active required checks and governance;
- verified private security reporting;
- stable trusted-publishing workflow;
- immutable tag and release;
- provenance and post-publish evidence;
- completed release rehearsal;
- reviewed rollback and incident procedure.

## 23. Reproduction commands

Primary local verification:

    cd /home/remem/templates/ai-project-template
    node --version
    pnpm -C tools/forge-validator verify
    node tools/forge-validator/src/cli.mjs status
    npm -C tools/forge-validator pack --dry-run
    git diff --check

Primary GitHub read-only verification:

    gh repo view ruldenhq/rulden
    gh pr view 164 --repo ruldenhq/rulden
    gh pr view 165 --repo ruldenhq/rulden
    gh release view v0.7.0-beta.1 --repo ruldenhq/rulden
    gh run list --repo ruldenhq/rulden --workflow npm-publish.yml

Primary npm read-only verification:

    npm whoami
    npm org ls ruldenhq --json
    npm view @ruldenhq/cli --json
    npm owner ls @ruldenhq/cli

Remote observations must be repeated before repository publication, npm
publication, release rehearsal, and stable release.

## 24. Final decision

Rulden is a strong internal beta candidate with a functioning workflow and
substantial automated verification.

It is not yet a public beta and is not ready for stable 1.0.0.

After TASK-0084 receives independent Tester and Reviewer acceptance, continue with the next separately approved public-beta readiness task. Publication, visibility changes, npm release actions, and stable-release claims remain unauthorized until their separate gates are satisfied.

### TASK-0082 final review evidence

TASK-0082 final Reviewer verification confirms:

- one multi-attempt retry owner per logical completion or merge recovery operation;
- single-attempt nested discovery without multiplicative retry composition;
- pull-request creation and merge mutation at most once;
- shared secret redaction, ANSI removal, control-character escaping, and deterministic truncation;
- mandatory actionable fields preserved under adversarial maximum-size output;
- 85 focused tests passing;
- 604 canonical tests passing;
- Rulden contract validation passing.

The retry-composition and structured retry-diagnostic findings are closed. TASK-0083 now implements the PR operator routing, runtime parser, generated help, documentation, distribution fixture, and lifecycle-recommendation subset. Canonical verification plus independent Tester and Reviewer evidence are still required before TASK-0083 can be marked complete. TASK-0084 closes the broader public-help and beta exit-code baseline. Machine-readable output and repository-wide non-retry diagnostic normalization remain open.

### TASK-0083 Builder evidence

Current Builder evidence records:

- one canonical PR command contract covering all four public mutation commands;
- zero remaining hard-coded public PR mutation command strings under `tools/forge-validator/src`;
- direct and routed help parity for implementation creation, completion creation, implementation merge, and completion merge;
- completion creation preserving canonical branch derivation when `--branch` is omitted;
- merge `--kind` retained only as a packaged-runtime implementation detail;
- `rulden next` failing closed on `main` until `rulden pr status` establishes delivery;
- `rulden pr status` requiring a positively identified merged implementation PR and synchronized `main` before recommending completion;
- dirty working trees blocking remote PR mutation recommendations;
- installed-style symlink execution and independent npm-compatible tarball installation passing;
- 182 affected focused tests passing with zero failures.

This is Builder evidence only. Full canonical verification and independent Tester and Reviewer artifacts remain pending.

### TASK-0084 Builder evidence

TASK-0084 standardizes public CLI help, missing-argument diagnostics, and the
existing beta exit-code contract without changing package identity, version,
release configuration, or PR mutation behavior.

Builder evidence records:

- one shared `cli-usage.mjs` runtime contract;
- 47 command forms tested with `--help` and `-h` inside and outside a
  repository, for 94 passing help rows;
- explicit help using exit 0, stdout, and empty stderr;
- `verify --help` producing help without executing tests or validation;
- direct-runtime help parity outside a repository;
- installed npm-compatible tarball help and failure parity;
- isolated npm global-prefix installation passing;
- 16 Planner usage probes using beta failure code 1;
- empty `artifact finalize` using exit code 1;
- missing lifecycle IDs reported before malformed-ID validation;
- complete unknown-PR-subcommand diagnostics;
- 68 focused tests passing;
- 623 canonical tests passing;
- Rulden contract validation passing;
- no protected package, lockfile, workflow, role, release, or completed-task
  file changes.

The remaining public CLI limitations are stable machine-readable output,
failure classes more granular than the beta 0/1 contract, and
repository-wide non-retry diagnostic normalization.
