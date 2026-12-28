# Node.js support and maintenance

## Current policy

The package:

- supports Node.js 20 or newer;
- tests Node.js 20, 22 and 24;
- publishes from Node.js 24;
- declares `engines.node >=20`.

`config/node-lts-policy.json` is the machine-readable source for the support
floor, maintained matrix, publish line and maintenance criteria. The policy
must agree with `package.json` and `.github/workflows/ci.yml`.

## Maintained runtime lines

A maintained runtime line is:

- included in the CI matrix;
- exercised with package smoke tests;
- covered by the public support and security policy;
- included in the package metadata and release evidence.

Active and maintenance LTS status can change. Update the policy by a reviewed,
dated change to the configuration and documentation, not by assumptions in
release automation.

## Adding a runtime

Add a runtime line only after:

- the runtime is available in the CI setup;
- API, coverage, bundle and package smoke checks pass;
- the package and documentation agree on the change;
- the approved policy record identifies the release impact.

Adding a maintained line is an additive policy update. It does not replace or
remove an existing floor.

## Removing or raising the support floor

Raising `engines.node` or removing a support-floor runtime requires explicit
compatibility approval. The minimum notice period is 12 months for a removal
or major migration. The notice must identify:

- the affected runtime;
- the final supported package release;
- the minimum replacement Node.js release;
- migration and upgrade validation commands;
- the release or major-version decision.

The existing `removalPolicy` is not an implicit immediate change to 1.x. Do not
raise `engines.node` through ordinary bug-fix or feature work.

## Security and maintenance

Security fixes apply to the maintained package line on `main` and the currently
published npm release. Older package releases are not guaranteed backports.
Unsupported runtime combinations receive no additional maintenance guarantee.

Users should:

- use a maintained Node.js LTS release;
- keep a lockfile or reproducible dependency installation;
- upgrade the package and runtime using the documented compatibility gates;
- report runtime-specific defects with Node.js, OS and architecture metadata.
