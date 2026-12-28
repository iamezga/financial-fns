# Financial semantics

Financial calculations should preserve units and intent. JavaScript `number`
values are the compatibility input and return type of the existing 1.x API,
but they are not sufficient by themselves to describe monetary scale, rate
units, dates or cash-flow timing.

## Public examples

Examples in this documentation describe a financial use case before showing
compatibility with another system. A valid example identifies the amount unit,
cash-flow signs, period or date basis, day-count convention, rounding behavior
and expected edge domains.

Spreadsheet functions are useful for migration and independent conformance
checks, but they are compatibility references rather than the financial
definition of the library API. Product-specific formula names, locale settings,
date systems or implicit conventions must not be presented as universal
financial semantics.

## Money

Money should carry a currency, decimal scale or unit decision outside the
uncontrolled binary floating-point display of a value. Use `DecimalLike` and
`Decimal` for exact decimal parsing and arithmetic:

```ts
import { Decimal } from 'financial-fns'

const total = new Decimal('0.1').add('0.2')
console.log(total.toString()) // '0.3'
```

`DecimalLike` accepts a string, number, bigint or `Decimal`. Prefer strings for
values that have a public decimal representation. `toNumber()` is an explicit
compatibility conversion and may lose precision or become Infinity.

`quantizeStrict` and `roundStrict` use named rounding modes. The scale is limited
to 0 through 20 decimal places. Legacy `round()` remains the compatibility API
and uses half-up behavior.

## Rates

A rate is a decimal fraction for a named period. For example, `0.05` means 5%.
The library does not infer whether a rate is annual, monthly or periodic.
Callers must divide or compound it according to the function contract.

- IRR and periodic NPV rates use periods supplied by the cash-flow position.
- Annual annuity and loan examples require a periodic rate, such as a monthly
  rate divided into monthly periods.
- XNPV uses an annual discount rate with elapsed-day fractions.
- Bond rates are annual decimal coupon rates unless a periodic convention is
  selected explicitly.

Rates in annuity, NPV and solver APIs must be finite and greater than -1 unless
a function documents a narrower domain.

## Dates

Calendar helpers copy `Date` values and normalize to UTC where documented.
Caller-owned `Date` instances are not mutated. Dated cash-flow arrays must be
ascending and correspond one-to-one with cash-flow arrays.

The library does not infer a time zone for payment semantics. A timezone-
dependent calendar calculation must convert its inputs to an explicit UTC or
documented UTC calendar basis before calling the API.

## Cash flows

Cash-flow signs are caller-defined and must be consistent:

- Negative values are payments or outflows.
- Positive values are receipts or inflows.
- IRR and MIRR require both negative and positive values for their normal
  domain.
- Zeros are ignored for sign-change counting.

The `readonly` cash-flow and date declarations are compatibility guarantees
against mutation, not a requirement to freeze caller-owned arrays at runtime.

## Precision and overflow

The exact `Decimal` implementation uses integer coefficients and a 40-decimal
working precision for division and transcendental operations. It is not an
unlimited-precision real-number system:

- Division is rounded to the internal working precision.
- Logarithms and exponentials stop after at most 200 terms or a convergence
  threshold.
- Public scale and exponent limits are not unlimited.
- `NaN` and positive or negative Infinity remain explicit states.

Callers requiring monetary presentation should quantize after calculations and
format only at the presentation boundary.
