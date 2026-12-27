# Security policy

## Supported releases

Security fixes apply to the maintained package line on the `main` branch and the
currently published npm release. Older versions are not guaranteed to receive
backports.

## Reporting a vulnerability

Do not open a public issue for a vulnerability that could expose users or
systems.

Use the GitHub private vulnerability reporting flow for this repository:

<https://github.com/iamezga/financial-fns/security/advisories/new>

If private vulnerability reporting is unavailable, email
`ezemgaray@gmail.com` with the subject `financial-fns security report`.
Include:

- Affected version or commit
- Reproduction steps or a minimal example
- Impact assessment
- Suggested mitigation, when available
- The disclosure timeline you consider reasonable

Please do not include secrets or unpublished private data.

## Response process

Reports are reviewed manually. The maintainer will acknowledge the report,
validate impact and scope, prepare a fix, and coordinate disclosure when
appropriate. Severity and remediation time depend on exploitability, affected
inputs and dependency scope.

## Dependency review

The repository runs:

- `npm run security:check` for production dependencies
- `npm run security:review` for production and development dependency context
- A monthly `.github/workflows/security.yml` audit on the locked dependency tree
- A release security gate before publishing

High or critical production findings block release under
`config/security-policy.json`. Moderating a finding or granting an exception
requires an explicit roadmap decision, named owner, expiry date and lockfile
review.
