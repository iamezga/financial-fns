# API reference

The canonical declarations are generated in
[etc/financial-fns.api.md](https://github.com/iamezga/financial-fns/blob/main/etc/financial-fns.api.md).
API Extractor verifies the root export and public signatures; this page provides
a navigational summary.

## Annuities and time value

```ts
pv(rate, totalPeriods, payment, futureValue?, dueDateType?)
pmt(rate, totalPeriods, presentValue, futureValue?, dueDateType?)
ipmt(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
ppmt(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
amortizationSchedule(rate, totalPeriods, presentValue, futureValue?, dueDateType?)
```

Payment timing is explicit through `dueDateType`: `0` for end of period and
`1` for beginning of period.

## Future value and rates

```ts
fv(rate, totalPeriods, payment, presentValue?, dueDateType?)
fvSchedule(principal, schedule)
nper(rate, payment, presentValue, futureValue?, dueDateType?)
effect(nominalRate, periodsPerYear)
rate(nPeriods, payment, presentValue, futureValue?, dueDateType?, guess?)
rateStrict(nPeriods, payment, presentValue, futureValue?, dueDateType?, guess?, options?)
```

`rate` is legacy `number`/`NaN` behavior. `rateStrict` returns a
`SolverResult`.

## Internal return rates

```ts
irr(cashFlows, guess?)
irrStrict(cashFlows, guess?, options?)
mirr(cashFlows, financeRate, reinvestRate)
xirr(cashFlows, dates, guess?)
xirrStrict(cashFlows, dates, guess?, options?)
```

IRR uses regular periodic intervals. XIRR uses ascending dates and supports
irregular intervals. Cash flows must contain at least one negative and one
positive value for the normal solver domain.

## Present value

```ts
npv(cashFlows, rate?, options?)
npvStrict(cashFlows, rate?, options?)
xnpv(cashFlows, dates, rate?, dayCountOptions?)
xnpvStrict(cashFlows, dates, rate?, dayCountOptions?)
```

NPV defaults to period-zero for 1.x compatibility. XNPV uses the first dated
cash flow at period zero and actual/365 fixed by default.

## Depreciation

```ts
sln(cost, salvage, life)
syd(cost, salvage, life, period)
db(cost, salvage, life, period, month?)
ddb(cost, salvage, life, period, factor?)
vdb(cost, salvage, life, startPeriod, endPeriod, factor?, noSwitch?)
```

Period, life and range arguments are validated. Invalid legacy inputs return
`NaN`.

## Day counts and UTC calendars

```ts
dayCountByDate(from, to)
dayCountByDateTime(from, to)
dayCountFraction(from, to, options?)
dayCountFractionStrict(from, to, options?)
isCalendarBusinessDay(date, options?)
isCalendarBusinessDayStrict(date, options?)
addCalendarMonths(date, months, options?)
addCalendarMonthsStrict(date, months, options?)
addCalendarYears(date, years, options?)
addCalendarYearsStrict(date, years, options?)
addCalendarBusinessDays(date, businessDays, options?)
addCalendarBusinessDaysStrict(date, businessDays, options?)
```

Calendar dates are copied and normalized to UTC midnight. Explicit weekends
and holidays can be supplied; timezone support is limited to UTC.

## Decimal and money

```ts
new Decimal(value)
quantizeStrict(value, scale, options?)
round(value, places?)
roundStrict(value, places?, options?)
formatMoney(value, options?)
formatMoneyStrict(value, options?)
```

Legacy decimal and money APIs return compatibility sentinels or `NaN` where
documented. Strict APIs throw `FinancialError`.

## Fixed income

```ts
macaulayDuration(cashFlows, yieldRate, frequency?)
modifiedDuration(cashFlows, yieldRate, frequency?)
convexity(cashFlows, yieldRate, frequency?)

bondAccruedInterest(settlement, maturity, couponRate, couponFrequency, options?)
bondDirtyPrice(settlement, maturity, couponRate, couponFrequency, yieldRate, options?)
bondCleanPrice(settlement, maturity, couponRate, couponFrequency, yieldRate, options?)
bondYtm(settlement, maturity, couponRate, couponFrequency, price, options?)

bondAccruedInterestStrict(...)
bondDirtyPriceStrict(...)
bondCleanPriceStrict(...)
bondYtmStrict(...)
```

Annual coupon rates are decimal fractions. Coupon frequency must be 1, 2, 4 or 12. Bond conventions, redemption values and day counts are public options.

## Treasury bills

```ts
treasuryBillDiscountRate(settlement, maturity, price, options)
treasuryBillInvestmentYield(settlement, maturity, price, options)
treasuryBillMoneyMarketYield(settlement, maturity, price, options)

treasuryBillDiscountRateStrict(settlement, maturity, price, options)
treasuryBillInvestmentYieldStrict(settlement, maturity, price, options)
treasuryBillMoneyMarketYieldStrict(settlement, maturity, price, options)
```

These functions use actual elapsed UTC days. `yearBasis` must be 360 or 365
and is not silently inferred.

## Loans and cash-flow helpers

```ts
loanRemainingBalance(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
loanTotalInterest(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
loanTotalPayments(rate, period, totalPeriods, presentValue, futureValue?, dueDateType?)
loanBalloonPayment(rate, totalPeriods, presentValue, futureValue?, dueDateType?)

cashFlowsEqual(left, right, options?)
cashFlowsEqualStrict(left, right, options?)
cashFlowSignChanges(cashFlows)
cashFlowSignChangesStrict(cashFlows)
cumulativeCashFlows(cashFlows)
cumulativeCashFlowsStrict(cashFlows)
discountedCashFlowSummary(cashFlows, rate?, options?)
discountedCashFlowSummaryStrict(cashFlows, rate?, options?)
```

## Solver and validation types

Public exports include:

- `FinancialError`
- `FinancialErrorCode`
- `SolverResult`
- `FunctionOptions`
- `RootSelection`
- `DecimalLike`
- `RoundingMode`
- `DueDate`
- Public calendar, day-count, bond and treasury option types

Strict APIs should be used when invalid domains and solver status need explicit
handling.
