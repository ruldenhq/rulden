---
schema_version: 1
task_id: TASK-0066
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0066 Plan

## Outcome

READY_FOR_APPROVAL

## Summary

TASK-0066 will produce an evidence-backed public identity and a complete public
package contract for the Project Forge open-source core and its future hosted
product.

This task is decision and documentation work only. It must not publish or
reserve anything, rename external resources, alter package/runtime behavior,
change repository visibility, add licensing files, create releases, or modify
ForgePilot.

The Builder will treat naming availability as point-in-time evidence rather
than ownership. Preliminary collision and trademark searches are screening,
not legal clearance.

## Confirmed planning baseline

- Repository: `puffynNeroun/ai-project-template`.
- Branch: `task/TASK-0066-public-identity-package-contract`.
- Definition commit: `e72832c69864c2313968e17002e2ee801c3594a5`.
- Baseline main commit: `38accbc196df97c3427e4cb8e2096b28420cf828`.
- Working tree at Planner start: clean.
- TASK-0065 and its completion lifecycle are already merged.
- Current internal package identity remains `@local/forge-validator@0.6.1`.
- Current binary remains `forge`.
- Existing immutable releases `v0.6.0` and `v0.6.1` must remain unchanged.
- ForgePilot TASK-0014 remains blocked and out of scope.

## Planned files

### Create

- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`
- `.forge/artifacts/TASK-0066/build-report-001.md`
- `.forge/artifacts/TASK-0066/test-report-001.md`
- `.forge/artifacts/TASK-0066/review-report-001.md`

### Update when evidence requires it

- `.forge/tasks/TASK-0066.yaml`
- `docs/TASKS.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/DECISIONS.md`
- `docs/DOGFOODING_BACKLOG.md`

No other files may change.

## Implementation approach

### 1. Preserve evidence classes

The canonical document must label material as one of:

- confirmed repository fact;
- current external evidence with access date;
- inference;
- assumption;
- unresolved risk;
- preliminary legal-screening observation.

External evidence must include enough detail to reproduce the check. Search
snippets alone are insufficient for a final selected identity when an official
registry, repository, product page, RDAP record, or trademark database is
available.

### 2. Reject the current identity system explicitly

Document exact reasons for rejecting or retiring:

- `Forge`;
- `Project Forge`;
- `ForgePilot`;
- `@local/forge-validator`;
- `@forge`;
- the generic `forge` binary.

The analysis must cover npm and CLI collisions, other developer products,
search ambiguity, hosted-product ambiguity, and residual trademark risk.

### 3. Candidate generation

Start with at least the following 30 materially distinct working candidates.
These are research inputs, not approved names and not claims of availability:

1. Pactlane
2. Prooflane
3. Specrail
4. Proofrail
5. Taskloom
6. Traceweave
7. Buildpact
8. Planledger
9. Workledger
10. Commitrail
11. Shiptrace
12. Proofstack
13. Gateweave
14. Pactrail
15. Specpath
16. Proofpath
17. Buildledger
18. Taskledger
19. Commitlane
20. Deliveryrail
21. Veridock
22. Rivetpath
23. Kordra
24. Arcloom
25. Planweave
26. Taskweave
27. Tracepact
28. Specpact
29. Buildtrace
30. Workpact

Builder may add stronger coined candidates, but it must not silently remove the
required audit trail. Every candidate must receive an explicit disposition:
rejected before shortlist, shortlisted, runner-up, or selected.

Names with obvious discovered conflicts must remain in the evidence table as
negative controls rather than being erased.

### 4. Weighted evaluation model

Use a 100-point matrix with fixed weights before scoring:

- Distinctiveness and collision resistance: 16
- Developer-tool positioning and semantic fit: 12
- Pronunciation and spelling reliability: 8
- Memorability: 8
- International usability: 6
- Searchability and SEO: 8
- npm scope/package viability: 8
- GitHub organization/repository viability: 7
- CLI binary viability: 7
- Domain viability: 5
- Social-handle viability: 3
- Preliminary trademark-risk profile: 7
- Hosted-product extensibility: 5

Total: 100.

For each score, preserve a concise rationale. A high aggregate score cannot
override a severe collision, misleading positioning, unmanageable legal risk,
or unusable CLI/package identity.

### 5. Research surfaces

For every shortlisted candidate, inspect and record the access date for:

- npm package and organization/scope surfaces;
- GitHub repositories, users, and organizations;
- exact CLI command collisions in relevant package managers and developer tools;
- exact-name general product search;
- `.com`, `.dev`, and one justified fallback domain through RDAP/registry data;
- major social surfaces where reliable public lookup is possible;
- USPTO and EUIPO basic word-mark search surfaces;
- relevant software/company directories only as supplementary evidence.

Primary and official sources should be preferred, including:

- npm documentation and package pages;
- GitHub documentation, repository pages, and search;
- Node.js release documentation;
- ICANN/RDAP registry data;
- official USPTO and EUIPO search systems;
- official product and repository pages for discovered collisions.

Domain or handle absence in search is not equivalent to guaranteed
availability. No domain, scope, package, organization, account, or mark may be
reserved during TASK-0066.

### 6. Shortlist and final identity tuple

Reduce the candidate inventory to 5-8 shortlisted identities. Then select one
internally consistent tuple containing:

- open-source core product name;
- future hosted-product name;
- proposed GitHub repository name;
- proposed npm scope;
- proposed npm package name;
- proposed CLI binary.

Preserve at least two runner-up tuples and explain why they lost.

The final tuple must avoid dependence on the current repository owner name and
must support future organization ownership without breaking the product model.

### 7. Migration and compatibility contract

Define a complete mapping from:

- Project Forge;
- Forge;
- ForgePilot;
- `@local/forge-validator`;
- `forge` binary;

into the selected identity system.

Specify:

- which old names are documentation aliases only;
- whether any CLI compatibility alias is proposed;
- how alias collisions affect the decision;
- deprecation wording and minimum transition period;
- exact-version migration for ForgePilot;
- how immutable `v0.6.0` and `v0.6.1` evidence retains historical names;
- which actual renames are deferred to later tasks.

No compatibility implementation occurs in TASK-0066.

### 8. Public npm metadata contract

The canonical document must define exact target values or explicit deferred
placeholders for:

- `name`;
- prerelease `version` model;
- `description`;
- `license` placeholder pending TASK-0067;
- `repository`;
- `homepage`;
- `bugs`;
- `keywords`;
- funding policy;
- `engines`;
- supported npm and pnpm usage;
- public publish access;
- provenance expectation;
- `bin` mapping;
- `exports`, if justified;
- `files` allowlist;
- production dependency policy.

The contract must be implementation-ready for TASK-0068 without requiring
TASK-0068 to invent product identity or package policy.

### 9. Package contents contract

Classify repository material into:

- required runtime files;
- required project templates and contracts;
- required operator modules and compatibility adapters;
- public documentation included in the tarball;
- tests and fixtures excluded from the production tarball unless explicitly
  justified;
- repository-only CI, task history, dogfooding evidence, and local material
  excluded from the tarball;
- sensitive or private material that must never ship.

Define deterministic inventory verification against `npm pack --dry-run` and
the packed tarball, but do not modify `package.json` or build the public package
in this task.

### 10. Installation and invocation contract

Define supported consumer paths for both npm and pnpm, including exact-version
local project installation and invocation through package-manager execution.

The contract must require operation without:

- PAT;
- private GitHub access;
- source checkout;
- `NODE_PATH`;
- package linking;
- mandatory global installation.

Global installation may be documented later as optional only if cross-platform
evidence supports it.

### 11. Beta and stable version strategy

Define:

- the first public beta version family;
- prerelease numbering rules;
- the npm dist-tag used for beta;
- exact-version pinning for ForgePilot and other beta consumers;
- prohibition on publishing beta as `latest`;
- immutable publication behavior;
- promotion gates for stable release;
- handling of historical GitHub releases `v0.6.0` and `v0.6.1`.

Do not create a tag or publish a package.

### 12. Node.js support policy

Evaluate at least these options:

- keep Node.js `>=24` for the first beta;
- widen to an actively supported earlier LTS line after compatibility proof;
- define a staged support policy where beta begins narrow and expands only
  after TASK-0069 evidence.

The decision must distinguish current runtime assumptions from proven minimum
compatibility. Unsupported claims based only on syntax inspection are not
acceptable.

### 13. Documentation synchronization

After the canonical identity and package decision exists:

- update product strategy only for confirmed naming and core/hosted boundaries;
- update launch readiness with closed and still-open gates;
- add a durable decision entry;
- update the dogfooding backlog and ForgePilot adoption implications;
- keep all documents consistent with the canonical contract;
- avoid wording that implies publication, reservation, license clearance, or
  public launch already occurred.

## Documentation approach

`docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md` is the canonical decision record.
It should contain:

1. executive decision;
2. evidence taxonomy and research date;
3. current identity rejection analysis;
4. full candidate inventory;
5. weighted criteria and scoring method;
6. shortlist matrix;
7. selected tuple and runner-ups;
8. collision and availability evidence;
9. preliminary trademark-risk disclaimer and residual risks;
10. migration and compatibility contract;
11. npm metadata contract;
12. package contents contract;
13. installation and invocation contract;
14. beta/stable version strategy;
15. Node.js support policy;
16. deferred mutations and next tasks;
17. reproducible source register.

The Builder report must map every substantive conclusion to repository or
external evidence and identify all checks that remain point-in-time only.

## Testing approach

Tester must independently verify:

- exact changed-file boundary;
- at least 25 candidates and 5-8 shortlisted candidates;
- weights total exactly 100;
- every candidate has a disposition;
- selected tuple is internally consistent across all documents;
- npm, GitHub, CLI, domain, social, product, and preliminary trademark surfaces
  are represented for shortlisted and selected candidates;
- sources are dated and reproducible;
- no availability claim is presented as reservation or guarantee;
- no legal-clearance claim is made;
- migration, aliases, deprecation, historical release treatment, ForgePilot
  implications, metadata, files, installation, beta, and Node policies are
  complete;
- protected files and external systems are unchanged;
- no npm, GitHub, domain, social, trademark, release, visibility, or ForgePilot
  mutation occurred;
- canonical Forge verification passes with zero failures.

Tester should re-run selected high-risk collision checks independently rather
than trusting only the Builder's narrative.

## Reviewer approach

Reviewer must reject when:

- the final name is selected primarily by taste without evidence;
- the shortlist or matrix was reverse-engineered to justify a preferred name;
- a serious collision is ignored because a package or domain appears unused;
- scope/package/binary choices are inconsistent;
- hosted naming cannot extend the core identity cleanly;
- legal screening is represented as clearance;
- package metadata or contents policy remains ambiguous;
- Node support is widened without compatibility evidence;
- immutable releases are rewritten or relabeled;
- any external reservation, publication, rename, visibility, license, runtime,
  workflow, release, or ForgePilot mutation occurs;
- documentation contradicts the canonical contract;
- required checks fail.

## Out-of-scope boundaries

TASK-0066 must not:

- publish, reserve, deprecate, or unpublish npm identities;
- purchase or register domains;
- create social accounts or reserve handles;
- file trademark applications or claim legal clearance;
- rename or expose the GitHub repository;
- edit package/runtime/workflow/test implementation;
- add licensing or governance files;
- implement trusted publishing or provenance;
- run the full cross-platform candidate matrix;
- create tags or releases;
- alter immutable release evidence;
- modify ForgePilot or resume TASK-0014.

## Risks and mitigations

### Point-in-time availability drift

Mitigation: date every external check, preserve exact lookup targets, and state
that final reservation/publication requires a fresh preflight.

### Search incompleteness

Mitigation: combine official registries, repository search, direct product
surfaces, RDAP, and preliminary trademark systems. Record unavailable or
inconclusive surfaces explicitly.

### Trademark overstatement

Mitigation: use screening language only and require legal review before broad
commercial adoption.

### Naming bias

Mitigation: freeze weights before scoring, retain rejected candidates, and
preserve runner-ups.

### Package identity fragmentation

Mitigation: approve only a complete tuple, not isolated product, npm, and CLI
names.

### Premature compatibility promises

Mitigation: separate policy from implementation and require TASK-0069 evidence
before widening runtime/platform support.

## Rollback and recovery

Before commit, any failure must restore the exact clean Planner baseline and
remove only the newly created Planner artifact or partial Planner lifecycle
changes.

After a valid Planner commit, do not amend, reset, or rewrite it automatically.
A later failure must preserve the clean valid commit and report the exact
branch, HEAD, working tree, task status, and artifact state.

## Acceptance mapping

- AC-01: baseline and evidence taxonomy.
- AC-02: candidate inventory, shortlist, fixed weights, matrix, dispositions.
- AC-03: selected complete identity tuple and runner-ups.
- AC-04: dated multi-surface collision and preliminary legal screening.
- AC-05: complete npm metadata and files contracts.
- AC-06: npm/pnpm consumer installation and invocation contract.
- AC-07: migration, aliases, deprecation, historical evidence, ForgePilot map.
- AC-08: beta, exact-version, stable gates, immutable releases, Node policy.
- AC-09: canonical document and synchronized permitted documentation.
- AC-10: no forbidden external or implementation mutation.
- AC-11: canonical verification.
- AC-12: complete lifecycle artifact chain.

## Expected outcome

A single evidence-backed identity and package contract is ready for later
licensing, trusted-publishing, cross-platform, and controlled-beta tasks, while
all irreversible or externally visible mutations remain deferred.

## Approval recommendation

Approve this plan.

It gives the Builder a bounded, reproducible decision process and prevents
TASK-0068 or TASK-0070 from inventing identity and package policy at an
irreversible boundary.
