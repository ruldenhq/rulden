---
schema_version: 1
task_id: TASK-0069
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0069 Release Plan

## Summary

Release the already reviewed `@rulden/cli@0.7.0-beta.1` candidate through the
repository-owned `.github/workflows/npm-publish.yml` manual workflow, then
collect reproducible registry, provenance, tarball, and clean-consumer evidence.

The procedure is fail-closed. No workflow dispatch or other external release
mutation may occur until an authorized operator has demonstrated control of the
`@rulden` npm scope or existing package, the exact trusted-publisher mapping,
the public `rulden/rulden` repository, the intended commit on `main`, and the
unchanged TASK-0068 package contract. Any missing, contradictory, or
unreproducible prerequisite produces a blocked Builder report instead of an
attempted publication.

Planning does not publish, configure npm, dispatch GitHub Actions, create a tag
or release, or change package implementation.

## Planned files

### Lifecycle state and evidence

- `.forge/tasks/TASK-0069.yaml`
- `docs/TASKS.md`
- `.forge/artifacts/TASK-0069/plan-001.md`
- `.forge/artifacts/TASK-0069/build-report-001.md`
- `.forge/artifacts/TASK-0069/test-report-001.md`
- `.forge/artifacts/TASK-0069/review-report-001.md`

### Conditional current-state documentation

- `docs/DISTRIBUTION.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`

The documentation files are changed only after registry publication and
verification establish a new public state. The protected workflow, package
metadata, runtime, license, completed task contracts, and completed task
artifacts are read-only inputs.

## Implementation approach

### 1. Establish an evidence baseline

Builder records UTC timestamps and the exact output of read-only identity
checks before any release mutation:

```sh
git status --short --branch
git rev-parse HEAD
git branch --show-current
git remote get-url origin
git rev-parse origin/main
gh repo view rulden/rulden \
  --json nameWithOwner,visibility,defaultBranchRef,url
gh workflow view npm-publish.yml \
  --repo rulden/rulden
node --version
npm --version
pnpm --version
```

The gate passes only when:

- the working tree contains no unreviewed implementation changes;
- the release commit is the intended reviewed commit and equals remote
  `main`;
- the branch is `main`;
- the remote and GitHub repository are exactly `rulden/rulden`;
- the repository is public and its default branch is `main`;
- the manual workflow exists on that commit and has no workflow inputs;
- the package manager versions satisfy the workflow and package requirements.

Builder must not alter, commit, push, or merge source files to manufacture this
state.

### 2. Prove npm namespace and publisher control

An authorized npm operator performs authenticated, read-only checks without
printing credentials:

```sh
npm whoami
npm org ls rulden --json
npm access list packages rulden --json
npm view @rulden/cli --json
npm owner ls @rulden/cli
npm trust list @rulden/cli --json
```

Expected evidence is one of:

1. `@rulden/cli` already exists, is controlled by the intended publisher, does
   not contain `0.7.0-beta.1`, and has the required trusted publisher; or
2. the package is unpublished, the authenticated operator controls the
   `@rulden` scope, and npm permits the exact trusted publisher to be configured
   before the first publication.

The trusted-publisher record must match, case-sensitively:

- provider: GitHub Actions;
- organization/user: `rulden`;
- repository: `rulden`;
- workflow filename: `npm-publish.yml`;
- allowed action: `npm publish`;
- no environment, because the protected workflow declares none.

The Builder report records redacted command results or authenticated npm UI
evidence sufficient for independent review. If the package is absent and npm
does not permit pre-publication trusted-publisher configuration, or if any
control/mapping fact cannot be proved, TASK-0069 is blocked. The fallback must
not be a local publish, a long-lived token, a different workflow, staged
publishing, or an implementation change.

The current npm trusted-publishing contract requires npm CLI 11.5.1 or later,
a supported Node version, a GitHub-hosted runner, exact repository metadata,
and `id-token: write`. npm documents the current configuration and verification
surface at:

- https://docs.npmjs.com/trusted-publishers/
- https://docs.npmjs.com/cli/v11/commands/npm-trust/

### 3. Revalidate the immutable release candidate

Before dispatch, Builder checks the protected TASK-0068 outputs without
changing them:

```sh
node - <<'NODE'
const fs = require('node:fs');
const pkg = JSON.parse(
  fs.readFileSync('tools/forge-validator/package.json', 'utf8'),
);

const expected = {
  name: '@rulden/cli',
  version: '0.7.0-beta.1',
  private: false,
  license: 'Apache-2.0',
  engines: { node: '>=24 <25' },
  bin: { rulden: './src/cli.mjs' },
  dependencies: { yaml: '2.9.0' },
  publishConfig: { access: 'public' },
};

for (const [key, value] of Object.entries(expected)) {
  if (JSON.stringify(pkg[key]) !== JSON.stringify(value)) {
    throw new Error(`Unexpected package contract for ${key}`);
  }
}

if ('forge' in pkg.bin || 'main' in pkg || 'exports' in pkg) {
  throw new Error('Unexpected public compatibility or library surface');
}
NODE
pnpm -C tools/forge-validator verify
(cd tools/forge-validator && npm pack --dry-run --json)
```

The dry-run JSON must identify `@rulden/cli@0.7.0-beta.1`, the `rulden`
binary, Apache-2.0 license, approved runtime source, package README, package
LICENSE, no bundled dependencies, and no tests, lockfiles, workflows,
credentials, Forge lifecycle data, or repository-private files.

Builder compares the candidate inventory and relevant metadata to the accepted
TASK-0068 build, test, and review artifacts. Any difference, test failure, or
version already present in the registry blocks dispatch.

### 4. Snapshot registry state immediately before dispatch

Builder captures:

```sh
npm view @rulden/cli versions --json
npm view @rulden/cli dist-tags --json
npm view @rulden/cli@0.7.0-beta.1 --json
```

For a new package, a registry `404` is acceptable only when the authenticated
scope-control and trusted-publisher gates above passed. For an existing package,
`0.7.0-beta.1` must be absent. Record the complete pre-publish dist-tag object;
in particular, record whether `latest` is absent or its exact prior value.

Because npm assigns `latest` by default when no tag is supplied, any uncertainty
about the workflow's explicit `beta` tag is a release blocker.

### 5. Obtain the release mutation checkpoint

The Builder report presents all preflight evidence and the exact release commit
to the authorized human operator. Dispatch is permitted only after the operator
confirms that this irreversible public publication should proceed.

If approval is withheld, expires because relevant registry/repository state
changes, or preflight output is stale, Builder stops or re-runs the complete
preflight. Approval does not authorize any publication method other than the
existing repository-owned manual workflow.

### 6. Dispatch and monitor the protected workflow once

After all gates and the mutation checkpoint pass, Builder runs:

```sh
gh workflow run npm-publish.yml \
  --repo rulden/rulden \
  --ref main
```

Builder resolves the newly created run by workflow, event, branch, creation
time, and expected head SHA, then records its immutable run ID and URL. It
monitors that exact run:

```sh
gh run view RUN_ID \
  --repo rulden/rulden \
  --json attempt,conclusion,createdAt,databaseId,event,headBranch,headSha,jobs,status,url,workflowName
gh run watch RUN_ID \
  --repo rulden/rulden \
  --compact \
  --exit-status
gh run view RUN_ID \
  --repo rulden/rulden \
  --log
```

The run must report `workflow_dispatch`, `main`, the preflight SHA, the expected
workflow, and a successful conclusion. Do not dispatch a second run or rerun a
failed run until registry state is rechecked: publication may have succeeded
before a later step or reporting failure. Never reuse or overwrite a published
version.

### 7. Verify registry metadata, tags, tarball, and provenance

After a successful run, Tester independently records:

```sh
npm view @rulden/cli@0.7.0-beta.1 \
  name version dist.tarball dist.integrity dist.shasum repository engines bin license dependencies --json
npm view @rulden/cli dist-tags --json
npm view @rulden/cli versions --json
npm pack @rulden/cli@0.7.0-beta.1 --json
```

The package name and version must be exact; `beta` must point exactly to
`0.7.0-beta.1`; `latest` must remain byte-for-byte equal to its pre-publish
value, including remaining absent; and metadata must match TASK-0068.

Tester inspects the registry-downloaded tarball, records its filename, size,
SHA-256, registry integrity and shasum, and full sorted inventory, and compares
the inventory to the accepted candidate contract. No unexpected bundled
dependency or private repository file may appear.

Tester verifies the npm provenance badge/details and records:

- build environment;
- build summary and exact GitHub workflow run;
- source commit;
- build file `.github/workflows/npm-publish.yml`;
- public transparency-log entry.

The source commit and workflow run must equal the Builder evidence. npm's
official provenance verification procedure is documented at
https://docs.npmjs.com/viewing-package-provenance/.

### 8. Verify a clean public-registry consumer

Tester uses a new temporary directory outside the source checkout, clears
`NODE_PATH`, does not use package linking, and installs only from the public npm
registry:

```sh
release_consumer_dir="$(mktemp -d)"
cd "$release_consumer_dir"
npm init -y
npm install --save-exact \
  --registry=https://registry.npmjs.org/ \
  @rulden/cli@0.7.0-beta.1
npm ls @rulden/cli --all
npm exec -- rulden --version
npm exec -- rulden --help
npm audit signatures
```

Expected version output is exactly `0.7.0-beta.1`; help must identify Rulden and
the supported `rulden` command surface. The installed package must resolve from
the temporary consumer, expose `node_modules/.bin/rulden`, contain no `forge`
binary, and not reference the source checkout.

If macOS and Windows clean-runner evidence is available without changing
protected workflow files, Tester repeats the same registry install, version,
help, binary, and source-independence assertions there and records platform,
Node, and npm versions. Lack of such evidence must be reported explicitly
rather than represented as cross-platform proof.

### 9. Preserve lifecycle separation

- Builder owns preflight, the authorized workflow dispatch, workflow evidence,
  and `build-report-001.md`.
- Tester independently owns registry, provenance, tarball, installation, CLI,
  and canonical verification evidence in `test-report-001.md`.
- Reviewer evaluates all acceptance criteria, changed-file boundaries,
  historical immutability, and release evidence in `review-report-001.md`.
- A human delivery approval remains required before PR/completion stages.

No stage may be skipped because publication succeeded.

## Documentation approach

Only after successful independent verification:

- update `docs/DISTRIBUTION.md` from candidate/unpublished language to the exact
  verified public beta state, including exact installation commands, `beta`
  tag, provenance, workflow run, and immutable-version recovery rules;
- update `docs/PUBLIC_LAUNCH_READINESS.md` only for gates actually closed by
  evidence, preserving the historical TASK-0064 audit and all remaining
  blockers;
- update `.forge/tasks/TASK-0069.yaml` and `docs/TASKS.md` only through normal
  lifecycle transitions.

If publication is blocked or fails, current public documentation must not claim
that the package exists. The lifecycle artifacts record the blocker and the
observed registry state instead.

## Testing approach

Required verification is:

1. canonical `pnpm -C tools/forge-validator verify`;
2. exact package metadata assertion;
3. `npm pack --dry-run --json` candidate inspection;
4. pre-publication versions and complete dist-tag snapshot;
5. successful workflow-run identity, SHA, event, job, and log evidence;
6. exact post-publication name, version, access, metadata, and `beta` tag;
7. proof that `latest` did not change;
8. registry tarball digest and complete inventory comparison;
9. provenance linkage to the exact public commit and publishing workflow;
10. clean public-registry installation outside the source checkout;
11. exact `rulden --version` and expected help output;
12. registry signature/provenance audit;
13. final canonical verification;
14. allowed/protected-file boundary and historical artifact immutability;
15. `git status --short` and `git diff --check`.

Any failed or inconclusive check is `FAIL` or `BLOCKED`, never an assumed pass.
Tester must distinguish immutable release facts from transient registry
propagation delays and may retry only read-only verification.

## Out-of-scope boundaries

This plan does not authorize:

- any package, binary, license, engine, dependency, metadata, or tarball-content
  change;
- edits to `.github/workflows/npm-publish.yml` or any other protected file;
- a stable release, `latest` tag mutation, or any version other than
  `0.7.0-beta.1`;
- local publication, a long-lived npm token, or an alternate publishing route;
- a Git tag or GitHub Release, because neither is required by the protected
  manual beta workflow;
- package overwrite, version reuse, unpublish, deprecation, dist-tag repair, or
  automatic retry after ambiguous publication;
- repository rename/visibility mutation, npm organization creation, membership
  changes, or unrelated public-launch work;
- unrelated features, refactors, or completed historical evidence changes;
- bypassing Builder, Tester, Reviewer, human delivery approval, PR, or
  Completion stages.

## Expected outcome

If every gate passes, npm publicly serves the immutable
`@rulden/cli@0.7.0-beta.1` release under the `beta` dist-tag, `latest` remains
unchanged, provenance links the package to the exact reviewed `rulden/rulden`
commit and workflow run, the registry tarball matches the TASK-0068 contract,
and a clean external consumer can run `rulden --version` and `rulden --help`.

The task then contains complete plan, build, test, and review evidence and
continues through the normal human approval, PR, and Completion stages.

If any prerequisite or post-publication assertion cannot be proved, the
expected outcome is a precise fail-closed lifecycle artifact with no
unauthorized fallback mutation.

## Outcome

READY_FOR_APPROVAL
