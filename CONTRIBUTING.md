# Contributing

Contributions should preserve the public compatibility policy and add focused
financial or developer-experience coverage.

## Development setup

Use Node.js 20 or newer and npm:

```sh
npm ci
npm run typecheck
npm run lint
npm run format
npm test
```

## Making changes

- Keep public exports in `src/lib/index.ts` and the root barrel in `src/index.ts`.
- Preserve legacy `number`/`NaN` behavior and strict `FinancialError` behavior.
- Do not mutate caller-owned arrays or `Date` instances.
- Add JSDoc to every public function, type, interface, class and exported constant
  affected by the change.
- Add focused Vitest coverage next to existing tests.
- Update public documentation and, when declarations change intentionally,
  run `npm run api:update` and review `etc/financial-fns.api.md`.
- Do not use `CHANGELOG.md` for implementation phases or feature work.

## Contribution categories

Choose the category that best describes the focused change:

- **Formula:** implement or correct a financial formula, preserving units,
  signs, conventions and compatibility behavior.
- **Conformance:** add or review deterministic public golden fixtures and
  independent reference sources.
- **Documentation:** clarify public semantics, conventions, migration guidance
  or contributor guidance.
- **Performance:** improve a measured bottleneck with benchmarks and no
  accidental financial behavior change.
- **Tooling:** improve build, test, lint, release, package or workflow checks
  without changing runtime exports.

Numerical contributions should document the formula and assumptions rather
than relying on private or business-specific conventions. Pull requests should
include independent golden fixtures where the behavior is numerical.
Use the [supported conformance reference register](docs/conformance-references.md)
to identify an independently maintained source and record its edition or stable
identifier, supported scope and reuse limitations.

## Validation

Run the smallest relevant test first, then the repository gates:

```sh
npm run test
npm run coverage:check
npm run typecheck
npm run lint
npm run format
npm run api:check
npm run build
npm run package:smoke
npm run bundle:check
npm run lts:check
npm run security:check
```

Every completed phase must preserve 100% statements, branches, functions and
lines coverage. A pull request should include only directly related changes.
The pull request template is [PULL_REQUEST_TEMPLATE.md](PULL_REQUEST_TEMPLATE.md).

## Financial changes

Document units, sign conventions, rounding, payment timing, dates and edge
domains. Numerical or conformance changes require public behavior vectors and
tests, not implementation-only branch coverage.

## Reporting and conduct

Follow the repository code of conduct and use a private security channel for
vulnerabilities. Normal bugs and feature requests belong in GitHub issues.
