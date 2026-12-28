# Quality and release verification

## Quality gates

Documentation uses VitePress as a development dependency. Its generated output
and caches are kept under `docs/.vitepress/` and are excluded from the npm
package tarball.

Use the following commands for local documentation work:

```sh
npm run docs:dev
npm run docs:build
npm run docs:preview
```

Package dependency policy: the published package must have no runtime
dependencies. Development tooling may use pinned or audited dependencies, but
these tools must not be required to import or execute `financial-fns`.

Run focused checks during development, then the complete repository gates:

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

Every completed implementation phase must preserve 100% statements, branches,
functions and lines coverage.

## Tests

- `npm run test` runs the Vitest suite.
- `npm run test:property` runs cash-flow, UTC calendar, annuity and depreciation
  property suites.
- `npm run test:mutation` mutates the decimal core and root solvers.
- `npm run test:coverage` writes the coverage report.
- `npm run coverage:check` executes tests and enforces the repository coverage
  policy.

Coverage ignores and silently reduced thresholds are rejected.

## API and package verification

- `npm run api:update` updates the intentional API Extractor snapshot.
- `npm run api:check` detects accidental declaration or export changes.
- `npm run package:smoke` builds and tests the packed ESM/CJS tarball in an
  isolated consumer.
- `npm run bundle:check` verifies configured bundle budgets.
- `npm run lts:check` verifies the Node.js support matrix.

## Benchmarks

`npm run benchmark` reports Node.js, platform and architecture metadata with
median and individual samples.

Benchmark results are observations, not universal performance guarantees.
Repeated runs on the same Node.js/platform/architecture combination are needed
before attributing a change to implementation.

Baseline updates require representative measurements and explicit review.

## Security

`npm run security:check` audits production dependencies and blocks high or
critical findings.

`npm run security:review` reports the complete development dependency audit.
The monthly security workflow runs both reviews on the locked dependency tree.

Publishing blocks on high or critical production findings. Exceptions require
an explicit roadmap decision, named owner, expiry date and lockfile review.

## Release verification

```sh
npm run release:check
npm run release:notes
npm run release:verify
```

`release:check` verifies:

- package name and SemVer;
- the root package export;
- the matching changelog release section;
- release provenance configuration.

`release:notes` prints the changelog section for GitHub release notes.

After publication, `release:verify` reads npm registry metadata and verifies:

- package name;
- package version;
- tarball URL;
- integrity metadata;
- npm provenance attestations.
