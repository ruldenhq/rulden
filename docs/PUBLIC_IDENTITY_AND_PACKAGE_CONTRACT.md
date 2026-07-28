# Public Identity and Package Contract

Status: accepted TASK-0066 product decision; public namespaces superseded by TASK-0069; not public-launch authorization
Decision date: 2026-07-22
Task: TASK-0066
Planner baseline: `4521a79841330133d8a9d0e4dbe304224128e00b`

## Current state notice

This document preserves the TASK-0066 identity decision and TASK-0069
namespace recovery as historical decision evidence.

The current canonical repository is public at `ruldenhq/rulden`.
`@ruldenhq/cli@0.7.0-beta.1` is not published to npm, and source checkout is
the current executable path.

The verified package homepage is the canonical GitHub README:

`https://github.com/ruldenhq/rulden#readme`

The earlier `rulden.dev` references remain historical naming and availability
research. They do not establish ownership or a current product destination.

## 1. Executive decision

The selected public identity recommendation is **Rulden**.

The original TASK-0066 identity tuple was:

| Surface | TASK-0066 selected value (historical) |
|---|---|
| Open-source core product | Rulden |
| Future hosted product | Rulden Cloud |
| Proposed GitHub organization | `rulden` |
| Proposed GitHub repository | `rulden/rulden` |
| Proposed npm scope | `@rulden` |
| Proposed npm package | `@rulden/cli` |
| Proposed CLI binary | `rulden` |
| Proposed primary domain | `rulden.dev` |
| Proposed fallback domain | `getrulden.com` |
| Proposed secondary technical domain | `rulden.io` |

This is an implementation-planning decision, not a claim that any namespace,
domain, handle, company name, or trademark has been reserved or legally
cleared.

### TASK-0069 namespace recovery

The original `rulden` GitHub and npm namespaces proved unavailable. TASK-0069
supersedes only those public namespace values:

| Surface | Current local target |
|---|---|
| Open-source core product | Rulden |
| Future hosted product | Rulden Cloud |
| GitHub organization | `ruldenhq` |
| GitHub repository | `ruldenhq/rulden` |
| npm scope | `@ruldenhq` |
| npm package | `@ruldenhq/cli` |
| CLI binary | `rulden` |
| Candidate version | `0.7.0-beta.1` |

The operator confirmed control of the `ruldenhq` GitHub organization and npm
scope. TASK-0069 corrects local files only. It does not transfer or expose the
repository, configure trusted publishing, or publish the package.

The user selected Rulden after three naming rounds and an authoritative
read-only package, GitHub, CLI, and RDAP preflight. A spoken-name test remains
recommended. A materially negative result may supersede this decision before
TASK-0068 or any public mutation.

## 2. Decision baseline and evidence taxonomy

### Repository baseline

Confirmed repository facts:

- repository: `puffynNeroun/ai-project-template`;
- local path: `/home/remem/templates/ai-project-template`;
- task branch:
  `task/TASK-0066-public-identity-package-contract`;
- clean Planner HEAD:
  `4521a79841330133d8a9d0e4dbe304224128e00b`;
- current internal package:
  `@local/forge-validator@0.6.1`;
- current internal binary: `forge`;
- current package engine declaration: `node >=24`;
- immutable historical releases: `v0.6.0` and `v0.6.1`;
- ForgePilot TASK-0014 remains blocked and out of scope.

### Evidence classes

This decision record uses the following classes:

- **Confirmed repository fact**: directly observed in the synchronized
  repository.
- **Current external evidence**: dated registry, API, RDAP, product, or public
  web evidence.
- **Inference**: a reasoned product, pronunciation, or confusion assessment.
- **Assumption**: a proposed future value that is not reserved.
- **Unresolved risk**: a material unknown that must be revalidated.
- **Preliminary legal-screening observation**: knock-out research only, not
  legal advice or formal clearance.

Interpretation rules:

- HTTP 404 from a registry means no exact public record was returned at that
  moment. It is not a reservation guarantee.
- A missing RDAP record is not a guarantee that a domain can be purchased.
- A missing indexed social or trademark result is not evidence of legal
  availability.
- Aggregate naming scores do not override a direct collision or an unresolved
  hard gate.

## 3. Rejection of the current identity system

The following identities are rejected for permanent public launch:

- `Forge`;
- `Project Forge`;
- `ForgePilot`;
- `@local/forge-validator`;
- `@forge`;
- binary `forge`.

Reasons:

1. `Forge` is a common English noun and an extremely crowded technology
   metaphor.
2. Atlassian Forge uses a public developer platform, an npm scope, a CLI
   package, and the `forge` binary.
3. Laravel Forge, Minecraft Forge, and many unrelated software products split
   search intent.
4. The generic `forge` command is not a responsibly ownable public CLI
   namespace.
5. `@local/forge-validator` is an internal private package identity, not a
   public product architecture.
6. `ForgePilot` has ambiguous product scope and existing AI/developer naming
   collisions.
7. `Forge Cloud` would be confusingly close to existing products and would not
   establish an independent hosted identity.

Historical references remain valid evidence. They are not rewritten.

## 4. Research process

The decision used three naming rounds:

| Round | New names | Result |
|---|---:|---|
| Round 1 | 30 | descriptive compound family rejected or reduced |
| Round 2 | 75 | seven provisional survivors; no selected identity |
| Round 3A | 180 | 21 machine-screen survivors and 12 finalists |
| Round 3B preflight | 12 finalists | four practical finalists retained |
| Final decision | 5-name decision shortlist | Rulden selected |

Total unique candidate inventory: **285**.

The final decision shortlist was:

- Rulden;
- Reldrix;
- Kelmint;
- Beltric;
- Gatren.

Gatren was retained in the decision shortlist as a negative control because the
authoritative preflight found an exact GitHub account.

## 5. Full candidate inventory

### 5.1 Round-one inventory

| # | Candidate | Disposition | Reason |
|---:|---|---|---|
| 1 | Pactlane | rejected before shortlist | Exact .com registered; exact GitHub repository found; descriptive pact/lane compound is narrow and weak for a broad hosted governance platform. |
| 2 | Prooflane | rejected before shortlist | Exact .com registered; nine exact-name-oriented GitHub results; proof-centric positioning is narrower than the product. |
| 3 | Specrail | rejected before shortlist | Fatal direct collision: exact npm package is an AI-agent spec-driven workflow tool; exact repositories also exist. |
| 4 | Proofrail | rejected before shortlist | Exact .com and .dev registered; 17 GitHub results; proof/rail compound is crowded and narrow. |
| 5 | Taskloom | rejected before shortlist | Exact npm package occupied; 42 GitHub results; task-centric identity would constrain the hosted product. |
| 6 | Traceweave | rejected before shortlist | Exact .com registered; 28 GitHub results; trace/weave construction is crowded and observability-adjacent. |
| 7 | Buildpact | rejected before shortlist | Fatal direct collision: exact npm package is an open-source spec-driven development framework. |
| 8 | Planledger | rejected before shortlist | Exact GitHub repository exists; domain checks were rate-limited; descriptive planning/ledger identity is too narrow. |
| 9 | Workledger | rejected before shortlist | 42 GitHub results; generic work/ledger construction; high SEO and product-category ambiguity. |
| 10 | Commitrail | rejected before shortlist | No exact GitHub result in round one, but identity is constrained to commits and every domain lookup was rate-limited/inconclusive. |
| 11 | Shiptrace | rejected before shortlist | Eight GitHub results; strong logistics/shipping ambiguity; does not naturally cover governance and orchestration. |
| 12 | Proofstack | rejected before shortlist | 30 GitHub results; generic developer compound; proof-centric and difficult to own in search. |
| 13 | Gateweave | rejected before shortlist | Exact .com registered; GateWeaver/GateWeave repositories exist; close active developer naming collision. |
| 14 | Pactrail | rejected before shortlist | Exact .com registered; exact repositories exist; another descriptive compound with weak long-term distinctiveness. |
| 15 | Specpath | rejected before shortlist | Exact .com registered; exact repositories exist; overpositions the product as specification-only. |
| 16 | Proofpath | rejected before shortlist | 22 GitHub results; exact .com registered; proof-centric and collision-prone. |
| 17 | Buildledger | rejected before shortlist | 40 GitHub results; exact .com registered; generic and build-limited. |
| 18 | Taskledger | rejected before shortlist | 28 GitHub results; generic task/accounting semantics; hosted-product ceiling is too low. |
| 19 | Commitlane | rejected before shortlist | No exact GitHub result, but identity is commit-only and all domain checks were rate-limited/inconclusive. |
| 20 | Deliveryrail | rejected before shortlist | No exact GitHub result, but long, generic, delivery-only, and all domain checks were inconclusive. |
| 21 | Veridock | rejected before shortlist | Exact GitHub identity already operates multiple repositories; direct identity collision. |
| 22 | Rivetpath | rejected before shortlist | Exact .com registered; industrial metaphor is usable but does not communicate governance/evidence strongly enough. |
| 23 | Kordra | rejected before shortlist | Fatal package-structure collision: @kordra/cli already exists; exact .com registered. |
| 24 | Arcloom | rejected before shortlist | Exact npm package occupied by WebGPU/Three.js tooling; exact .com registered. |
| 25 | Planweave | rejected before shortlist | Eight GitHub results; exact .com registered; planning-only framing and weave-family crowding. |
| 26 | Taskweave | rejected before shortlist | Exact npm package occupied and Microsoft TaskWeaver is a major adjacent developer/agent identity. |
| 27 | Tracepact | rejected before shortlist | Fatal scoped CLI collision: @tracepact/cli already exists. |
| 28 | Specpact | rejected before shortlist | Fatal direct collision: exact npm package and GitHub organization are a spec-driven workflow tool. |
| 29 | Buildtrace | rejected before shortlist | Fatal exact npm collision with an AI-powered commit logger; multiple GitHub results. |
| 30 | Workpact | rejected before shortlist | Exact GitHub organizations and repositories already use the name; direct identity collision. |

### 5.2 Round-two inventory

| # | Candidate | Disposition | Reason |
|---:|---|---|---|
| 1 | Ordexa | rejected before shortlist | Multiple active software identities, including job-management/business-OS/commerce products. |
| 2 | Veridra | rejected before shortlist | Active governance/attestation identity with SDK/CLI adjacency. |
| 3 | Cadentra | rejected before shortlist | Active software/product and company use. |
| 4 | Coventra | rejected before shortlist | Evidence-synthesis and MCP-adjacent product use. |
| 5 | Conduro | rejected before shortlist | Existing software/security script plus active companies and trademark noise. |
| 6 | Evidra | rejected before shortlist | Direct open-source/CLI agent-evidence collision and clinical software use. |
| 7 | Orventa | rejected before shortlist | Active software/company use and trademark noise. |
| 8 | Valtora | rejected before shortlist | Active enterprise UI/developer identity. |
| 9 | Kordant | rejected before shortlist | Active device-management and software/code use. |
| 10 | Tenvora | rejected before shortlist | Multiple active AI brands. |
| 11 | Coherva | rejected before shortlist | Existing product and terms identity. |
| 12 | Quorvia | rejected before shortlist | Active AI-workforce/software identity. |
| 13 | Runora | rejected before shortlist | Direct developer-tool and PyPI collision. |
| 14 | Auditra | rejected before shortlist | Existing audit/compliance packages and products. |
| 15 | Cordexa | rejected before shortlist | Direct adjacent controlled-AI workflow identity with approvals and evidence semantics. |
| 16 | Rulora | rejected before shortlist | Active AI rules/product/API identity. |
| 17 | Legatra | rejected before shortlist | Existing organization/brand identity. |
| 18 | Opervia | rejected before shortlist | Active SaaS/software use. |
| 19 | Praxora | rejected before shortlist | Multiple active AI/software products. |
| 20 | Tensera | rejected before shortlist | Existing technology company/SDK identity. |
| 21 | Validra | rejected before shortlist | Existing AI/API-test validation packages and company use. |
| 22 | Credora | rejected before shortlist | Active risk/credentials business plus npm presence. |
| 23 | Attestra | rejected before shortlist | Active agent SDK/Go identity and trademark signals. |
| 24 | Provena | rejected before shortlist | Direct open-source provenance/lineage identity and marketplace use. |
| 25 | Cernova | rejected before shortlist | LLM-observability SDK collision. |
| 26 | Kernora | rejected before shortlist | Direct local AI coding-product collision. |
| 27 | Pivora | rejected before shortlist | Active workflow/SaaS use. |
| 28 | Orvista | rejected before shortlist | Active decision-context/software identities. |
| 29 | Regentra | rejected before shortlist | Direct adjacent compliance/evidence SaaS. |
| 30 | Corvexa | rejected before shortlist | Active apps/studio use and a software-services trademark signal. |
| 31 | Valtiva | rejected before shortlist | Existing software-services mark and unrelated commercial brand use. |
| 32 | Nodessa | rejected before shortlist | Live software/project-management trademark signal. |
| 33 | Stratora | rejected before shortlist | Direct infrastructure-monitoring and intelligence products. |
| 34 | Ardenta | rejected before shortlist | Established IT/cloud company use. |
| 35 | Ordelis | rejected before shortlist | Active B2B SaaS/AI developer-tool and financial-agent use. |
| 36 | Trelvia | runner-up | No indexed developer-tool collision found, but it is an existing personal name; registry, handle and legal checks remain inconclusive. |
| 37 | Delvera | rejected before shortlist | Existing IT/software-engineering company. |
| 38 | Veyrona | rejected before shortlist | Existing company identity and strong phonetic echo of Bugatti Veyron. |
| 39 | Pravora | rejected before shortlist | Active AI legal-tech identity. |
| 40 | Axentra | rejected before shortlist | Multiple active AI/software companies. |
| 41 | Caldris | rejected before shortlist | Direct AI-agent audit-trail and AI-operations identities. |
| 42 | Tenvira | rejected before shortlist | Established pharmaceutical generic name; exact .com commercialized. |
| 43 | Orvanta | rejected before shortlist | Fatal direct collision: agentic orchestration/open-core product with @orvanta/cli and hosted cloud. |
| 44 | Cordenza | rejected before shortlist | Active AI app and custom-software business use. |
| 45 | Trelora | rejected before shortlist | Established real-estate technology identity. |
| 46 | Cadriva | rejected before shortlist | Exact npm scope/package activity plus other commercial use. |
| 47 | Velmora | rejected before shortlist | Multiple active AI/technology products. |
| 48 | Ordanis | rejected before shortlist | Existing developer/PyPI username identity. |
| 49 | Relvanta | rejected before shortlist | Active AI business-automation identity. |
| 50 | Tervalis | rejected before shortlist | Established business-group identity. |
| 51 | Cadrion | rejected before shortlist | Software company and class-42 trademark signals. |
| 52 | Viresta | rejected before shortlist | Active planning app/SaaS identity. |
| 53 | Ordisen | runner-up | Best semantic fit of the survivors, but it is an existing personal name and all reservation-critical surfaces remain unconfirmed. |
| 54 | Kordelis | rejected before shortlist | Existing surname/web-agency/domain use. |
| 55 | Delvanta | rejected before shortlist | Exact computing-infrastructure company. |
| 56 | Merivor | shortlisted | No indexed developer-tool collision, but active music-artist identity and confirmed registered .com create brand/legal risk. |
| 57 | Torvane | rejected before shortlist | Existing product/instrument and trademark signals. |
| 58 | Relvion | rejected before shortlist | Existing IT-solutions/course/company uses. |
| 59 | Sentriva | rejected before shortlist | Direct AI-tool stability/cybersecurity use. |
| 60 | Ordelva | rejected before shortlist | Exact software/tool product use. |
| 61 | Cenvora | rejected before shortlist | Active billing SaaS plus developer organization/GitHub/PyPI use. |
| 62 | Tervion | rejected before shortlist | Active AI news/automation SaaS use. |
| 63 | Vordena | rejected before shortlist | Active site/software listings. |
| 64 | Pelvora | rejected before shortlist | Active wellness brand and trademark signal. |
| 65 | Renveta | rejected before shortlist | Active cosmetics brand and trademark signal. |
| 66 | Corlune | shortlisted | Low developer collision, but exact .com is registered/for sale and existing commerce/username use weakens ownership. |
| 67 | Cadrel | rejected before shortlist | Direct personal-agent repository plus workflow/compliance software use. |
| 68 | Cadrava | shortlisted | No indexed developer-tool collision, but established boat-product use creates a real commercial collision. |
| 69 | Kordiva | rejected before shortlist | Active payments/merchant platform and documentation identity. |
| 70 | Verlune | rejected before shortlist | Active agency/business use. |
| 71 | Ordessa | rejected before shortlist | Existing software listing. |
| 72 | Cohestra | rejected before shortlist | Fatal direct adjacent collision: active open-source data infrastructure with lifecycle gates, rollback and SDK. |
| 73 | Rigenza | runner-up | No indexed exact software collision found, but spelling/pronunciation and legal/domain surfaces remain unresolved. |
| 74 | Ordelys | shortlisted | No indexed developer-tool collision, but existing personal names, occupied social identity and Afrikaans lexical meaning reduce distinctiveness. |
| 75 | Provora | rejected before shortlist | Active SaaS reseller operating system and digital-automation use. |

### 5.3 Round-three inventory

| # | Candidate | Family | Disposition | Reason |
|---:|---|---|---|---|
| 1 | Certum | certainty-rigor | REJECT - direct/cross-category collision | established certificate/software identity and exact PyPI project |
| 2 | Certic | certainty-rigor | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: weaker distinctiveness, generic/lexical proximity, or less reliable pronunciation than surviving rigor-family names; registry/domain surfaces remain inconclusive. |
| 3 | Certen | certainty-rigor | REJECT - direct/cross-category collision | direct programmable-governance platform for finance and AI agents |
| 4 | Cerdix | certainty-rigor | SURVIVOR - unresolved critical surfaces | No indexed exact adjacent product surfaced; coined and compact. Critical registry/domain/legal surfaces remain inconclusive. |
| 5 | Akrion | certainty-rigor | REJECT - direct/cross-category collision | active AI platform in regulated finance |
| 6 | Akrimet | certainty-rigor | REJECT - direct/cross-category collision | established technology/metrology and commercial identity |
| 7 | Firmet | certainty-rigor | SURVIVOR - unresolved critical surfaces | Semantically credible but exact .com is registered/premium and the form has German lexical/company noise. |
| 8 | Firmon | certainty-rigor | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: weaker distinctiveness, generic/lexical proximity, or less reliable pronunciation than surviving rigor-family names; registry/domain surfaces remain inconclusive. |
| 9 | Stavik | certainty-rigor | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: weaker distinctiveness, generic/lexical proximity, or less reliable pronunciation than surviving rigor-family names; registry/domain surfaces remain inconclusive. |
| 10 | Solven | certainty-rigor | REJECT - direct/cross-category collision | active voice-AI / automation software identities |
| 11 | Solvik | certainty-rigor | REJECT - direct/cross-category collision | active AI testing platform with GitHub/CI positioning |
| 12 | Tactum | certainty-rigor | REJECT - direct/cross-category collision | active technology/AI infrastructure identity |
| 13 | Tactel | certainty-rigor | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: weaker distinctiveness, generic/lexical proximity, or less reliable pronunciation than surviving rigor-family names; registry/domain surfaces remain inconclusive. |
| 14 | Precet | certainty-rigor | SURVIVOR - unresolved critical surfaces | Suggests precedent/precision, but can be confused with “preset”; exact package/domain/legal truth unresolved. |
| 15 | Precix | certainty-rigor | REJECT - direct/cross-category collision | established medtech/technology company identity |
| 16 | Nomist | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 17 | Nomrik | governance-order | SURVIVOR - unresolved critical surfaces | Compact governance-adjacent root; no indexed exact adjacent product surfaced, but pronunciation and marks remain unverified. |
| 18 | Nomset | governance-order | SURVIVOR - unresolved critical surfaces | Strong “norm/set” governance inference and predictable spelling; direct registries, domains and marks remain inconclusive. |
| 19 | Cantrum | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 20 | Cantrik | governance-order | REJECT - direct/cross-category collision | established Indonesian/Javanese lexical and personal-role term; international ambiguity |
| 21 | Lexent | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 22 | Rulden | governance-order | SURVIVOR - unresolved critical surfaces | Rule/governance association without using the banned root as a generic compound; one fictional-name hit and unresolved registries. |
| 23 | Rulset | governance-order | REJECT - direct/cross-category collision | severe spelling confusion with “ruleset”, a common developer term |
| 24 | Mandrix | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 25 | Polcen | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 26 | Polrik | governance-order | SURVIVOR - unresolved critical surfaces | Policy-like association and good CLI shape; semantic meaning is inferred and all reservation-critical surfaces remain inconclusive. |
| 27 | Govren | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 28 | Chartrin | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 29 | Normet | governance-order | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too generic, too close to ordinary governance vocabulary, or weaker spoken-name reliability; registry/domain surfaces remain inconclusive. |
| 30 | Normik | governance-order | REJECT - direct/cross-category collision | active HR/analytics business identity and existing developer/person usage |
| 31 | Limnet | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 32 | Limnar | boundaries-gates | SURVIVOR - unresolved critical surfaces | Boundary/control association, but lexical/anagram and language ambiguity reduce international confidence. |
| 33 | Limet | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 34 | Thresen | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 35 | Ancrum | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 36 | Ankrik | boundaries-gates | SURVIVOR - unresolved critical surfaces | Anchor/control metaphor and compact CLI; harder consonant cluster and registry/domain truth remain unresolved. |
| 37 | Margen | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 38 | Margix | boundaries-gates | REJECT - direct/cross-category collision | active GTM/AI/software commercial identity |
| 39 | Bordik | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 40 | Fencet | boundaries-gates | SURVIVOR - unresolved critical surfaces | Boundary metaphor is clear, but sounds close to “fence it” and may be misheard. |
| 41 | Fendrik | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 42 | Gatren | boundaries-gates | SURVIVOR - unresolved critical surfaces | Gate/control association and short binary; some spelling uncertainty and no authoritative registry confirmation. |
| 43 | Sealen | boundaries-gates | REJECT - direct/cross-category collision | established engineering company identity |
| 44 | Lockren | boundaries-gates | REJECT - direct/cross-category collision | indexed npm/package identity and surname use |
| 45 | Perimet | boundaries-gates | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: overly literal boundary metaphor, spelling instability, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 46 | Tekmer | evidence-record | REJECT - direct/cross-category collision | established Turkish technology/entrepreneurship-center acronym |
| 47 | Tekmet | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 48 | Facten | evidence-record | REJECT - direct/cross-category collision | active scientific-data/services company |
| 49 | Factum | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 50 | Signet | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 51 | Signum | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 52 | Recorn | evidence-record | REJECT - direct/cross-category collision | active AI recorder/transcription app and company |
| 53 | Witnel | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 54 | Witrix | evidence-record | REJECT - direct/cross-category collision | active internet-service provider identity |
| 55 | Testen | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 56 | Logset | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 57 | Logren | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 58 | Datren | evidence-record | REJECT - direct/cross-category collision | active technology/IT company identity |
| 59 | Docket | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 60 | Stampen | evidence-record | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: too descriptive, common-word adjacent, or weak umbrella for a broad hosted platform; registry/domain surfaces remain inconclusive. |
| 61 | Iteron | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 62 | Iterum | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 63 | Iterix | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 64 | Gradix | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 65 | Gradum | lifecycle-state | REJECT - direct/cross-category collision | active AI/compliance/maturity SaaS identity |
| 66 | Stagen | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 67 | Stadum | lifecycle-state | REJECT - direct/cross-category collision | commercial software/education HTML template and surname use |
| 68 | Phasel | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 69 | Phasen | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 70 | Cyklin | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 71 | Epokin | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 72 | Milset | lifecycle-state | REJECT - direct/cross-category collision | established software/project and organization noise |
| 73 | Milsten | lifecycle-state | REJECT - direct/cross-category collision | established surname/personal-name identity |
| 74 | Transen | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 75 | Turnik | lifecycle-state | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: lifecycle-only positioning, common vocabulary, or insufficient distinctiveness; registry/domain surfaces remain inconclusive. |
| 76 | Resten | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 77 | Restor | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 78 | Respan | recovery-safety | REJECT - direct/cross-category collision | direct AI observability/agent platform with package and CLI adjacency |
| 79 | Resumet | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 80 | Safrik | recovery-safety | REJECT - direct/cross-category collision | active investment and infrastructure company identity |
| 81 | Tutren | recovery-safety | REJECT - direct/cross-category collision | active travel/app identity |
| 82 | Tutik | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 83 | Custon | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 84 | Custrix | recovery-safety | SURVIVOR - unresolved critical surfaces | Custody/control association and strong technical shape; “-trix” family may evoke Matrix-style names. |
| 85 | Viglen | recovery-safety | REJECT - direct/cross-category collision | long-established IT/computer brand and trademark identity |
| 86 | Wardic | recovery-safety | SURVIVOR - unresolved critical surfaces | Protection/governance association; pronunciation may split between WAR-dik and WOR-dik. |
| 87 | Holdren | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 88 | Stedrik | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 89 | Rolvik | recovery-safety | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: recovery/safety-only positioning, consumer-like phonetics, or insufficient ownership evidence; registry/domain surfaces remain inconclusive. |
| 90 | Revikon | recovery-safety | REJECT - direct/cross-category collision | established companies in property and accounting |
| 91 | Helmic | coordination-navigation | REJECT - direct/cross-category collision | active governed-AI-agents identity for regulated operations |
| 92 | Helmon | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 93 | Rudren | coordination-navigation | SURVIVOR - unresolved critical surfaces | Navigation/control metaphor; compact, but spelling from speech is not fully predictable. |
| 94 | Rudrik | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 95 | Keelix | coordination-navigation | REJECT - direct/cross-category collision | direct open-source security scanner / cloud / CI identity |
| 96 | Bridon | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 97 | Bridix | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 98 | Nodren | coordination-navigation | REJECT - direct/cross-category collision | established developer identity and repositories |
| 99 | Nodrix | coordination-navigation | REJECT - direct/cross-category collision | multiple active technology identities, including open-source IoT and AI document infrastructure |
| 100 | Meshen | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 101 | Linkor | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 102 | Syntrik | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 103 | Vecton | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 104 | Steeron | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 105 | Relayn | coordination-navigation | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common infrastructure metaphor, crowded root, or weak search ownership; registry/domain surfaces remain inconclusive. |
| 106 | Framen | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 107 | Framix | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 108 | Lattix | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 109 | Latten | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 110 | Pillix | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 111 | Trussen | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 112 | Trusset | structure-infra | REJECT - direct/cross-category collision | active asset-tokenization infrastructure identity |
| 113 | Beamet | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 114 | Bracen | structure-infra | REJECT - direct/cross-category collision | active customer-service/software product identity |
| 115 | Scafix | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 116 | Basen | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 117 | Caskel | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 118 | Rackon | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 119 | Platen | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 120 | Gridon | structure-infra | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: generic structural metaphor, existing lexical noise, or weak category breadth; registry/domain surfaces remain inconclusive. |
| 121 | Actren | execution-ops | REJECT - direct/cross-category collision | established rail/engineering company identity |
| 122 | Actrix | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 123 | Operon | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 124 | Operix | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 125 | Runlet | execution-ops | REJECT - direct/cross-category collision | direct AI runtime/orchestration identity with package/CLI adjacency |
| 126 | Runik | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 127 | Exekon | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 128 | Exeric | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 129 | Routin | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 130 | Routel | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 131 | Releon | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 132 | Trigion | execution-ops | REJECT - direct/cross-category collision | established security/SaaS/AI company identity |
| 133 | Trigset | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 134 | Procet | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 135 | Kinet | execution-ops | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: execution-only positioning, common command proximity, or weak identity ownership; registry/domain surfaces remain inconclusive. |
| 136 | Fidus | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 137 | Fidren | trust-policy | SURVIVOR - unresolved critical surfaces | Fidelity/trust association and clean sound; semantic link is indirect and critical surfaces are inconclusive. |
| 138 | Fidex | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 139 | Truen | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 140 | Verum | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 141 | Veric | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 142 | Ethrik | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 143 | Pistik | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 144 | Pistum | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 145 | Creden | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 146 | Credix | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 147 | Oathen | trust-policy | REJECT - direct/cross-category collision | existing game/public identity; weak ownership |
| 148 | Bondik | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 149 | Surex | trust-policy | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: common trust/policy vocabulary, crowded mark field, or weak distinctiveness; registry/domain surfaces remain inconclusive. |
| 150 | Recton | trust-policy | REJECT - direct/cross-category collision | existing software/font/company and semiconductor terminology |
| 151 | Keldric | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 152 | Kelmint | neutral-hard | SURVIVOR - unresolved critical surfaces | Distinctive, readable and neutral; weak inherent semantic connection to governance. |
| 153 | Keltrix | neutral-hard | REJECT - direct/cross-category collision | active AI/technology consulting and software identity |
| 154 | Kervik | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 155 | Kestrin | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 156 | Beltric | neutral-hard | SURVIVOR - unresolved critical surfaces | Technical, memorable sound; weak semantic connection and possible “electric” association. |
| 157 | Brinex | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 158 | Briksen | neutral-hard | REJECT - direct/cross-category collision | active technology company identity |
| 159 | Cendrix | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 160 | Curnik | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 161 | Denvik | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 162 | Drentik | neutral-hard | SURVIVOR - unresolved critical surfaces | Technical and compact, but can feel synthetic/game-like and has handle/character noise. |
| 163 | Fentrix | neutral-hard | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: hard consonant cluster, personal/fantasy impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 164 | Gremik | neutral-hard | SURVIVOR - unresolved critical surfaces | Readable and compact; weak semantic fit and existing handle/company-name noise. |
| 165 | Kintrex | neutral-hard | REJECT - direct/cross-category collision | registered and renewed US trademark in electronics/solar goods |
| 166 | Lendrix | neutral-balanced | REJECT - direct/cross-category collision | active crypto lending and AI-native lending-platform identities |
| 167 | Meldrix | neutral-balanced | REJECT - direct/cross-category collision | direct AI software suite identity |
| 168 | Pentrik | neutral-balanced | REJECT - direct/cross-category collision | artist and pharmaceutical/commercial identity |
| 169 | Reldrix | neutral-balanced | SURVIVOR - unresolved critical surfaces | Reliability-like association and strong CLI shape; fantasy/game naming noise and “-drix” crowding. |
| 170 | Seltrik | neutral-balanced | REJECT - direct/cross-category collision | established solar/electrical product trademark and company identity |
| 171 | Teldrix | neutral-balanced | REJECT - direct/cross-category collision | established company/automotive-technology identity |
| 172 | Veldrix | neutral-balanced | REJECT - direct/cross-category collision | direct adjacent security and runtime-trust infrastructure identity |
| 173 | Wentrik | neutral-balanced | REJECT - direct/cross-category collision | active HVAC/company identity |
| 174 | Zentrik | neutral-balanced | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: existing commercial noise, consumer-like impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 175 | Belnor | neutral-balanced | REJECT - direct/cross-category collision | established engineering/automation company |
| 176 | Bervel | neutral-balanced | REJECT - direct/cross-category collision | active app/real-estate and commercial identity |
| 177 | Helven | neutral-balanced | REJECT - direct/cross-category collision | active marketing-and-AI studio identity |
| 178 | Istren | neutral-balanced | SURVIVOR - unresolved critical surfaces | Neutral infrastructure-like brand with clear two-syllable sound; semantic meaning is entirely inferred. |
| 179 | Melkin | neutral-balanced | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: existing commercial noise, consumer-like impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |
| 180 | Zelmon | neutral-balanced | REJECT - insufficient advantage/evidence | Machine-first pre-survivor rejection: existing commercial noise, consumer-like impression, or insufficient semantic fit; registry/domain surfaces remain inconclusive. |

## 6. Fixed weighted evaluation model

The weights were frozen before final scoring:

| Criterion | Weight |
|---|---:|
| Distinctiveness and collision resistance | 16 |
| Developer-tool positioning and semantic fit | 12 |
| Pronunciation and spelling reliability | 8 |
| Memorability | 8 |
| International usability | 6 |
| Searchability and SEO | 8 |
| npm scope/package viability | 8 |
| GitHub organization/repository viability | 7 |
| CLI binary viability | 7 |
| Domain viability | 5 |
| Social-handle viability | 3 |
| Preliminary trademark-risk profile | 7 |
| Hosted-product extensibility | 5 |
| **Total** | **100** |

## 7. Final shortlist matrix

The final matrix incorporates the direct Round 3B preflight. Scores remain
research judgments rather than ownership claims.

| Candidate | DCR | FIT | PRO | MEM | INT | SEO | NPM | GH | CLI | DOM | SOC | TM | HOST | Total | Disposition |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Rulden | 13 | 10 | 7 | 6 | 5 | 7 | 7 | 7 | 7 | 3 | 2 | 3 | 5 | **82** | selected |
| Reldrix | 13 | 8 | 7 | 7 | 5 | 7 | 7 | 6 | 7 | 4 | 2 | 3 | 5 | **81** | runner-up |
| Kelmint | 13 | 6 | 8 | 7 | 5 | 7 | 7 | 7 | 7 | 4 | 2 | 3 | 5 | **81** | runner-up |
| Beltric | 11 | 7 | 7 | 7 | 5 | 6 | 7 | 7 | 7 | 3 | 2 | 3 | 5 | **77** | shortlisted, rejected |
| Gatren | 9 | 8 | 6 | 6 | 5 | 5 | 7 | 2 | 7 | 4 | 1 | 3 | 5 | **68** | shortlisted, rejected |

### Why Rulden won

Rulden has the best balance of:

- governance and controlled-delivery semantics;
- exact product/package/repository/binary root consistency;
- predictable developer-facing spelling;
- a clean direct package and GitHub search result;
- an unambiguous full-name CLI;
- natural extension to Rulden Cloud.

Reldrix has slightly stronger apparent domain namespace but weaker semantics
and more fantasy/game-like phonetics.

Kelmint is readable and technically clean but has almost no inherent link to
governance, evidence, or controlled delivery.

Beltric has weaker semantic fit and its exact `.com` is registered.

Gatren has an exact GitHub user collision and therefore fails a hard namespace
gate.

## 8. Selected identity evidence

### 8.1 Package ecosystems

Read-only checks generated at `2026-07-21T22:34:45Z` returned:

| Surface | Result |
|---|---|
| npm `rulden` | HTTP 404; no exact public record returned |
| npm `@rulden/cli` | HTTP 404; no exact public record returned |
| PyPI `rulden` | HTTP 404; no exact public record returned |
| crates.io `rulden` | HTTP 404; no exact public record returned |
| pkg.go.dev | manual review still required |

No package was created or reserved.

### 8.2 GitHub

The direct preflight returned:

- exact `rulden` account: no exact account returned;
- repository search: zero exact-name-oriented results;
- user/organization search: zero exact-name-oriented results.

No organization or repository was created.

### 8.3 CLI

The direct preflight found:

- no local executable named `rulden`;
- no exact Homebrew formula;
- no exact Homebrew cask.

Chocolatey, Scoop, pipx console scripts, Cargo binaries, Go-installed tools,
and broader operating-system command surfaces require a fresh final check
before publication.

### 8.4 Domains

Point-in-time RDAP results:

| Domain | Result |
|---|---|
| `rulden.com` | registered record returned |
| `rulden.dev` | no RDAP record returned |
| `rulden.io` | no RDAP record returned |
| `getrulden.com` | no RDAP record returned |

No domain was purchased, reserved, or contacted.

### 8.5 Other exact-word uses

Current external screening found unrelated exact-word uses:

- GLAMIRA uses Rulden for bracelet product models;
- Portobello Leather House uses RULDEN for leather jacket models;
- a small game wiki uses Rulden as a fictional character name;
- Dutch lexical/rhyme indexing contains the string.

These are cross-category uses. They reduce absolute uniqueness and require
legal review, but no direct developer-tool, AI, CLI, package, or SaaS collision
was confirmed.

### 8.6 Social handles

GitHub was checked directly. X, Bluesky, and LinkedIn company-handle
claimability remains unresolved.

No handle was created or reserved.

### 8.7 Preliminary trademark risk

No formal trademark clearance was performed.

A qualified search must cover at least:

- `RULDEN`;
- `RULDAN`;
- `RULDIN`;
- `ROLDEN`;
- `RULEDEN`;
- `RULDEN CLOUD`;
- `RULDEN CONTROL`;
- similar appearance, sound, meaning, and commercial impression;
- downloadable software, developer tools, SaaS, cloud software, governance,
  validation, project management, security, and AI-assisted development
  goods/services;
- common-law company, product, package, repository, and domain use.

The decision is not authorization to file or launch.

## 9. Runner-up identity tuples

### 9.1 Reldrix

| Surface | Value |
|---|---|
| Core | Reldrix |
| Hosted | Reldrix Cloud |
| Repository | `reldrix/reldrix` |
| Scope | `@reldrix` |
| Package | `@reldrix/cli` |
| Binary | `reldrix` |

Reason for loss: weaker product semantics, fantasy/game naming noise, and one
GitHub repository search response was incomplete.

### 9.2 Kelmint

| Surface | Value |
|---|---|
| Core | Kelmint |
| Hosted | Kelmint Cloud |
| Repository | `kelmint/kelmint` |
| Scope | `@kelmint` |
| Package | `@kelmint/cli` |
| Binary | `kelmint` |

Reason for loss: weak inherent connection to governance, evidence, validation,
or controlled delivery.

## 10. Migration and compatibility contract

| Current identity | Target identity | Transition policy |
|---|---|---|
| Project Forge | Rulden | Internal codename becomes a historical/documentation alias. |
| Forge product name | Rulden | Do not use Forge as the permanent public brand. |
| `@local/forge-validator` | `@ruldenhq/cli` | TASK-0068 performed the product migration; TASK-0069 corrects the unavailable namespace. No npm deprecation is required because neither candidate was published. |
| binary `forge` | binary `rulden` | Public package exposes only `rulden`; do not publish a conflicting `forge` alias. |
| ForgePilot hosted concept | Rulden Cloud | Rename or reposition only in a separate approved task. |
| ForgePilot package consumer | exact `@ruldenhq/cli` beta | Resume TASK-0014 only after a separately approved publication and consumer proof. |

### Compatibility aliases

The public npm package must not export `forge` as a compatibility binary.

Reasons:

- the binary is already crowded;
- an alias would preserve the exact collision TASK-0066 is intended to remove;
- no public installed user base currently depends on the unpublished internal
  package.

Repository-local compatibility wrappers may remain temporarily while TASK-0068
performs the implementation migration. They are not part of the public package
contract and must not appear in public onboarding after migration.

### Deprecation language

Before public beta, documentation should use:

> Project Forge was the internal codename for Rulden. Historical v0.6.x
> evidence retains the original name. New public packages and commands use
> Rulden.

No claim should imply that Atlassian Forge, Laravel Forge, Minecraft Forge, or
any other Forge product is related to Rulden.

### Historical evidence

The following remain immutable and retain their original names:

- v0.6.0 tag, release, release notes, assets, checksums, and commit evidence;
- v0.6.1 tag, release, release notes, assets, checksums, and commit evidence;
- completed TASK-0001 through TASK-0065 artifacts;
- historical Git commits and pull requests.

## 11. Public npm metadata contract

TASK-0068 implemented the initial package contract. TASK-0069 corrects its
unavailable namespace to the following current local target:

```json
{
  "name": "@ruldenhq/cli",
  "version": "0.7.0-beta.1",
  "private": false,
  "type": "module",
  "description": "Local-first, evidence-gated workflow for governing AI-assisted software delivery.",
  "license": "TASK-0067-SPDX-REQUIRED",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/ruldenhq/rulden.git"
  },
  "homepage": "https://github.com/ruldenhq/rulden#readme",
  "bugs": {
    "url": "https://github.com/ruldenhq/rulden/issues"
  },
  "keywords": [
    "ai-development",
    "developer-tools",
    "workflow",
    "governance",
    "validation",
    "lifecycle",
    "evidence",
    "cli",
    "github",
    "automation"
  ],
  "engines": {
    "node": ">=24 <25"
  },
  "publishConfig": {
    "access": "public"
  },
  "bin": {
    "rulden": "./src/cli.mjs"
  },
  "files": [
    "src",
    "README.md",
    "LICENSE",
    "NOTICE"
  ]
}
```

Contract notes:

- TASK-0068 must replace the license placeholder with the exact TASK-0067 SPDX
  decision. Publication is blocked while the placeholder remains.
- `funding` is omitted for the first beta. It may be added later through a
  separate accepted policy.
- `exports` is omitted. The first public contract is CLI-only and does not
  promise a supported JavaScript library API.
- `main` is omitted.
- the public scoped package must be published with public access;
- trusted publishing must use OIDC and generate provenance;
- no long-lived publication token is part of the approved architecture;
- the package version, tag, and source commit must be mutually consistent.

## 12. Package contents contract

### Required production tarball contents

- npm-generated `package.json`;
- `src/**/*.mjs` runtime and operator modules;
- `README.md`;
- `LICENSE` after TASK-0067;
- `NOTICE` only when TASK-0067 determines it is required.

### Repository contracts and templates

Consumer repository files such as `.forge/project.yaml`, workflow definitions,
role prompts, task contracts, and lifecycle artifacts belong to the consumer
repository.

They are not silently copied into the first beta tarball.

If a future bootstrap command requires packaged templates, TASK-0068 must add a
versioned `templates/` directory explicitly and update this contract or record a
separate accepted decision.

### Excluded from the production tarball

- tests and fixtures;
- `.github/`;
- repository `.forge/` task history and artifacts;
- `docs/` other than the package README;
- `scripts/`;
- Pages demo assets;
- local research reports;
- dogfooding logs;
- release working files;
- credentials, tokens, environment files, caches, and editor material.

### Dependency policy

- `yaml@2.9.0` is the only currently confirmed production dependency;
- production dependencies must be exact or lock-resolved according to the
  approved publication workflow;
- every added production dependency requires license inventory and
  vulnerability review;
- undeclared runtime dependencies and source-checkout imports are prohibited;
- the installed package must not resolve runtime modules from the Project Forge
  source checkout.

### Inventory verification

TASK-0068 and TASK-0069 must verify the local package contract through:

1. `npm pack --dry-run --json`;
2. packed tarball inventory;
3. absence of excluded or sensitive files;
4. checksum and integrity evidence;
5. local tarball installation fixtures;
6. installed-fixture CLI help, version, validation, status, next, prompt,
   workflow, PR, and release routes as applicable.

A separate post-publication task must repeat installation and CLI verification
from the public npm registry.

## 13. Installation and invocation contract

The supported beta path is an exact project-local development dependency.

### npm

```bash
npm install --save-dev --save-exact @ruldenhq/cli@0.7.0-beta.1
npm exec -- rulden --version
npm exec -- rulden --help
npm exec -- rulden verify
```

### pnpm

```bash
pnpm add --save-dev --save-exact @ruldenhq/cli@0.7.0-beta.1
pnpm exec rulden --version
pnpm exec rulden --help
pnpm exec rulden verify
```

Required properties:

- no personal access token;
- no private GitHub access;
- no source checkout;
- no `NODE_PATH`;
- no package linking;
- no repository-relative binary path;
- no mandatory global installation;
- no hosted account for normal local operation.

Global installation is not part of the first-beta support contract. It may be
documented later only after separate cross-platform proof.

One-off floating execution such as unpinned `npx @ruldenhq/cli` is not the
recommended beta path.

## 14. Beta and stable version strategy

### First beta

- version: `0.7.0-beta.1`;
- npm dist-tag: `beta`;
- package: `@ruldenhq/cli`;
- binary: `rulden`;
- publication access: public;
- consumer policy: exact version only;
- mutable replacement of an existing version: prohibited;
- publish as `latest`: prohibited.

### Prerelease progression

Subsequent prereleases use:

```text
0.7.0-beta.2
0.7.0-beta.3
...
```

Every published version is immutable. A faulty version is superseded by a new
version and must not be overwritten.

### Stable promotion

The planned stable target is `0.7.0`.

Promotion requires:

- TASK-0067 ownership, attribution, and license decision;
- TASK-0068 metadata, trusted publishing, and provenance implementation;
- same-day Rulden namespace, domain, social, and trademark revalidation;
- clean public-registry npm and pnpm consumer proof in a separate future task;
- Linux, macOS, and Windows verification;
- ForgePilot exact-beta adoption;
- public README, migration, security, contribution, support, and governance
  readiness;
- final launch audit and explicit approval.

Only the stable release may receive the `latest` dist-tag.

### Historical releases

`v0.6.0` and `v0.6.1` remain immutable GitHub evidence under their historical
Forge identity.

The first Rulden tag and Release, if later approved, begin at
`v0.7.0-beta.1`.

## 15. Node.js support policy

### First beta

The first public beta targets:

```text
Node.js >=24 <25
```

Rationale:

- the existing package was built and verified under Node.js 24;
- Node.js 24 is an LTS line at the decision date;
- syntax inspection alone is not compatibility proof;
- a narrow beta range is cheaper to support honestly than an untested broad
  range.

### Expansion policy

A separate compatibility task must test supported operating systems and
package managers.

The range may widen only to versions proven by the matrix. Candidate lines
include Node.js 22 LTS and Node.js 26, but neither is promised by TASK-0066.

A later range must use explicit semver coverage rather than assuming every
future Node major is supported.

## 16. Hosted-product contract

Rulden Cloud is the approved future hosted-product name.

Rulden Cloud may provide:

- GitHub App installation and synchronization;
- centralized project and organization views;
- approvals and policy enforcement;
- hosted agent execution;
- audit retention;
- token, cost, and model analytics;
- RBAC and SSO;
- billing and enterprise support.

The open-source Rulden core must remain complete for local and ordinary CI use
without a Rulden Cloud account.

The hosted service must consume published contracts and APIs rather than
becoming the only owner of lifecycle state.

## 17. Deferred mutations and next tasks

TASK-0066 does not perform:

- npm scope or package creation;
- package publication or deprecation;
- GitHub organization or repository creation;
- repository rename, transfer, or visibility change;
- domain registration or purchase;
- social-handle reservation;
- trademark filing;
- package, runtime, workflow, test, or CLI implementation changes;
- license adoption;
- tag or GitHub Release creation;
- immutable release rewriting;
- ForgePilot modification.

Original TASK-0066 sequence (historical):

1. TASK-0067: ownership, attribution, and license decision.
2. TASK-0068: implement Rulden package metadata, binary migration, trusted
   publishing, provenance, and publication recovery.
3. TASK-0069: cross-platform package and consumer validation.
4. TASK-0070: controlled public beta and final mutation approval.

The spoken-name test may supersede Rulden before TASK-0068 if it produces a
materially negative result.

TASK-0069 recovery supersedes the namespace-dependent parts of that sequence:

1. TASK-0069 corrects local package, workflow, test, and documentation
   references to `@ruldenhq/cli` and `ruldenhq/rulden`.
2. A separate future task owns repository transfer and public-readiness.
3. Another separate future task owns npm trusted-publisher configuration and
   the first npm publication.

## 18. Revalidation gate

Immediately before any reservation, rename, or publication, re-run in one
session:

- `npm view rulden`;
- `npm view @ruldenhq/cli`;
- npm close-name search;
- GitHub exact account, organization, repository, and close-name search;
- PyPI, crates.io, and pkg.go.dev exact checks;
- Homebrew, Chocolatey, Scoop, Cargo, pipx, Go, and OS command checks;
- `rulden.com`, `rulden.dev`, `rulden.io`, and `getrulden.com` RDAP/registrar
  checks;
- GitHub, X, Bluesky, and LinkedIn identity checks;
- USPTO, EUIPO/TMview, WIPO, company-name, and common-law searches;
- spoken-name results if available.

Any direct developer-tool collision or serious legal risk returns the identity
decision for review before mutation.

## 19. Reproducible source register

### Local evidence

| Evidence | Date | SHA-256 / identifier |
|---|---|---|
| Round-one collector output | 2026-07-21 | collector-reported `99ec56961ae32facf9c3dfe63d917503b8546d1e2711ad14b1fff4f89cefe37c` |
| Round-two report | 2026-07-22 | `d9c5b121a078941b777b09c678c2642685828790745c2d817113510eac8a7396` |
| Round-three report | 2026-07-22 | `0d2b2e177d6a884c2ba148522e5f45339db17fe656af0421f63cbe8178e9c694` |
| Round-three CSV | 2026-07-22 | `daf66578526058d542ededdea2d24c74e4a7adc6fc472594d2227d0b5668cef4` |
| Round 3B direct preflight | 2026-07-22 local / 2026-07-21 UTC | `a877f37a5ba751e41f4c5d329bcba37f379d45c04e578ade04030a5c9972d108` |

Raw research files remain local evidence and are not committed because the
canonical record preserves their conclusions, limitations, hashes, and
reproducible targets.

### Primary and official lookup targets

- npm registry:
  `https://registry.npmjs.org/rulden`
- npm scoped package:
  `https://registry.npmjs.org/%40rulden%2Fcli`
- GitHub account:
  `https://api.github.com/users/rulden`
- GitHub repository search:
  `https://api.github.com/search/repositories?q=rulden+in:name`
- PyPI:
  `https://pypi.org/pypi/rulden/json`
- crates.io:
  `https://crates.io/api/v1/crates/rulden`
- Go packages:
  `https://pkg.go.dev/search?q=rulden`
- `.com` RDAP:
  `https://rdap.verisign.com/com/v1/domain/rulden.com`
- `.dev` RDAP:
  `https://pubapi.registry.google/rdap/domain/rulden.dev`
- `.io` RDAP:
  `https://rdap.org/domain/rulden.io`
- npm public scoped package guidance:
  `https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/`
- npm trusted publishing:
  `https://docs.npmjs.com/trusted-publishers/`
- Node.js releases:
  `https://nodejs.org/en/about/previous-releases`
- USPTO search guidance:
  `https://www.uspto.gov/trademarks/search`
- EUIPO availability guidance:
  `https://www.euipo.europa.eu/en/trade-marks/before-applying/availability`
- WIPO Global Brand Database:
  `https://branddb.wipo.int/`

### Supplementary exact-word use targets

- GLAMIRA Bracelet Rulden:
  `https://www.glamira.com/glamira-bracelet-rulden-a.html`
- Portobello Leather House RULDEN jacket:
  `https://portobelloleatherhouse.co.uk/products/rulden-mens-leather-bomber-jacket-black`
- game-wiki character:
  `https://terra-australis-minecraft.fandom.com/wiki/Rulden`
- Dutch lexical indexing:
  `https://rijmwoordenboek.vandale.nl/eindigt-op-rulden`

## 20. Final status

**Selected identity recommendation:** Rulden.

**Decision scope:** documentation, package contract, and downstream
implementation planning.

**Namespace recovery status:** authenticated administrator control of the
`ruldenhq` GitHub organization was confirmed by TASK-0071. Fresh npm scope
administration could not be confirmed because local npm authentication
returned `E401`; repository transfer and visibility remain unchanged.

**Publication status:** none.

**Formal legal clearance:** not performed.

**Public-launch authorization:** not granted.
