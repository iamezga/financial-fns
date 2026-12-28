<div align="center">

# financial-fns

Library with financial functions, useful calculations and constants

[![NPM version](https://badgen.net/npm/v/financial-fns)](https://npmjs.com/package/financial-fns)
[![NPM downloads](https://badgen.net/npm/dw/financial-fns)](https://npmjs.com/package/financial-fns)
[![CI](https://github.com/iamezga/financial-fns/actions/workflows/ci.yml/badge.svg)](https://github.com/iamezga/financial-fns/actions/workflows/ci.yml)
[![Security audit](https://github.com/iamezga/financial-fns/actions/workflows/security.yml/badge.svg)](https://github.com/iamezga/financial-fns/actions/workflows/security.yml)
[![Open issues](https://badgen.net/github/open-issues/iamezga/financial-fns)](https://github.com/iamezga/financial-fns/issues)
[![Open prs](https://badgen.net/github/open-prs/iamezga/financial-fns)](https://github.com/iamezga/financial-fns/pulls)

</div>

<div align="center">

<a href="https://www.buymeacoffee.com/ezemgaray">
<img src="https://cdn.buymeacoffee.com/buttons/default-black.png" width="170" />
</a>
</div>

---

## Install

```sh
npm install financial-fns
```

## Contributing and security

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) for setup and validation guidance.
- Report vulnerabilities privately through [SECURITY.md](./SECURITY.md).
- Use [PULL_REQUEST_TEMPLATE.md](./PULL_REQUEST_TEMPLATE.md) for pull requests.
- Use [ISSUE_TEMPLATE.md](./ISSUE_TEMPLATE.md) for bug reports.
- Numerical bug reports should use the numerical issue form under
  `.github/ISSUE_TEMPLATE/numerical-bug.yml` and include formula, inputs,
  expected values and an independent reference.
- Review [API stability](./docs/api-stability.md) and [Deprecation policy](./docs/deprecation-policy.md).
- Review [strict error handling](./docs/error-handling.md) for public
  `FinancialError.code` and `details` conventions.
- Use the [supported conformance reference register](./docs/conformance-references.md)
  when adding independent numerical golden vectors.
- Review [comparison scope and alternatives](./docs/comparisons.md) before
  interpreting compatibility or feature coverage claims.

## Usage

Use se import or require

**ES6 Modules**

```typescript
import { xirr } from 'financial-fns'

const result = xirr(
	[-10000, 2750, 4250, 3250, 2750],
	[
		new Date('2008-01-01'),
		new Date('2008-03-01'),
		new Date('2008-10-30'),
		new Date('2009-02-15'),
		new Date('2009-04-01'),
	],
)

console.log('RESULT', result) // RESULT 0.3733625335188315
```

**CommonJS**

```typescript
const { xirr } = require('financial-fns')

const result = xirr(
	[-10000, 2750, 4250, 3250, 2750],
	[
		new Date('2008-01-01'),
		new Date('2008-03-01'),
		new Date('2008-10-30'),
		new Date('2009-02-15'),
		new Date('2009-04-01'),
	],
)

console.log('RESULT', result) // RESULT 0.3733625335188315
```

## API reference index

The root import is the frozen public API. The canonical declaration snapshot is
[etc/financial-fns.api.md](./etc/financial-fns.api.md). API Extractor verifies
the exported signatures and types; use the README sections below for conventions
and runnable examples.

| Area                       | Public exports                                                                                                                                                                                                                                                                                                                            |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Annuities and time value   | `pv`, `pmt`, `ipmt`, `ppmt`, `amortizationSchedule`, `DueDate`                                                                                                                                                                                                                                                                            |
| Future value and rates     | `fv`, `fvSchedule`, `nper`, `effect`, `rate`, `rateStrict`                                                                                                                                                                                                                                                                                |
| Internal returns           | `irr`, `irrStrict`, `mirr`, `xirr`, `xirrStrict`                                                                                                                                                                                                                                                                                          |
| Present value              | `npv`, `npvStrict`, `xnpv`, `xnpvStrict`, `NpvOptions`, `NpvCashFlowConvention`                                                                                                                                                                                                                                                           |
| Depreciation               | `sln`, `syd`, `db`, `ddb`, `vdb`                                                                                                                                                                                                                                                                                                          |
| Fixed income               | `macaulayDuration`, `modifiedDuration`, `convexity`                                                                                                                                                                                                                                                                                       |
| Bonds                      | `bondAccruedInterest`, `bondAccruedInterestStrict`, `bondDirtyPrice`, `bondDirtyPriceStrict`, `bondCleanPrice`, `bondCleanPriceStrict`, `bondYtm`, `bondYtmStrict`, plus bond option and type exports                                                                                                                                     |
| Treasury bills             | `treasuryBillDiscountRate`, `treasuryBillDiscountRateStrict`, `treasuryBillInvestmentYield`, `treasuryBillInvestmentYieldStrict`, `treasuryBillMoneyMarketYield`, `treasuryBillMoneyMarketYieldStrict`, plus treasury option types                                                                                                        |
| Loans                      | `loanRemainingBalance`, `loanRemainingBalanceStrict`, `loanTotalInterest`, `loanTotalInterestStrict`, `loanTotalPayments`, `loanTotalPaymentsStrict`, `loanBalloonPayment`, `loanBalloonPaymentStrict`, `LoanTotals`                                                                                                                      |
| Calendars and day counts   | `isCalendarBusinessDay`, `isCalendarBusinessDayStrict`, `addCalendarMonths`, `addCalendarMonthsStrict`, `addCalendarYears`, `addCalendarYearsStrict`, `addCalendarBusinessDays`, `addCalendarBusinessDaysStrict`, `dayCountByDate`, `dayCountByDateTime`, `dayCountFraction`, `dayCountFractionStrict`, plus calendar and day-count types |
| Decimal and money          | `Decimal`, `DecimalLike`, `quantizeStrict`, `round`, `roundStrict`, `formatMoney`, `formatMoneyStrict`, plus rounding and money option types                                                                                                                                                                                              |
| Cash-flow helpers          | `cashFlowsEqual`, `cashFlowsEqualStrict`, `cashFlowSignChanges`, `cashFlowSignChangesStrict`, `cumulativeCashFlows`, `cumulativeCashFlowsStrict`, `discountedCashFlowSummary`, `discountedCashFlowSummaryStrict`, plus tolerance and summary types                                                                                        |
| Solver and errors          | `FinancialError`, `FinancialErrorCode`, `SolverResult`, `FunctionOptions`, `RootSelection`                                                                                                                                                                                                                                                |
| Constants and date helpers | `FREQUENCIES`, `FINANCIAL_YEAR_IN_DAYS`, `FINANCIAL_YEAR_IN_MONTHS`, `FINANCIAL_YEAR_IN_WEEKS`, `FINANCIAL_MONTH_IN_DAYS`, `NATURAL_YEAR_IN_DAYS`, `getDaysByFrequency`, `getLastDateOfMonth`                                                                                                                                             |

Legacy numeric exports return `NaN` for invalid domains. Strict exports
(`*Strict`) throw `FinancialError` or return `SolverResult` when the operation is
a solver. See [Legacy and strict contracts](#legacy-and-strict-contracts) before
migrating code.

For the public financial model, see:

- [Financial semantics](./docs/financial-semantics.md)
- [Financial conventions](./docs/conventions.md)
- [Migration and compatibility](./docs/migration.md)

Runnable package examples are under `examples/`:

- `esm.mjs` for ES modules
- `commonjs.cjs` for CommonJS
- `browser.html` plus `browser.js` for a package-bundled browser application

Browser example setup:

1. Install `financial-fns` in an application managed by a browser bundler.
2. Copy `examples/browser.html` and `examples/browser.js` into the application's
   source or public entry area.
3. Keep `import { npv, irrStrict } from 'financial-fns'`; the bundler resolves the
   package root export.
4. Build and serve the application through the bundler. The example does not
   require a CDN or direct `src/` import.

## Functions

The examples below are organized around a financial use case. Each result uses
the documented cash-flow signs, units, periodicity and date conventions. Excel
names are compatibility references only; they are not the source of the
library's financial semantics.

### XIRR

Calculates the annualized internal return for dated cash flows that do not occur
at regular intervals. Negative values are investments or payments; positive
values are proceeds or receipts. Dates must be ascending and correspond
one-to-one with the cash flows.

```ts
xirr(cashFlow, dates, guess)
```

**Example**

```ts
// An investment with dated proceeds rather than monthly or annual periods.
const result = xirr(
	[-10000, 2750, 4250, 3250, 2750],
	[
		new Date('2008-01-01'),
		new Date('2008-03-01'),
		new Date('2008-10-30'),
		new Date('2009-02-15'),
		new Date('2009-04-01'),
	],
)
console.log(result) // 0.3733625335188315
```

Excel compatibility: `=XIRR(cashFlow, dates, guess)` in English and
`=TIR.NO.PER(cashFlow, dates, guess)` in Spanish.

## IRR

Calculates the periodic internal rate of return for regular, equal intervals.
Use this for a recurring investment or project schedule where the interval
between every pair of cash flows is the same.

```ts
// guess default 0,1
irr(cashFlow, guess)
```

**Example**

```ts
// Initial investment, followed by four periodic cash inflows.
const result = irr([-10000, 2750, 4250, 3250, 2750])
console.log(result) // 0.1154127831005586
```

Excel compatibility: `=IRR(cashFlow, guess)` in English and `=TIR(cashFlow, guess)`
in Spanish.

## NPV

Calculates the present value of an investment or project using a discount rate
per period. Negative flows are outflows and positive flows are inflows. The
default 1.x convention treats the first flow as period zero: it is not
discounted.

```ts
// rate default 0
npv(cashFlow, rate)
```

**Example**

```ts
// Evaluate a project with an initial outflow and equal periodic inflows.
const result = npv(
	[
		-1333.11, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46,
		178.46, 178.46, 178.46, 178.46,
	],
	0.05,
)
console.log(result) // 248.62588704065456
```

Excel compatibility: `=NPV(rate, cashFlow)` in English and `=VNA(rate, cashFlow)`
in Spanish. Excel's cash-flow range conventions must be read together with
this library's explicit period-zero default.

## XNPV

Calculates present value for dated cash flows that may occur at irregular
intervals. The first dated flow is at period zero; later flows are discounted
using elapsed days and actual/365 by default.

```ts
// rate default 0
xnpv(cashFlow, dates, rate)
```

**Example**

```ts
// Value an investment whose proceeds arrive on specific calendar dates.
const result = xnpv(
	[-10000, 2750, 4250, 3250, 2750],
	[
		new Date('2008-01-01'),
		new Date('2008-03-01'),
		new Date('2008-10-30'),
		new Date('2009-02-15'),
		new Date('2009-04-01'),
	],
	0.1,
)
console.log(result) // 1994.5100406532633
```

Excel compatibility: `=XNPV(rate, cashFlow, dates)` in English and
`=VNA.NO.PER(rate, cashFlow, dates)` in Spanish. For exact policy, use the
documented day-count and date conventions rather than assuming spreadsheet
behavior.

## Rate

Calculates the periodic interest rate implied by an annuity or loan. Convert
the returned periodic rate only when the application requires an annualized
rate; this API does not infer whether periods are monthly or annual.

```ts
rate(
	nPeriods,
	payment,
	presentValue,
	(futureValue = 0),
	(dueDateType = 0),
	(guess = 0.1),
)
```

**Example**

```ts
const monthlyRate = rate(4 * 12, -200, 8000)
console.log(monthlyRate) // 0.0077014724882104105
const annualRate = rate(4 * 12, -200, 8000) * 12
console.log(annualRate) // 0.09241766985852493
```

Excel compatibility: `=RATE(nper, payment, pv, fv, type, guess)` in English
and `=TASA(...)` in Spanish. The returned period is determined by the schedule;
this example is monthly, so the annualized value is shown separately.

## Phase 4 functions

### Time value of money

```ts
pv(rate, totalPeriods, payment, (futureValue = 0), (dueDateType = 0))
pmt(rate, totalPeriods, presentValue, (futureValue = 0), (dueDateType = 0))
ipmt(
	rate,
	period,
	totalPeriods,
	presentValue,
	(futureValue = 0),
	(dueDateType = 0),
)
ppmt(
	rate,
	period,
	totalPeriods,
	presentValue,
	(futureValue = 0),
	(dueDateType = 0),
)
mirr(cashFlows, financeRate, reinvestRate)
amortizationSchedule(
	rate,
	totalPeriods,
	presentValue,
	(futureValue = 0),
	(dueDateType = 0),
)
```

These functions use the existing decimal core and return `NaN` for invalid legacy inputs.
`dueDateType` is `0` for end-of-period and `1` for beginning-of-period.

### Depreciation

```ts
sln(cost, salvage, life)
syd(cost, salvage, life, period)
db(cost, salvage, life, period, (month = 12))
ddb(cost, salvage, life, period, (factor = 2))
vdb(
	cost,
	salvage,
	life,
	startPeriod,
	endPeriod,
	(factor = 2),
	(noSwitch = false),
)
```

Period, life and range arguments are validated. Invalid inputs return `NaN` in the
compatibility API.
SLN returns `(cost - salvage) / life`. SYD uses one-based periods and
`(life - period + 1) / (life * (life + 1) / 2)`. DB applies a fixed rounded
declining-balance rate with first-year month proration and never falls below
salvage. DDB caps each period at `balance - salvage`. VDB uses zero-based,
inclusive ranges and can switch to straight-line unless `noSwitch` is `true`.
Units-of-production depreciation remains outside this phase.

### UTC calendar helpers

```ts
isCalendarBusinessDay(date, options?)
addCalendarBusinessDays(date, businessDays, options?)
addCalendarMonths(date, months, options?)
addCalendarYears(date, years, options?)
```

Strict variants use the `Strict` suffix and throw `FinancialError`. Calendar
dates are copied and normalized to UTC midnight; caller-owned `Date` instances
are never mutated. `timezone` is restricted to `UTC`. `weekends` accepts
zero-based UTC weekdays, `holidays` accepts explicit immutable UTC dates, and
`endOfMonth` enables month-end due-date behavior. Duplicate holidays are
invalid.

### Exact decimal and money formatting

```ts
quantizeStrict(value, scale, (options = {}))
roundStrict(value, (places = 2), (options = {}))
formatMoney(value, (options = {}))
formatMoneyStrict(value, (options = {}))
```

`RoundingMode` supports `ceil`, `floor`, `expand`, `trunc`, `halfCeil`,
`halfFloor`, `halfExpand` and `halfEven`. The existing `round()` compatibility
API remains half-up and can be replaced by `halfExpand` semantics in strict
APIs. Scale is an integer from `0` through `20`; `preserve` retains the input
decimal scale and `currency` resolves minor units through `Intl`.

`Intl` controls locale presentation only. Exact decimal rounding is performed
before formatting and does not change under a locale. Legacy formatting returns
`NaN` as a string sentinel for invalid inputs; strict APIs throw
`FinancialError`.

### Duration and convexity

```ts
macaulayDuration(cashFlows, yieldRate, (frequency = 1))
modifiedDuration(cashFlows, yieldRate, (frequency = 1))
convexity(cashFlows, yieldRate, (frequency = 1))
```

Cash flows are assumed to occur at periods `1` through `n`. Fixed-income reference
vectors are maintained in `tests/conformance/v1/fixed-income.json`.

### Bond prices and yield

```ts
bondAccruedInterest(settlement, maturity, couponRate, couponFrequency, options?)
bondDirtyPrice(settlement, maturity, couponRate, couponFrequency, yieldRate, options?)
bondCleanPrice(settlement, maturity, couponRate, couponFrequency, yieldRate, options?)
bondYtm(settlement, maturity, couponRate, couponFrequency, price, options?)
bondAccruedInterestStrict(settlement, maturity, couponRate, couponFrequency, options?)
bondDirtyPriceStrict(settlement, maturity, couponRate, couponFrequency, yieldRate, options?)
bondCleanPriceStrict(settlement, maturity, couponRate, couponFrequency, yieldRate, options?)
bondYtmStrict(settlement, maturity, couponRate, couponFrequency, price, options?, solverOptions?)
```

Bond coupon rates are annual decimal rates: `0.05` represents 5%. Coupon
frequency is `1`, `2`, `4` or `12` coupons per year. The default redemption
value and price scale are `100`. Dirty prices include accrued interest; clean
prices exclude it. `yieldConvention: 'nominal'` converts the annual nominal
yield to a periodic yield, while `'periodic'` treats `yieldRate` directly as the
periodic yield. Day-count, end-of-month and UTC settlement conventions are
explicit options. Legacy bond APIs return `NaN` for invalid inputs; strict APIs
throw `FinancialError`, and YTM strict APIs return `SolverResult`.

### Treasury bills and money-market yields

```ts
treasuryBillDiscountRate(settlement, maturity, price, options)
treasuryBillInvestmentYield(settlement, maturity, price, options)
treasuryBillMoneyMarketYield(settlement, maturity, price, options)
treasuryBillDiscountRateStrict(settlement, maturity, price, options)
treasuryBillInvestmentYieldStrict(settlement, maturity, price, options)
treasuryBillMoneyMarketYieldStrict(settlement, maturity, price, options)
```

Treasury-bill calculations use actual elapsed UTC days. `yearBasis` must be
explicitly `360` or `365`; `redemptionValue` defaults to `100`. The discount
rate uses redemption as the denominator, the investment yield uses price, and
the money-market yield uses price with a 360-day denominator. The legacy APIs
return `NaN` for invalid inputs; strict APIs throw `FinancialError`.

### Loan balances, totals and balloons

```ts
loanRemainingBalance(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
loanTotalInterest(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
loanTotalPayments(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
loanBalloonPayment(rate, totalPeriods, presentValue, futureValue?, dueDateType?)
```

The strict variants add `Strict` to each function name and throw
`FinancialError` for invalid domains. Helpers reuse PMT/IPMT/PPMT and preserve
`dueDateType = 0` for end-of-period payments and `1` for beginning-of-period
payments. `futureValue` is the contractual balloon payment and is not inferred
from a rounded schedule balance.

### Cash-flow helpers

```ts
cashFlowsEqual(left, right, options?)
cashFlowSignChanges(cashFlow)
cumulativeCashFlows(cashFlow)
discountedCashFlowSummary(cashFlow, rate?, options?)
```

Equality uses `absolute` and `relative` tolerances. The strict variants
`cashFlowsEqualStrict`, `cashFlowSignChangesStrict`,
`cumulativeCashFlowsStrict` and `discountedCashFlowSummaryStrict` throw
`FinancialError` for invalid domains. Cumulative flows are frozen readonly
arrays. Discounted summaries report inflows, outflows, discounted inflows,
discounted outflows and net present value. Periodic summaries preserve NPV
period-zero/period-one conventions; dated summaries reuse XNPV actual/365
behavior unless a named day-count convention is supplied.

## NPER

Calculates the number of payment periods required to reach a future balance,
given a periodic rate and constant payment. The example represents a 25,000
currency-unit loan paid at 500 currency units per period with no interest.

```ts
nper(rate, payment, presentValue, (futureValue = 0), (dueDateType = 0))
```

**Example**

```ts
const result = nper(0, 500, -25000)
console.log(result) // 50
```

Excel compatibility: `=NPER(rate, payment, presentValue, futureValue, type)`
in English and `=NPER(...)` in Spanish.

## FV

Calculates the future value of a savings plan or lump-sum investment. Payments
and present value use a consistent sign convention, and `dueDateType` identifies
whether each payment occurs at the beginning or end of the period.

```ts
fv(rate, totalPeriods, payment, (presentValue = 0), (dueDateType = 0))
```

**Example**

```ts
// Twelve monthly deposits of 1,000 currency units at 1% per month.
const result = fv(0.12 / 12, 12, -1000)
console.log(result) // 12682.503013196972
```

Excel compatibility: `=FV(rate, periods, payment, presentValue, type)` in
English and `=VF(rate, periods, payment, presentValue, type)` in Spanish.

## FV Schedule

Calculates the future value of principal after applying a sequence of
period-specific interest rates. Use this for variable-rate projections rather
than a constant-rate annuity.

```ts
fvSchedule(principal, schedule)
```

**Example**

```ts
// Apply 2%, 5% and 3% successively to the same principal.
const result = fvSchedule(336, [0.02, 0.05, 0.03])
console.log(result) // 370.65168
```

Excel compatibility: `=FVSCHEDULE(principal, schedule)` in English and
`=VF.PLAN(principal, schedule)` in Spanish.

## Effect

Converts a nominal annual decimal rate into the effective annual rate for a
given number of compounding periods per year. The rate is a decimal fraction,
so `0.1` represents 10%.

```ts
effect(rate, nPeriods)
```

**Example**

```ts
// 10% nominal annual rate compounded monthly.
const result = effect(0.1, 12)
console.log(result) // 0.10471306744129724
```

Excel compatibility: `=EFFECT(nominalRate, periodsPerYear)` in English and
`=INT.EFECTIVO(nominalRate, periodsPerYear)` in Spanish.

## Day count by date

Count days between two dates without time

```ts
dayCountByDate(dateFrom, dateTo, (abs = false))
```

**Example**

```ts
const dayCount = dayCountByDate(new Date('2022-06-10'), new Date('2022-02-18'))
console.log(dayCount) // -112

const dayCountAbs = dayCountByDate(
	new Date('2022-06-10'),
	new Date('2022-02-18'),
	true,
)
console.log(dayCountAbs) // 112
```

## Day count by dateTime

Count days between two dates without time

```ts
dayCountByDateTime(dateFrom, dateTo, (abs = false))
```

**Example**

```ts
const dayCount = dayCountByDateTime(
	new Date('2022-03-04 22:00:00'),
	new Date('2022-02-27 22:00:00'),
)
console.log(dayCount) // -5

const dayCountAbs = dayCountByDateTime(
	new Date('2022-03-04 22:00:00'),
	new Date('2022-02-27 22:00:00'),
	true,
)
console.log(dayCountAbs) // 5
const dayCountAbs2 = dayCountByDateTime(
	new Date('2022-03-04 23:00:00'),
	new Date('2022-02-27 22:00:00'),
	true,
)
console.log(dayCountAbs2) // 5.04
```

## Get days by frequency

Get total days in a frequency

```ts
getDaysByFrequency(frequency)
```

**Example**

```ts
/**
 * weekly: 7,
 * biWeekly: 14,
 * monthly: 1,
 * everyTwoMonths: 2,
 * everyThreeMonths: 3,
 * everyFourMonths: 4,
 * everySixMonths: 6,
 * yearly: 12,
 */
const monthlyDays = getDaysByFrequency(1)
console.log(monthlyDays) // 30
const biWeekly = getDaysByFrequency(14)
console.log(biWeekly) // 14
```

## Last date of month

Get last date of month.

```ts
getLastDateOfMonth(month, year)
```

**Example**

```ts
/**
 * JS Months from 0 to 11
 */
const lastDate1 = getLastDateOfMonth(1, 2022)
console.log(lastDate) // 28
const lastDate2 = getLastDateOfMonth(1, 2024)
console.log(lastDate) // 29
```

## Round

Round a number to a specified number of decimal places.

```ts
round(num, places)
```

**Example**

```ts
const result = round(135.15000004)
console.log(result) // 135.15
const result2 = round(135.15366007, 4)
console.log(result2) // 135.1537
```

## ROADMAP

The next loan and credit capabilities are planned as backward-compatible,
standards-based primitives. Each function will require its financial
conventions to be explicit rather than silently inferred.

- [ ] Nominal/effective and periodic rate conversions
- [ ] Interest accrued by period or day
- [ ] French amortization and EMI-level payments
- [ ] German amortization and fixed-principal schedules
- [ ] Bullet and interest-only payment schedules
- [ ] Payment calendars, irregular periods and business-day adjustments
- [ ] Principal/interest allocation and loan balances
- [ ] Prepayments and schedule recalculation policies
- [ ] Grace periods and delinquency calculations
- [ ] Revolving credit, card statements and minimum payments
- [ ] Leasing with residual value
- [ ] Variable-rate loans with indices, floors and caps
- [ ] Financed fees, insurance and other associated costs
- [ ] Jurisdiction-specific TCEA/TAE/APR profiles

Dates, currencies, rounding, payment timing, day-count bases, holiday calendars
and payment-application order will be documented and configurable. Regulatory
profiles will remain separate from generic financial calculations.

## Migration to 1.0

Version 1.0.0 is the API compatibility baseline. Existing flat imports from
`financial-fns` remain supported.

- Public return values remain `number` in the legacy API. Invalid legacy inputs
  return `NaN` instead of throwing.
- IRR, XIRR and RATE provide strict variants (`irrStrict`, `xirrStrict`,
  `rateStrict`) that return structured `SolverResult` values.
- `FinancialError` is exported for strict-domain errors.
- `dueDateType` is `0` for end-of-period payments and `1` for beginning-of-period
  payments.
- Cash flows and dates are not mutated by the library.
- Supported runtimes are Node.js 20 or newer.
- ESM imports and CommonJS `require` are both published. Use package
  subpaths only after they are explicitly documented; the root export is the
  frozen compatibility surface.

## API contract matrix

| API family                     | Invalid or non-finite input                    | No converged root             | `NaN`                              | Public result  |
| ------------------------------ | ---------------------------------------------- | ----------------------------- | ---------------------------------- | -------------- |
| Legacy numeric APIs            | Returns `NaN` intentionally                    | Returns `NaN` when applicable | Preserved for compatibility        | `number`       |
| Strict IRR, XIRR and RATE APIs | Throws `FinancialError`                        | Returns `SolverResult.status` | Not used                           | `SolverResult` |
| Shared validation helpers      | Throws `FinancialError`                        | Not applicable                | Not used                           | `void`         |
| Solver core                    | Returns an invalid-domain or no-bracket result | Returns `SolverResult.status` | No public throw for solver domains | `SolverResult` |

The compatibility policy is intentionally separate from strict validation:
legacy APIs preserve `NaN` behavior, strict APIs expose `FinancialError.code`
and `details`, and solver APIs expose convergence through
`SolverResult.status`. Public array inputs are readonly and the library does
not mutate caller-owned arrays or `Date` instances. Callers may pass mutable
arrays and `Date` instances normally; the readonly declarations are type-level
compatibility guarantees, and date helpers copy dates before normalization.

Solver-core stress contracts preserve the 1.x fixed scan domain
`[-0.999999, 10]` with 32 scan intervals. The default per-bracket limit is 50
iterations. Absolute tolerance is a residual magnitude and relative tolerance
is multiplied by bracket scale; both default to `1e-10`. Non-positive or unsafe
`maxIterations` values preserve the existing 50-iteration compatibility
fallback. These values are tuning and error budgets, not guarantees that every
discontinuous or repeated-root function has a sign-changing solution.

### Legacy and strict contracts

| Situation                         | Legacy API behavior                    | Strict IRR/XIRR/RATE behavior                                          |
| --------------------------------- | -------------------------------------- | ---------------------------------------------------------------------- |
| Empty cash flow                   | Return `NaN`                           | Throw `FinancialError(code: "EMPTY_CASH_FLOW")`                        |
| Non-finite number                 | Return `NaN`                           | Throw `FinancialError(code: "INVALID_NUMBER")`                         |
| Invalid or below-minus-one rate   | Return `NaN`                           | Throw `FinancialError(code: "INVALID_RATE")`                           |
| Invalid period or mismatch        | Return `NaN`                           | Throw `FinancialError(code: "INVALID_PERIOD" or "MISMATCHED_LENGTHS")` |
| Invalid/duplicate/descending date | Return `NaN`                           | Throw `FinancialError(code: "INVALID_DATE" or "DATES_NOT_ASCENDING")`  |
| Missing sign or required root     | Return `NaN`                           | Throw `FinancialError(code: "NO_ROOT")`                                |
| Valid bracket with no convergence | Return `NaN`                           | Return `SolverResult(status: "no-bracket" or "max-iterations")`        |
| Multiple roots found              | Return one compatibility root or `NaN` | Return `SolverResult(status: "multiple-roots")`                        |

Legacy adapters intentionally catch their strict/domain failures and preserve
`NaN` where 1.x compatibility requires it. This is a compatibility policy, not
silent success: each legacy return should be interpreted as an invalid or
non-converged domain. The strict variants do not return `NaN`; they throw
`FinancialError` for invalid domains and expose convergence through
`SolverResult.status`.

#### Solver API policy

- **1.x preferred for backward compatibility:** `irr`, `xirr` and `rate`
  remain the legacy `number`/`NaN` adapters.
- **1.x additive strict APIs:** `irrStrict`, `xirrStrict` and `rateStrict`
  remain separate `SolverResult` APIs. They do not replace legacy exports.
- **Future 2.0 migration:** strict APIs may become preferred only through a
  separately approved migration that documents deprecation, export and formula
  boundaries.
- No 2.0 replacement, legacy export removal or deprecation is implemented in
  the 1.x branch.

### NPV and XNPV cash-flow conventions

The 1.x compatibility APIs preserve existing behavior:

- `npv(cashFlow, rate)` defaults to `period-zero`: the first flow is not
  discounted and later flows use their period index.
- `xnpv(cashFlow, dates, rate)` keeps the first dated flow at period zero and
  uses actual elapsed days divided by 365 for later flows.

An explicit period-one alternative is additive for NPV:

```ts
npv([-100, 110], 0.1, { convention: 'period-zero' })
npv([-100, 110], 0.1, { convention: 'period-one' })
```

`period-one` discounts every flow by its period one-based index. It does not
replace or reinterpret the default `period-zero` behavior.

`npvStrict` and `xnpvStrict` provide the strict-domain variants. They throw
`FinancialError` for empty or mismatched cash flows, invalid rates, invalid
dates, unsupported conventions or non-finite results.

### Day-count conventions

The 1.x compatibility APIs preserve `actual/365-fixed`:

- `dayCountFraction(from, to)` defaults to `actual/365-fixed`.
- `xnpv(cashFlow, dates, rate)` preserves the actual/365 compatibility basis.

Established conventions are available explicitly:

```ts
dayCountFraction(from, to, { convention: 'actual/360' })
dayCountFraction(from, to, { convention: 'actual/actual-isda' })
dayCountFraction(from, to, { convention: '30/360-us' })
dayCountFraction(from, to, { convention: '30/360-eu' })
dayCountFraction(from, to, { convention: '30e/360' })

xnpv(cashFlow, dates, rate, { convention: 'actual/360' })
```

Rules:

- `30/360-us` follows US/NASD end-of-month and February adjustments.
- `30/360-eu` adjusts both day values to 30.
- `30e/360` adjusts both day values to 30 (Eurobond basis).
- `actual/actual-isda` splits elapsed time across calendar years and uses
  365 or 366 days according to whether each year is a leap year.
- Invalid dates, descending date ranges and unsupported convention names return
  `NaN` in legacy adapters and raise `FinancialError` in strict variants.

## Exact decimal API

The 1.x public API keeps JavaScript `number` as the compatibility return type.
The additive `Decimal` export provides exact decimal parsing and deterministic
arithmetic backed by integers:

```ts
import { Decimal } from 'financial-fns'

const exact = new Decimal('0.1').add('0.2')
console.log(exact.toString()) // '0.3'
console.log(exact.toNumber()) // 0.3
```

Contract rules:

- `DecimalLike` accepts string, number, bigint or another `Decimal`.
- `toString()` is the canonical exact representation.
- `toNumber()` is an explicit compatibility conversion and may lose precision
  or overflow to Infinity.
- `toDecimalPlaces()` uses deterministic half-up rounding for non-negative
  decimal places. Negative places and invalid values produce `NaN`.
- Division uses an internal 40-decimal working precision and rounds the
  quotient to that scale. Logarithms and exponentials use series loops limited
  to 200 terms and stop when the absolute increment is below `1e-38`, so these
  results are tolerance-based rather than unlimited exact guarantees.
- Public scale and exponent limits are not currently guaranteed. Very large or
  very small inputs may exceed practical BigInt scale or conversion limits even
  though no fixed public limit is exported.
- `NaN`, positive Infinity and negative Infinity remain explicit states.
- Invalid decimal text produces a `Decimal` with `isNaN() === true`.
- Existing financial functions continue to accept legacy inputs and return
  `number` or `NaN`; they are not silently redefined by `Decimal`.
- The exact API is additive and does not change existing 1.x declarations.

## Numerical benchmarks

Run `npm run benchmark` after building the package. The script reports Node.js,
platform and architecture metadata, existing financial operation timings, and
focused `Decimal` cases for small values, large coefficients, very small
values, repeated scale growth and transcendental operations.

## Mutation testing

Run `npm run test:mutation` to mutate the decimal core and root solver
implementation. The gate targets the existing Vitest public and core contracts,
requires an 80% mutation score, and writes a JSON report under
`reports/mutation/mutation.json`. Mutation testing is scheduled monthly and does
not change runtime dependencies or public financial behavior.

## Property testing

Run `npm run test:property` to execute the deterministic property suites for
cash flows, UTC calendar arithmetic, zero-rate annuities and depreciation.
The suites use fixed seeds and 200 runs per property. They test public
behavior and mathematical invariants while preserving the public export
surface and documented financial sign conventions.

## Coverage quality

Run `npm run coverage:check` to execute coverage and verify that statements,
branches, functions and lines remain at 100%. The policy check rejects coverage
ignore directives and prevents the threshold configuration from silently being
reduced. Tests must describe public behavior or financial contract boundaries,
not merely implementation branch access.

## Public API snapshot

Run `npm run api:update` after an intentionally reviewed public export or
declaration change. The command rebuilds declarations and updates the canonical
API report under `etc/`. Run `npm run api:check` in CI or locally to detect
unapproved removals, additions or signature changes. API snapshot updates
require an explicit review and must not be used to hide accidental package
changes.

## Packed package smoke test

Run `npm run package:smoke` to build the package, create an npm tarball and
install it in an isolated temporary consumer. The command verifies the package
name, tarball file list and representative ESM/CJS exports without importing
`src/` or local `dist/` as a fallback. CI runs the smoke on Linux, macOS and
Windows with Node.js 24 and pins UTC locale/environment metadata.

## Node.js support policy

The maintained compatibility matrix is fixed in
`config/node-lts-policy.json`. The package currently supports Node.js 20 or
newer, tests Node.js 20, 22 and 24, and publishes with Node.js 24.

Run `npm run lts:check` to verify that `package.json`, CI setup and publish setup
agree with that policy. Add a maintained LTS line to the matrix only in an
approved policy update. Removing the Node.js 20 support floor or changing
package `engines.node` is a separate public-runtime decision and requires
explicit roadmap approval.

The maintenance and removal notice are documented in
[Node.js support and maintenance](./docs/node-support.md).

## Bundle budgets

The global ESM/CJS bundle budget is fixed at 55 KiB per bundle in
`config/bundle-budget.json`. Run `npm run bundle:check` after `npm run build`
to verify exact bytes and write the machine-readable
`reports/bundle-size.json` measurement.

The package has one public entry point, so export-level budgets are reported
through bundle analysis rather than separate entry definitions. Increasing a
limit or accepting a growth baseline requires an explicit review and an
updated baseline commit.

## Performance benchmarks

Run `npm run benchmark` to build and measure representative financial and
decimal operations. The script warms up once, repeats five times and reports
median and individual samples with Node.js, platform and architecture metadata.
It writes `reports/benchmark.json` with the raw samples and
`reports/benchmark-comparison.json` with a stable schema and pass/fail status
for each benchmark. Both reports include schema and environment metadata.
Raw measurements remain observational unless an explicit baseline is approved
for the matching Node.js/platform/architecture key.

Baselines live in `config/benchmark-policy.json`. A baseline update requires
repeated representative measurements and explicit review. The default relative
tolerance is 35%, preventing a single wall-clock result or heterogeneous
runner hardware from becoming an accidental pass/fail rule.

Benchmark results are observations for the reported environment. They are not
performance guarantees or thresholds. Compare repeated runs on the same Node.js
version and architecture before attributing a change to implementation work.

## Release verification

Run `npm run release:check` to verify that the package version is valid,
the root package export is present and `CHANGELOG.md` contains a matching
release section. Run `npm run release:notes` to print only that changelog
section for GitHub release notes.

The publish workflow uses the changelog notes and npm provenance. A manual
`Release dry run` workflow validates package metadata, the changelog, the LTS
matrix, security, API, bundle and package smoke checks without publishing.

`npm run release:check` prints machine-readable package identity, root export,
changelog and provenance configuration evidence. After a package version is
publicly available, `npm run release:verify -- --published` reads npm registry
metadata and verifies the package name, version, tarball integrity and npm
provenance attestations.

## Security and dependency review

Run `npm run security:check` to audit production dependencies and block
high/critical findings. Run `npm run security:review` for the complete
development-dependency report. The monthly workflow
`.github/workflows/security.yml` runs both reviews on the locked dependency
tree; the publish job independently runs the production release gate.

Moderate development findings do not block production release by policy.
Publishing blocks on high or critical production findings. Exceptions require
an explicit roadmap decision, named owner, expiry date and lockfile review.
Lockfile changes also require a manual license review for new or changed direct
dependencies before release.
Audit reports are written to `reports/security-audit.json` for reproducible
review and are not committed generated artifacts.

## Stability and semver

The root export is the public API for 1.0.0. The complete compatibility matrix
is maintained in [API stability](./docs/api-stability.md). Patch releases fix bugs
and documentation without breaking signatures or return types. Minor releases
may add exports or additive options. Breaking changes and removals require a
major release and the [Deprecation policy](./docs/deprecation-policy.md).

The package is maintained with zero runtime dependencies. No public export or
signature is currently deprecated.
