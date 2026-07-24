# Security Policy

## Supported versions

Rulden is currently preparing the `0.7.0-beta.1` prerelease candidate.

Until a public release exists, security fixes are applied to the current development branch and the latest maintained beta candidate. Historical Forge releases are preserved as evidence and are not promised ongoing security support.

## Reporting a vulnerability

Do not disclose suspected vulnerabilities in a public GitHub issue, discussion, pull request, or social-media post.

Repository-level GitHub private vulnerability reporting has not yet been verified as part of the public repository configuration.

Until a verified private reporting channel is published, do not send vulnerability details through public issues, discussions, pull requests, or other public channels. A later repository-configuration task must enable and document the supported private reporting route before public vulnerability intake begins.

Include:

- affected version or commit;
- affected command or workflow;
- reproduction steps;
- expected and observed behavior;
- security impact;
- any suggested mitigation;
- whether the report contains credentials or sensitive repository data.

Do not include real production credentials. Use redacted examples or disposable test credentials.

## Response expectations

A report will be acknowledged when it is reviewed. No fixed response or remediation SLA is promised during the prerelease phase.

The maintainer may request additional reproduction details, coordinate a fix, and delay public disclosure until users have a reasonable opportunity to update.

## Scope

Security-relevant areas include:

- package and CLI execution;
- repository path handling;
- task and artifact parsing;
- operator commands that can mutate GitHub state;
- release and publishing workflows;
- dependency and supply-chain behavior;
- secret scanning and accidental credential exposure.

Product requests, general bugs without security impact, and unsupported environment questions belong in the normal issue process after the public repository is available.

## Safe-harbor expectations

Good-faith research should:

- use test repositories and test accounts;
- avoid accessing data that does not belong to the researcher;
- avoid service disruption;
- avoid persistence or destructive changes;
- stop after demonstrating the issue;
- allow reasonable time for remediation before disclosure.

This policy does not authorize violating applicable law or third-party terms.
