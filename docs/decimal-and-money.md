# Decimal and money

The decimal implementation is maintained inside `financial-fns`. The package
has no runtime dependency on Decimal.js or another third-party decimal library.
This avoids dependency resolution, extra npm packages and upstream behavior
changes in the decimal core.

The 1.x public API keeps JavaScript `number` as the compatibility return type.
The additive `Decimal` export provides exact decimal parsing and deterministic
arithmetic backed by integers.

```ts
import { Decimal } from 'financial-fns'

const exact = new Decimal('0.1').add('0.2')
console.log(exact.toString()) // '0.3'
console.log(exact.toNumber()) // 0.3
```

## Contract

- `DecimalLike` accepts string, number, bigint or another `Decimal`.
- `toString()` is the canonical exact representation.
- `toNumber()` is an explicit compatibility conversion and may lose precision
  or overflow to Infinity.
- `toDecimalPlaces()` uses deterministic half-up rounding for non-negative
  decimal places.
- Negative places and invalid values produce `NaN`.
- Division uses an internal 40-decimal working precision.
- Logarithms and exponentials use at most 200 terms and stop at an absolute
  increment below `1e-38`.
- Public scale and exponent limits are not guaranteed to be unlimited.
- Invalid decimal text produces a `Decimal` with `isNaN() === true`.

## Rounding and formatting

Strict APIs expose named rounding modes:

- `ceil`
- `floor`
- `expand`
- `trunc`
- `halfCeil`
- `halfFloor`
- `halfExpand`
- `halfEven`

The scale is an integer from 0 through 20 decimal places. `preserve` retains
the input scale and `currency` resolves minor units through `Intl`.

Exact rounding happens before locale formatting. `Intl` controls presentation
only; it does not change decimal arithmetic.
