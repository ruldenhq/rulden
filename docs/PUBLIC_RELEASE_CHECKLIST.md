# Public Release Checklist

## Current boundary

Rulden is a public-source research beta and reference implementation.

The canonical repository is public at `ruldenhq/rulden`, but
`@ruldenhq/cli@0.7.0-beta.1` is not published to npm.

Source checkout is the current executable path. This checklist does not
authorize npm publication, a new Git tag, a GitHub Release, trusted-publisher
configuration, or any other external mutation.

## Repository

- [x] Canonical repository identity is `ruldenhq/rulden`.
- [x] Repository visibility is public.
- [x] Canonical repository description is applied.
- [x] Private vulnerability reporting is enabled.
- [x] Protected-main delivery and required checks are active.
- [x] Repository Actions policy and SHA-pinning enforcement are active.
- [x] Dedicated release environment `npm-release` exists.
- [ ] Final repository-state read-back is repeated for the exact release commit.

## Package candidate

- [x] Package name is `@ruldenhq/cli`.
- [x] Candidate version is `0.7.0-beta.1`.
- [x] Public binary is `rulden`.
- [x] Package homepage points to the canonical GitHub README.
- [x] Local npm-compatible tarball construction is verified.
- [ ] Exact tarball inventory is reverified for the approved publication commit.
- [ ] npm account, organization, and package-creation control are authenticated.
- [ ] Package version availability is rechecked immediately before publication.
- [ ] Trusted-publisher identity is configured and independently read back.
- [ ] Exact beta is published under the `beta` dist-tag.
- [ ] npm provenance is independently verified.
- [ ] No accidental `latest` dist-tag exists.

## Installation and consumers

- [x] Source-checkout verification is documented.
- [ ] Published project-local npm installation succeeds outside the source checkout.
- [ ] Published project-local pnpm installation succeeds outside the source checkout.
- [ ] Global and one-off execution policy is explicitly verified or rejected.
- [ ] Supported Linux, WSL, macOS, and Windows claims are backed by evidence.
- [ ] External onboarding is completed by a new user.
- [ ] Two independent consumer repositories complete the required workflow.

## Documentation

- [x] README states that npm distribution is unavailable.
- [x] Package README separates source checkout from future registry installation.
- [x] Distribution documentation marks registry instructions as post-publication.
- [x] Security reporting instructions use the verified private reporting route.
- [x] Historical release and identity evidence remains distinguishable.
- [x] Pages walkthrough is framed as a maximum-traceability research workflow.
- [ ] Contribution, support, and community instructions receive final release review.
- [ ] All commands and expected outputs are verified against the exact release commit.

## Privacy and security

- [ ] Public-facing files receive a final personal-data and private-path review.
- [ ] Full-history secret scanning passes for the exact release commit.
- [ ] Package contents contain no credentials, authentication files, or private data.
- [ ] Bootstrap publication credentials follow the approved minimum-scope policy.
- [ ] Bootstrap credentials are removed and revoked after trusted publishing is verified.

## Verification and decision

- [ ] Focused executive-review contract tests pass.
- [ ] Canonical package verification passes.
- [ ] Rulden contract validation passes.
- [ ] Working tree is clean.
- [ ] Exact release commit is identified and approved.
- [ ] Post-publication registry and installation evidence is recorded.
- [ ] Final independent review authorizes the requested release operation.

Until every gate required for the intended release is satisfied, the result
remains a public-source research beta rather than a published npm release.
