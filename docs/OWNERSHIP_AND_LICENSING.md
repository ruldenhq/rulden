# Rulden Ownership and Licensing

Status: READY for independent Tester and Reviewer evaluation

Task: `TASK-0067`

Review baseline: `faba761667dc5c3d0bd9bdf5122325e5a46f99d4`

## Scope and limitation

This document records an engineering ownership, provenance, attribution, and
license review for the Rulden open-source core. It is not a formal legal
opinion, trademark clearance, or guarantee that no third-party expression
exists.

## Confirmed ownership context

Teslia Oleksandr Oleksiyovych confirmed that Project Forge / Rulden is an
independent personal project created for portfolio use, audience growth,
audience use, and possible future monetization. No employer, client,
university, contractor, collaborator, or other organization is known to hold
an ownership or approval claim.

The project is human-directed and substantially AI-assisted. ChatGPT/OpenAI,
Codex, Cursor, Grok, and Gemini were used as development or research tools.
AI assistance is recorded as provenance context and is not represented as
proof that every expression is unique.

Copyright holder:

`Teslia Oleksandr Oleksiyovych` (`puffynNeroun` on GitHub)

## Repository evidence

The read-only Builder audit inspected the repository at
`faba761667dc5c3d0bd9bdf5122325e5a46f99d4` and recorded:

- one Git author identity across the reachable history;
- no co-authored trailers;
- no user-identified intentional external source;
- no detected confidential, employer-owned, client-owned, or proprietary
  material;
- a clean repository-owned Gitleaks 8.30.1 scan over all reachable refs with
  zero findings;
- no audit blocker candidates;
- a clean and unchanged working tree after reconnaissance.

Heuristic scans do not prove universal originality. Any later-discovered copied
or adapted material with unclear terms must be attributed, replaced, removed,
or separately permitted before distribution continues.

## Distributed content classes

The repository contains runtime JavaScript modules, shell compatibility and
security scripts, GitHub workflows, Forge lifecycle contracts, prompts, role
contracts, task and artifact records, tests and fixtures, Markdown
documentation, and a small static Pages demonstration.

The npm-compatible package currently distributes its package manifest,
validator README, and runtime source files. Historical v0.6.x releases remain
immutable evidence under their original internal names.

## Dependency and tool licensing

The package has one production dependency:

- `yaml@2.9.0` - ISC License, installed as a normal package dependency and not
  bundled into the Rulden package archive.

GitHub Actions and Gitleaks are referenced or separately executed development
and CI tooling. Their source code is not incorporated into the Rulden package.
No repository-owned `NOTICE` or consolidated third-party notice file is
required by the currently detected distribution model.

If a future package bundles dependencies, copies upstream material, or ships
third-party assets, this conclusion must be reviewed again.

## Adopted license

The project adopts the **Apache License 2.0** (`Apache-2.0`). The exact official
license text is stored in the root `LICENSE` file.

Engineering rationale:

- permissive commercial use;
- compatibility with a separately operated proprietary hosted product;
- explicit patent license and patent-termination terms;
- standardized SPDX identity;
- clearer enterprise terms for a developer-tool core than the MIT fallback.

MIT was considered and remains permissive, but it does not contain an express
patent grant comparable to Apache-2.0.

## Notice and source-header decision

- Root `LICENSE`: required and present.
- Root `NOTICE`: omitted because no incorporated attribution notice requiring
  preservation was identified.
- `THIRD_PARTY_NOTICES.md`: omitted because the currently distributed package
  does not bundle or copy third-party source or assets.
- Mechanical per-file license headers: omitted because no evidence-backed
  requirement was identified.

## Contribution policy

Unsolicited external code contributions are temporarily closed during the
initial beta-preparation period. Feedback, issues, and security reports may be
accepted through the repository's supported channels.

When contribution governance is deliberately opened, the intended model is:

- inbound equals outbound under Apache-2.0;
- Developer Certificate of Origin 1.1 sign-off;
- no Contributor License Agreement unless a concrete dual-licensing,
  assignment, or organizational requirement later justifies it.

## Required re-review triggers

Repeat this review before or after any of the following:

- copying or adapting upstream code, prompts, templates, documentation, or
  visual assets;
- bundling dependencies;
- accepting external code contributions;
- transferring copyright to a company;
- dual licensing;
- introducing client, employer, university, or contractor material;
- changing the package distribution inventory;
- discovering material with unclear provenance.

## Conclusion

The engineering evidence supports Apache-2.0 adoption and progression to
independent Tester and Reviewer evaluation. No current ownership, attribution,
secret, dependency-license, or distribution blocker was identified.
