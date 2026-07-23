---
schema_version: 1
task_id: TASK-0067
artifact_type: plan
attempt: 1
producing_role: planner
outcome: READY_FOR_APPROVAL
input_artifacts:
  []
---

# TASK-0067 Plan

## Outcome

READY_FOR_APPROVAL

## Objective

Establish a reproducible engineering ownership, provenance, attribution, and
licensing baseline for public Rulden distribution. The task must either adopt
one exact SPDX license and only the legal/attribution files required by the
evidence, or end with an explicit BLOCKED result and a bounded remediation
path. It must not perform package migration, publication, repository visibility
changes, namespace reservation, or any other external mutation.

This is an engineering license review and preliminary legal-risk assessment,
not a formal legal opinion.

## Confirmed Planner baseline

- Repository: `puffynNeroun/ai-project-template`.
- Local repository: `/home/remem/templates/ai-project-template`.
- Definition branch: `task/TASK-0067-rulden-ownership-licensing`.
- Definition commit: `459bcd5736b8e4bb45892cf989032d5edfe99b8b`.
- Baseline main commit: `2fd07bcac15b89cfbcd6baa73753c97eb9cecf6b`.
- Definition working tree: clean.
- TASK-0066 and its completion lifecycle are merged and post-task verification
  passed.
- Current package remains internal: `@local/forge-validator@0.6.1`, private,
  binary `forge`, Node.js `>=24`.
- No root `LICENSE`, `NOTICE`, `AUTHORS`, `COPYING`, or project attribution file
  exists.
- Git and GitHub contributor evidence currently identifies one repository
  author identity, `puffynNeroun`, across 597 commits. This is authorship
  evidence only and does not establish copyright ownership.
- Current runtime dependency evidence includes `yaml@2.9.0`; no bundled
  dependencies are declared.
- The current dry-run package inventory contains 25 entries.
- Canonical verification baseline: 555 passing tests, zero failures.
- Existing `v0.6.0` and `v0.6.1` tags, releases, assets, checksums, historical
  tasks, artifacts, commits, and naming are immutable evidence.

## Evidence taxonomy

Every material conclusion must be labelled as one of:

1. confirmed repository fact;
2. user-confirmed ownership or provenance fact;
3. official third-party source fact;
4. engineering inference;
5. unresolved assumption;
6. preliminary legal-risk observation;
7. formal legal question requiring qualified counsel.

No inference may be presented as ownership proof, permission, legal clearance,
or a formal legal opinion.

## User confirmation gate

Before the Builder may conclude READY or add an adopted license, the user must
answer and explicitly confirm the following facts:

1. Whether the repository and all original project materials were created for
   the user's own project rather than as employee work, work-for-hire, client
   deliverables, university-owned work, or material governed by another
   agreement.
2. Whether any employer, client, school, collaborator, contractor, or other
   person or organization may claim ownership or approval rights.
3. Whether any source code, scripts, workflows, prompts, role contracts,
   templates, documentation, schemas, fixtures, tests, examples, Pages assets,
   icons, screenshots, archives, or release materials were copied or adapted
   from an external project, course, repository, article, answer, template, or
   proprietary source.
4. Which content was substantially AI-assisted or AI-generated, which tools
   were used where known, and whether any tool or account terms impose relevant
   restrictions.
5. Whether any credentials, private client data, confidential material,
   personal data, third-party trademarks, proprietary screenshots, or
   non-distributable assets remain in the repository.
6. The intended copyright-holder wording if ownership is confirmed, including
   whether it should name the user personally, a legal entity, or remain
   unresolved pending entity formation or legal advice.
7. Whether external contributions should be temporarily closed for beta, or
   accepted under inbound-equals-outbound with DCO or another model.

Any material unanswered or contradictory ownership/provenance item blocks
license adoption rather than being silently assumed.

## Planned implementation sequence

### 1. Reconfirm exact execution baseline

The Builder must re-check branch, HEAD, clean tree, task status, local and live
remote main synchronization, open PRs, existing artifact attempts, current
package metadata, and canonical verification before editing files.

### 2. Build the repository content inventory

Create a reproducible inventory in `docs/OWNERSHIP_AND_LICENSING.md` covering:

- runtime source and CLI entrypoints;
- shell/operator/security scripts;
- GitHub Actions workflows and external actions;
- `.forge` project, workflow, role, prompt, task, and artifact contracts;
- templates and generated/scaffolded material;
- tests, fixtures, schemas, and sample data;
- product, workflow, strategy, release, and operational documentation;
- GitHub Pages HTML, CSS, and JavaScript assets;
- package metadata and dry-run tarball contents;
- release notes and immutable release evidence;
- binary, archive, image, icon, screenshot, or other asset classes;
- ignored or generated files relevant to distribution.

For each materially distinct class, record representative paths, distribution
relevance, provenance status, and final disposition.

### 3. Build authorship, contribution, and ownership evidence

Record Git authors, committers, GitHub contributors, co-authored trailers,
external pull requests, bots, and ambiguous identities. Keep Git authorship
separate from copyright ownership. Add the user's explicit confirmations and
identify any facts that cannot be independently established.

### 4. Classify provenance and third-party material

Classify relevant material as:

- original human-authored;
- AI-assisted;
- generated/scaffolded;
- adapted from a template;
- copied from upstream;
- third-party;
- unclear origin;
- non-distributable;
- requiring attribution or permission.

Assign one disposition to each material issue:

- distributable as-is;
- distributable with attribution;
- replace;
- remove;
- obtain permission;
- block public distribution pending clarification.

Do not infer provenance from writing or coding style.

### 5. Inventory dependency, action, and downloaded-tool licenses

Verify current metadata and official upstream license sources for:

- direct production dependencies;
- development dependencies;
- bundled and package-distributed transitive dependencies;
- GitHub Actions referenced by workflows;
- Gitleaks and any other downloaded scanner/tool;
- separately invoked system tools where redistribution is not occurring.

For every item, distinguish whether it is bundled, distributed in the package,
used only during development/CI, or downloaded/executed separately. Record
license, source, version or immutable reference, attribution requirements,
NOTICE implications, and compatibility concerns.

### 6. Perform official-source license research

Use current primary sources only for load-bearing legal/license facts:

- SPDX license identifiers and texts;
- OSI approval records;
- the official MIT and Apache-2.0 license texts;
- Apache Software Foundation guidance for NOTICE and modification notices;
- official dependency repositories/package metadata;
- official GitHub documentation for contribution mechanisms where relevant;
- official DCO text and official CLA material if those models remain candidates.

Record access dates and source references. Blogs may be used only as secondary
context and may not determine the decision.

### 7. Evaluate candidate project licenses

Compare Apache-2.0 and MIT against the verified evidence. Add another SPDX
candidate only if a concrete repository or product requirement makes it
necessary. Evaluate:

- permission scope and conditions;
- explicit patent grant and patent termination;
- preservation of copyright/license notices;
- NOTICE obligations;
- modification notice obligations;
- dependency compatibility;
- commercial and hosted-product use;
- contribution model;
- package metadata requirements;
- operational complexity and public onboarding clarity.

The selected license must follow from the evidence, not from the earlier
provisional Apache-2.0 recommendation.

### 8. Decide legal and attribution files

Based on the adopted decision, create or intentionally omit only the necessary
files from the task allowlist:

- `LICENSE`;
- `NOTICE`;
- `THIRD_PARTY_NOTICES.md`;
- `CONTRIBUTING.md`;
- package and README license metadata;
- narrowly required source headers or notices.

Do not add mechanical headers to every source file. Do not modify runtime code,
tests, lockfiles, workflows, release notes, historical artifacts, or immutable
release evidence.

### 9. Decide the beta contribution model

Choose and document one beta-stage model:

- temporarily no external contributions;
- inbound-equals-outbound under the repository license;
- inbound-equals-outbound plus DCO;
- CLA only if a demonstrated legal/organizational need justifies the added
  process.

The plan's default engineering recommendation is inbound-equals-outbound plus a
DCO for accepted external contributions, but the Builder must not adopt it
without confirming the user's operational preference and ensuring the required
mechanism is in scope. If implementation would require workflow or repository
settings outside the allowlist, document the decision and defer enforcement to
a separate task.

### 10. Align canonical metadata and strategy documents

Update only evidence-supported fields in permitted files so the repository,
package, README, identity contract, product strategy, launch readiness,
decisions, and dogfooding backlog agree on:

- adopted SPDX license or BLOCKED status;
- copyright-holder wording;
- required notices and attribution;
- contribution policy;
- remaining legal and public-launch blockers;
- clear separation from TASK-0068 package and binary migration.

Do not rename the current package or binary in this task.

### 11. Validate independently

The Builder must run focused checks and canonical verification. The Tester must
independently reconstruct the changed-file inventory, validate every acceptance
criterion, re-check official-source claims, and verify that legal files and
metadata match the selected decision. The Reviewer must independently assess
whether the evidence supports READY or BLOCKED and whether any legal certainty
is overstated.

## Planned files

### Required create

- `docs/OWNERSHIP_AND_LICENSING.md`
- `.forge/artifacts/TASK-0067/build-report-001.md`
- `.forge/artifacts/TASK-0067/test-report-001.md`
- `.forge/artifacts/TASK-0067/review-report-001.md`

### Create only when evidence requires

- `LICENSE`
- `NOTICE`
- `THIRD_PARTY_NOTICES.md`
- `CONTRIBUTING.md`

### Update only when evidence requires

- `.forge/tasks/TASK-0067.yaml`
- `docs/TASKS.md`
- `README.md`
- `tools/forge-validator/package.json`
- `tools/forge-validator/README.md`
- `docs/PUBLIC_IDENTITY_AND_PACKAGE_CONTRACT.md`
- `docs/PUBLIC_PRODUCT_STRATEGY.md`
- `docs/PUBLIC_LAUNCH_READINESS.md`
- `docs/DECISIONS.md`
- `docs/DOGFOODING_BACKLOG.md`

No file outside the task allowlist may change. A needed change outside the
allowlist is a blocker or a separate task, not silent scope expansion.

## Acceptance-criterion execution mapping

- AC-01: exact baseline and lifecycle evidence sections.
- AC-02: reproducible repository content inventory.
- AC-03: authorship inventory plus explicit user confirmation record.
- AC-04: provenance classification and disposition table.
- AC-05: dependency/action/tool license inventory and distribution analysis.
- AC-06: candidate comparison and exact SPDX decision or BLOCKED outcome.
- AC-07: exact legal-file creation/omission decision.
- AC-08: beta contribution model decision and enforcement boundary.
- AC-09: metadata and canonical-document consistency checks.
- AC-10: complete canonical evidence register with official sources and exact
  revision.
- AC-11: negative external-mutation and immutable-evidence checks.
- AC-12: focused checks, full verify, changed-file boundary, and complete
  artifact-chain validation.

## Focused validation strategy

At minimum, the Builder and independent validation stages must verify:

1. exact branch, HEAD, clean tree, and changed-file inventory;
2. no file outside `allowed_files` changed;
3. no protected or immutable path changed;
4. all expected legal and attribution files are either present with a recorded
   reason or absent with a recorded reason;
5. every adopted SPDX identifier and package metadata value is consistent;
6. all third-party items have a source, version/reference, license, distribution
   classification, and disposition;
7. user confirmations are quoted or accurately summarized and unresolved items
   are not converted into facts;
8. no publish, tag, release, namespace, visibility, rename, transfer, or
   ForgePilot mutation occurred;
9. `pnpm -C tools/forge-validator validate` passes;
10. `pnpm -C tools/forge-validator verify` passes with zero failures;
11. the latest plan/build/test/review artifact chain is structurally valid and
    evidence-linked.

## Stop and BLOCKED conditions

The Builder must stop license adoption and produce a bounded BLOCKED result if:

- the user cannot confirm ownership or authority to license a material portion
  of the repository;
- copied/adapted material has unclear or incompatible terms;
- required third-party attribution cannot be reconstructed;
- confidential, employer/client-owned, or non-distributable material remains;
- dependency or bundled-content compatibility cannot be established;
- the correct copyright holder cannot be stated without invention;
- implementing the required legal/compliance mechanism needs a protected or
  out-of-scope mutation;
- official sources materially conflict and the conflict cannot be resolved by
  engineering analysis.

A BLOCKED outcome must identify exact affected paths or content classes, the
missing evidence or permission, and the smallest remediation task.

## Rollback and safety

- Validate before every lifecycle mutation.
- Add only exact expected paths; use `git add -f` only for the expected ignored
  lifecycle artifact.
- Never use `git add .` for this task.
- Do not modify completed task evidence or historical releases.
- Do not perform push, PR, merge, publish, tag, release, rename, transfer,
  visibility, namespace, domain, social, or ForgePilot mutations without a
  later explicit authorization.
- If the tree becomes dirty outside the expected boundary, stop and report the
  exact inventory. Do not stash, clean, reset, or delete automatically.

## Planner conclusion

The task is sufficiently bounded and testable to proceed to Builder only after
this plan is committed and the user provenance/ownership confirmation gate is
handled explicitly. The Builder may conduct evidence gathering before all
answers are available, but it may not adopt a license or claim READY while any
material ownership or provenance question remains unresolved.
