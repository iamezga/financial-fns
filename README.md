<div align="center">

# financial-fns

Financial and time-value calculations for TypeScript applications

[![NPM version](https://badgen.net/npm/v/financial-fns)](https://npmjs.com/package/financial-fns)
[![NPM downloads](https://badgen.net/npm/dw/financial-fns)](https://npmjs.com/package/financial-fns)
[![CI](https://github.com/iamezga/financial-fns/actions/workflows/ci.yml/badge.svg)](https://github.com/iamezga/financial-fns/actions/workflows/ci.yml)
[![Security audit](https://github.com/iamezga/financial-fns/actions/workflows/security.yml/badge.svg)](https://github.com/iamezga/financial-fns/actions/workflows/security.yml)
[![Open issues](https://badgen.net/github/open-issues/iamezga/financial-fns)](https://github.com/iamezga/financial-fns/issues)
[![Open prs](https://badgen.net/github/open-prs/iamezga/financial-fns)](https://github.com/iamezga/financial-fns/pulls)

</div>

`financial-fns` provides decimal arithmetic, loans, annuities, cash flows,
depreciation, calendars, fixed income, treasury bills and deterministic solver
APIs for Node.js applications.

The package has no runtime dependencies. Decimal arithmetic is implemented by
the library's own `Decimal` class, so applications do not need Decimal.js or
another decimal package to use it.

The package has a frozen 1.x root export. It preserves legacy
`number`/`NaN` behavior and offers additive `*Strict` APIs for explicit
validation and structured solver results.

## Install

```sh
npm install financial-fns
```

## Quick start

Use an investment's dated cash flows to calculate an annualized return:

```ts
import { xirr } from 'financial-fns'

const investment = [-10000, 2750, 4250, 3250, 2750]
const paymentDates = [
	new Date('2008-01-01'),
	new Date('2008-03-01'),
	new Date('2008-10-30'),
	new Date('2009-02-15'),
	new Date('2009-04-01'),
]

const annualRate = xirr(investment, paymentDates)
console.log(annualRate) // 0.3733625335188315
```

Negative values represent payments or outlays; positive values represent
receipts or proceeds. Dates must be ascending and correspond one-to-one with
cash flows.

CommonJS is also supported:

```ts
const { irrStrict } = require('financial-fns')

const result = irrStrict([-10000, 2750, 4250, 3250, 2750])
console.log(result.status, result.root)
```

Runnable browser, ESM and CommonJS examples are available in
[`examples/`](./examples).

The complete documentation is published at
[GitHub Pages](https://iamezga.github.io/financial-fns/).

## Documentation

### Public contracts

- [Financial semantics](https://iamezga.github.io/financial-fns/financial-semantics) - units, signs, precision,
  cash-flow models and date behavior.
- [Financial conventions](https://iamezga.github.io/financial-fns/conventions) - payment timing, cash-flow
  timing, day counts, rounding and multiple roots.
- [API contracts](https://iamezga.github.io/financial-fns/api-contracts) - legacy and strict behavior,
  migration contracts and compatibility matrices.
- [Error handling](https://iamezga.github.io/financial-fns/error-handling) - `FinancialError` codes and
  strict-domain behavior.
- [API stability](https://iamezga.github.io/financial-fns/api-stability) - public API and SemVer policy.
- [Deprecation policy](https://iamezga.github.io/financial-fns/deprecation-policy) - public API removal rules.
- [Migration guide](https://iamezga.github.io/financial-fns/migration) - upgrading and using legacy/strict
  APIs together.

### API and examples

- [API reference](https://iamezga.github.io/financial-fns/api-reference) - public function groups and
  signatures.
- [Decimal and money guide](https://iamezga.github.io/financial-fns/decimal-and-money) - exact arithmetic,
  rounding and presentation.
- [Conformance references](https://iamezga.github.io/financial-fns/conformance-references) - supported
  spreadsheets, standards and independent fixture sources.
- [Comparisons](https://iamezga.github.io/financial-fns/comparisons) - alternatives and explicit scope limits.
- [Canonical declarations](./etc/financial-fns.api.md) - API Extractor snapshot.

### Quality and releases

- [Quality and release guide](./docs/quality-and-releases.md) - tests,
  benchmarks, coverage, package smoke tests and provenance.
- [Node.js support](./docs/node-support.md) - maintained runtime matrix.
- [Security policy](./SECURITY.md) - supported releases and vulnerability reporting.

## Public API

The root import is the frozen public API. The library includes:

| Area                     | Main exports                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| Annuities and time value | `pv`, `pmt`, `ipmt`, `ppmt`, `amortizationSchedule`                   |
| Future value and rates   | `fv`, `fvSchedule`, `nper`, `effect`, `rate`, `rateStrict`            |
| Internal returns         | `irr`, `irrStrict`, `mirr`, `xirr`, `xirrStrict`                      |
| Present value            | `npv`, `npvStrict`, `xnpv`, `xnpvStrict`                              |
| Depreciation             | `sln`, `syd`, `db`, `ddb`, `vdb`                                      |
| Fixed income             | `macaulayDuration`, `modifiedDuration`, `convexity`                   |
| Bonds                    | `bondAccruedInterest`, `bondDirtyPrice`, `bondCleanPrice`, `bondYtm`  |
| Treasury bills           | Discount, investment and money-market yield functions                 |
| Loans                    | Remaining balance, total interest, payments and balloon helpers       |
| Calendars and day counts | UTC calendar helpers and day-count conventions                        |
| Decimal and money        | `Decimal`, `quantizeStrict`, `roundStrict`, `formatMoney`             |
| Cash flows               | Equality, sign changes, cumulative flows and discounted summaries     |
| Solver and errors        | `SolverResult`, `FinancialError`, root selection and function options |

Complete signatures and examples are in the
[API reference](./docs/api-reference.md).

## Compatibility

Legacy APIs preserve existing `number`/`NaN` behavior. Strict APIs expose
`FinancialError` or `SolverResult.status` and do not silently replace 1.x exports.

| API family                | Invalid or non-finite input | Convergence                        | Result         |
| ------------------------- | --------------------------- | ---------------------------------- | -------------- |
| Legacy numeric APIs       | Return `NaN`                | Return `NaN` when no result exists | `number`       |
| Strict IRR, XIRR and RATE | Throw `FinancialError`      | Return `SolverResult.status`       | `SolverResult` |
| Strict domain APIs        | Throw `FinancialError`      | Not applicable                     | Strict result  |

The complete contract matrix, solver policy and migration behavior are in
[API contracts](./docs/api-contracts.md).

## Financial conventions

The library does not infer a private accounting or regulatory policy:

- Negative cash flows are payments or outflows; positive cash flows are receipts
  or inflows.
- Rates are decimal fractions for the period named by the API.
- `0` means end-of-period payments and `1` means beginning-of-period payments.
- NPV uses period-zero as the 1.x default.
- XNPV uses the first dated flow at period zero and actual/365 fixed by default.
- Day counts, rounding and locale formatting are explicit named contracts.
- Dated cash-flow arrays must be ascending and correspond one-to-one.
- Public arrays and `Date` inputs are readonly and are not mutated.

See [Financial semantics](./docs/financial-semantics.md) and
[Financial conventions](./docs/conventions.md).

## Public roadmap

The next loan and credit capabilities are planned as backward-compatible,
standards-based primitives. Regulatory profiles will remain separate from
generic financial calculations.

- [ ] Nominal/effective and periodic rate conversions
- [ ] Interest accrued by period or day
- [ ] French amortization and EMI-level payments
- [ ] German amortization and fixed-principal schedules
- [ ] Bullet and interest-only payment schedules
- [ ] Payment calendars and business-day adjustments
- [ ] Principal/interest allocation and loan balances
- [ ] Prepayments and schedule recalculation policies
- [ ] Grace periods and delinquency calculations
- [ ] Revolving credit, card statements and minimum payments
- [ ] Leasing with residual value
- [ ] Variable-rate loans with indices, floors and caps
- [ ] Financed fees, insurance and associated costs
- [ ] Jurisdiction-specific TCEA/TAE/APR profiles

## Development

Requires Node.js 20 or newer.

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run coverage:check
npm run format
npm run api:check
npm run build
```

For contribution categories and validation requirements, read
[CONTRIBUTING.md](./CONTRIBUTING.md).

## Quality and release

The repository runs 100% statements, branches, functions and lines coverage,
API extraction, package smoke tests, bundle checks, benchmark checks,
dependency audits and Node.js LTS validation.

Release verification uses:

```sh
npm run release:check
npm run release:notes
npm run release:verify
```

See [Quality and release guide](./docs/quality-and-releases.md) for commands
and policies.

## Contributing and security

- Read [CONTRIBUTING.md](./CONTRIBUTING.md).
- Report vulnerabilities privately through [SECURITY.md](./SECURITY.md).
- Use [PULL_REQUEST_TEMPLATE.md](./PULL_REQUEST_TEMPLATE.md) for pull requests.
- Use [ISSUE_TEMPLATE.md](./ISSUE_TEMPLATE.md) for bug reports.
- Numerical bug reports require formula, inputs, expected values and an
  independent reference.

The package is maintained with zero runtime dependencies. The root export is
the public API for 1.x, while breaking changes require a major release and the
[Deprecation policy](./docs/deprecation-policy.md).
