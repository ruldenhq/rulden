---
schema_version: 1
task_id: TASK-0070
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0070 Implementation Plan

## Summary

Prepare the current local `@ruldenhq/cli@0.7.0-beta.1` candidate for safe public exposure before any GitHub repository transfer or npm publication.

The implementation will align the active product experience around Rulden, establish truthful public onboarding and security documentation, prove an isolated global installation path, update the current Pages demonstration, and harden public-facing GitHub Actions references.

Historical Forge task contracts, artifacts, completed release evidence, and the `.forge` v1 storage namespace remain unchanged. The `.forge` name is treated as an intentional compatibility namespace, not as the current product identity.

This task performs only local, reviewable repository changes. It does not transfer or expose a repository, configure npm publishing, dispatch workflows, publish a package, create releases, or mutate any external service.

## Planned files

### Lifecycle and evidence

- `.forge/tasks/TASK-0070.yaml`
- `.forge/artifacts/TASK-0070/plan-001.md`
- `.forge/artifacts/TASK-0070/build-report-001.md`
- `.forge/artifacts/TASK-0070/test-report-001.md`
- `.forge/artifacts/TASK-0070/review-report-001.md`
- `docs/TASKS.md`

### Public onboarding and governance

- `README.md`
- `tools/forge-validator/README.md`
- `SECURITY.md`
- `CHANGELOG.md`
- `docs/releases/v0.7.0-beta.1.md`
- other current files under `docs/` only where required to remove stale public identity, installation, release, or product claims
- `.forge/README.md`

### Active Rulden experience

- current runtime modules under `tools/forge-validator/src/`
- current tests under `tools/forge-validator/test/`
- current prompt templates under `.forge/prompts/`
- current role documentation under `.forge/roles/`
- current operator compatibility scripts under `scripts/operator/`
- current Pages files under `docs/pages-demo/`

### Public CI hardening

- `.github/workflows/forge-contracts.yml`
- `.github/workflows/pages.yml`

Protected package metadata, lockfiles, licenses, publishing workflow, security history workflow, workflow schema, completed task evidence, and historical release notes remain read-only.

## Implementation approach

### 1. Establish an immutable baseline

Before changing implementation files, Builder will record:

- `git status --short --branch`
- `git diff --check`
- `git diff --name-only`
- `git ls-files --others --exclude-standard`
- `pnpm -C tools/forge-validator verify`
- npm pack dry-run from `tools/forge-validator` using a writable temporary cache

Builder will also record checksums or Git object identities for:

- completed TASK-0001 through TASK-0069 contracts and artifacts;
- historical release notes through `v0.6.1`;
- root and package license files;
- `tools/forge-validator/package.json`;
- `tools/forge-validator/pnpm-lock.yaml`;
- `.github/workflows/npm-publish.yml`;
- `.github/workflows/security-history-scan.yml`;
- `.forge/project.yaml`;
- `.forge/workflows/`.

These files must remain unchanged.

### 2. Inventory and classify current Forge references

Search the complete current repository, excluding `.git`, generated coverage, dependencies, packed tarballs, and immutable historical evidence.

Classify every remaining Forge reference into one of four groups:

1. active user-facing product text that must become Rulden;
2. active command guidance that must use the `rulden` executable;
3. intentional `.forge` v1 compatibility namespace references that must remain and be documented;
4. immutable historical evidence that must remain unchanged.

Examples of active surfaces include:

- CLI help and headings;
- lifecycle status and next-action output;
- PR and release operator guidance;
- generated prompt headings and commands;
- operator compatibility-script help;
- current README and docs;
- current test descriptions and expected output;
- the Pages demonstration;
- active internal identifiers or temporary paths that still incorrectly expose Forge as the current product.

Targeted renaming of active internal symbols is permitted when needed to remove current product-brand leakage, but broad architecture changes are not.

If an active reference requiring correction exists only in a protected or non-allowed file, Builder must stop and report the exact contract conflict instead of editing outside scope.

### 3. Align the active runtime and generated guidance

Update current runtime output so installed users consistently see:

- product: Rulden;
- executable: `rulden`;
- command examples beginning with `rulden`;
- current headings such as `Rulden Lifecycle Status`, `Rulden Next`, and `Rulden Planner Prompt`.

Update the corresponding tests at the same time.

Preserve:

- CLI command behavior;
- argument parsing;
- exit statuses;
- repository discovery;
- lifecycle transitions;
- PR safety checks;
- artifact schemas;
- task schemas;
- `.forge` paths;
- compatibility adapters;
- package name, binary and version.

No temporary compatibility alias named `forge` will be added to package metadata.

### 4. Document the `.forge` v1 compatibility namespace

Current documentation must explain that:

- the product and CLI are Rulden;
- `.forge` is the established version-1 repository protocol namespace;
- keeping `.forge` avoids breaking existing repositories and historical evidence;
- `.forge` should not be interpreted as the current public product name;
- namespace migration, if ever introduced, requires a separate compatibility design and migration task.

No directory, task contract, artifact path, workflow reference, or consumer fixture will be migrated from `.forge` during TASK-0070.

### 5. Rewrite public onboarding

Rewrite the root README as the primary public product entry point.

It must include:

- what Rulden does;
- prerelease status;
- Node.js requirement `>=24 <25`;
- exact global installation using `npm install -g @ruldenhq/cli@0.7.0-beta.1`;
- initial checks using `rulden --version` and `rulden --help`;
- a minimal first repository workflow;
- supported exact project-local installation;
- core commands;
- lifecycle overview;
- `.forge` compatibility explanation;
- limitations of the beta;
- links to security, contribution, changelog and release information;
- repository identity `ruldenhq/rulden`;
- no assertion that npm publication or GitHub transfer has already happened.

Rewrite the package README for npm consumers rather than repository maintainers. It must remain usable when read from the packed tarball without requiring access to internal repository documents.

Remove from active onboarding:

- `puffynNeroun/ai-project-template`;
- the internal Pixardia roadmap;
- the stale 214-test statement;
- claims that global installation is unnecessary or unsupported;
- instructions dependent on the source checkout;
- current product descriptions that present Forge as the installed product;
- unverified claims about public repository, package, provenance, release or domain state.

Do not replace stale fixed test counts with another manually maintained count unless it is generated or explicitly identified as point-in-time evidence.

### 6. Add an isolated global installation contract

Extend the distribution contract tests with an isolated npm global-prefix installation.

The test will:

1. pack the candidate using a writable temporary npm cache;
2. create a new temporary global prefix;
3. install the tarball with an exact command equivalent to `npm install --global --prefix TEMP_PREFIX TARBALL`;
4. resolve the generated executable in a platform-aware way;
5. run the executable from outside the source checkout;
6. verify exact `rulden --version` output;
7. verify `rulden --help`;
8. run representative repository-aware commands against an isolated fixture;
9. prove package and `yaml` resolution come from the installed global package;
10. remove temporary files after the test.

The test must not:

- install from the public npm registry;
- rely on a repository-local `node_modules`;
- use the source CLI entry point directly;
- mutate the developer's actual global npm installation;
- depend on the caller's globally installed Rulden;
- change package metadata or package inventory.

The existing project-local packed-tarball consumer test remains supported.

### 7. Add truthful security and release documents

Create `SECURITY.md` with:

- supported-version policy appropriate for a prerelease project;
- instructions not to disclose vulnerabilities in public issues;
- the current available private reporting path only if it is real;
- a truthful temporary contact path if GitHub private vulnerability reporting is not yet configured;
- expected response language without unsupported service-level guarantees;
- scope and safe-harbor expectations;
- an explicit statement that repository-level private vulnerability reporting will be verified during the later GitHub readiness task.

Create `CHANGELOG.md` using a clear prerelease format. It must preserve historical release facts and distinguish released versions from the unpublished local `0.7.0-beta.1` candidate.

Create `docs/releases/v0.7.0-beta.1.md` as candidate release notes. It must describe:

- the Rulden identity transition;
- the `@ruldenhq/cli` candidate;
- the `rulden` executable;
- supported Node version;
- major lifecycle and distribution capabilities;
- known beta limitations;
- the fact that external publication and repository transfer are not completed by TASK-0070.

The document must not falsely label the candidate as published or released.

### 8. Update current Pages and operator surfaces

Update the Pages demonstration so active content, accessibility labels and links use:

- Rulden;
- `rulden`;
- `ruldenhq/rulden`;
- the current public-facing documentation model.

Do not claim that the target repository or domain is already live unless the Builder can verify the claim without external mutation.

Update operator compatibility help and current prompt/role surfaces to direct users to Rulden commands while preserving the thin-adapter architecture and existing behavior.

### 9. Pin public workflow actions immutably

For `.github/workflows/forge-contracts.yml` and `.github/workflows/pages.yml`:

- resolve the intended official action releases to immutable full commit SHAs;
- verify the source repository and release mapping;
- retain a trailing version comment for maintainability;
- preserve current trigger behavior;
- preserve least-privilege permissions;
- preserve Node 24 and pnpm setup;
- preserve all current commands and Pages deployment behavior;
- do not introduce secrets or broaden permissions.

Record the reviewed tag-to-SHA mapping in the Builder report.

Do not edit the already protected npm publishing or security history workflows.

### 10. Re-run complete identity and scope audits

After implementation, repeat repository-wide searches for:

- `Forge`;
- `forge`;
- `puffynNeroun/ai-project-template`;
- `@rulden/cli`;
- `rulden/rulden`;
- stale test-count claims;
- global-installation denial;
- Pixardia onboarding content.

Every remaining match must be classified as:

- immutable historical evidence;
- an intentional `.forge` v1 compatibility path;
- a historical release fact;
- or an explicitly justified compatibility implementation detail.

Any unexplained active match fails the task.

Also verify the exact changed-file set against `allowed_files` and confirm that all protected files are unchanged.

## Documentation approach

Documentation will distinguish four states clearly:

1. Historical state - Forge was the former product identity and remains in immutable historical evidence.
2. Compatibility state - `.forge` remains the version-1 repository protocol namespace.
3. Current local candidate - the product is Rulden, the executable is `rulden`, and the local package candidate is `@ruldenhq/cli@0.7.0-beta.1`.
4. Future external state - GitHub transfer, public repository settings, npm trusted publishing, provenance and registry publication remain separate tasks and are not claimed as completed.

Root documentation will optimize for a new user. Package documentation will optimize for a user reading npm package contents. Internal operational details will remain outside the primary quick-start path.

Historical task artifacts and release notes will not be rewritten to make past events appear to have used the Rulden name.

## Testing approach

Builder and Tester will run at minimum:

1. `pnpm -C tools/forge-validator verify`
2. CLI identity checks for `--version`, `--help`, `status`, and `next`
3. prompt and compatibility-script help checks
4. existing project-local tarball installation tests
5. the new isolated global-prefix tarball installation test
6. workflow smoke tests
7. task and artifact contract validation
8. shell syntax checks for modified scripts
9. YAML parsing and static permission review for modified workflows
10. immutable action-reference checks
11. package metadata assertions
12. npm pack dry-run inspection
13. exact tarball inventory comparison proving the approved 26-entry inventory is unchanged
14. repository-wide current-identity search
15. old-identity and stale-claim search
16. historical and protected-file integrity comparison
17. exact changed-file allowlist review
18. `git diff --check`
19. `git status --short --branch`

Required expected results:

- canonical test suite passes;
- contract validation passes;
- both local and isolated global packed-tarball installs pass;
- `rulden --version` prints only `0.7.0-beta.1`;
- active runtime and documentation use Rulden;
- package metadata and 26-entry tarball inventory remain unchanged;
- modified workflows use reviewed immutable action SHAs;
- historical evidence remains unchanged;
- no external service mutation occurs.

## Out-of-scope boundaries

This plan does not authorize:

- GitHub repository creation, transfer, rename, deletion or visibility changes;
- GitHub rulesets, branch protection, environments, secrets, variables, private vulnerability settings, Pages domains or repository metadata changes;
- npm organization, package ownership or trusted-publisher configuration;
- npm publish, stage, unpublish, deprecate or dist-tag operations;
- workflow dispatch or rerun;
- tokens, credentials, authentication files or secret material;
- branches, commits, pushes, pull requests, merges, tags or GitHub Releases;
- changing package name, package version, binary, license, Node support, dependency versions, npm access or approved package inventory;
- editing `.github/workflows/npm-publish.yml`;
- editing `.github/workflows/security-history-scan.yml`;
- editing completed TASK-0001 through TASK-0069 contracts or artifacts;
- rewriting historical release notes;
- renaming or migrating `.forge`;
- adding a `forge` package binary alias;
- unrelated product functionality;
- broad architecture refactoring;
- claims that external launch steps have already succeeded.

Any required change outside these boundaries blocks implementation and requires an explicit task-contract decision.

## Expected outcome

The repository contains a locally consistent and independently verifiable Rulden beta candidate.

A new user can understand the product, install the exact candidate globally or locally from a package source, run the `rulden` executable, understand the `.forge` compatibility namespace, find truthful security and release information, and follow current Rulden guidance without encountering active legacy product identity.

The candidate retains:

- package `@ruldenhq/cli`;
- version `0.7.0-beta.1`;
- executable `rulden`;
- Apache-2.0;
- Node.js `>=24 <25`;
- `yaml@2.9.0`;
- public npm access;
- the approved 26-entry tarball inventory;
- all existing lifecycle and safety behavior.

TASK-0070 will then be ready for Builder, Tester and Reviewer evaluation. GitHub transfer, repository configuration, npm trusted publishing, public publication, provenance verification and public-registry consumer testing remain explicitly deferred to later tasks.
