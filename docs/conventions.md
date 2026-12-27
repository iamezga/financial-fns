# Financial conventions

This page describes public compatibility defaults and explicitly supported
alternatives. These conventions do not assert a private accounting policy.
Choose the convention required by the spreadsheet, institution or application
being modeled.

## Payment timing

Annuity, loan and amortization APIs accept `dueDateType`:

| Value | Convention          | Meaning                                                           |
| ----- | ------------------- | ----------------------------------------------------------------- |
| `0`   | End of period       | The payment occurs at the end of the period. This is the default. |
| `1`   | Beginning of period | The payment occurs at the beginning of the period.                |

The option is available on PV, PMT, IPMT, PPMT, FV, amortization schedule and
loan helpers. Invalid values return `NaN` in legacy APIs and are rejected in
strict validation.

## Cash-flow timing

NPV supports explicit cash-flow timing:

| Convention    | Public behavior                                                              |
| ------------- | ---------------------------------------------------------------------------- |
| `period-zero` | The first flow is not discounted; later flows use period index `1`, `2`, ... |
| `period-one`  | Every flow is discounted with a one-based period index                       |

`period-zero` is the 1.x compatibility default for `npv` and `npvStrict`.
`period-one` is additive and does not replace the default.

XNPV and dated discounted summaries treat the first dated flow at period zero.
Later flows are discounted using elapsed time and the selected day-count
convention.

## Day-count conventions

`dayCountFraction` and `dayCountFractionStrict` default to
`actual/365-fixed`. XNPV retains actual/365 as its 1.x compatibility default
unless an explicit option is supplied.

| Convention           | Basis                                           |
| -------------------- | ----------------------------------------------- |
| `actual/365-fixed`   | Actual elapsed days divided by 365              |
| `actual/360`         | Actual elapsed days divided by 360              |
| `actual/actual-isda` | ISDA year fractions split across calendar years |
| `30/360-us`          | US/NASD day adjustment with end-of-month rules  |
| `30/360-eu`          | European 30/360 adjustment for both dates       |
| `30e/360`            | Eurobond-style 30/360 adjustment for both dates |

Choose the convention required by the contract or market. Descending date
ranges and unsupported conventions are invalid.

## Signs

Use negative values for cash paid out and positive values for cash received.
Examples should keep the sign convention consistent across the whole schedule:

```ts
const loanCashFlows = [-1000, 100, 100, 100]
```

IRR, XIRR and MIRR require sign changes in their normal domains. XIRR also
requires ascending dates and no mutation of caller-owned dates or arrays.

## Rounding and precision

Strict decimal operations expose named rounding modes:

- `ceil`, `floor`, `expand`, `trunc`
- `halfCeil`, `halfFloor`, `halfExpand`, `halfEven`

`halfExpand` is the strict default for quantization. The compatibility
`round()` API remains half-up. A scale is an integer from 0 through 20 decimal
places. Rounding is decimal and deterministic before locale formatting.

Use `Intl` only for locale presentation; it does not change exact decimal
rounding. Keep a separate currency or minor-unit scale when formatting money.

## Multiple roots

IRR, XIRR and RATE are solver APIs. The strict variants return `SolverResult`
for convergence, missing brackets and invalid domains:

| Status           | Meaning                                            |
| ---------------- | -------------------------------------------------- |
| `converged`      | One selected root converged                        |
| `no-bracket`     | No sign-changing bracket was found                 |
| `max-iterations` | The iteration limit was reached                    |
| `invalid-domain` | Input or equation was outside the supported domain |
| `multiple-roots` | More than one sign-changing root was found         |

`RootSelection` controls selection:

- `first` selects the root closest to the initial guess.
- `lowest` selects the lowest sorted root.
- `highest` selects the highest sorted root.
- `all` currently returns the lowest as `root` and exposes every root in `roots`.

Legacy `irr`, `xirr` and `rate` retain `number`/`NaN` behavior and do not expose
`SolverResult.status`. Strict solver APIs expose the result without replacing
the 1.x compatibility exports.

The solver scans a 1.x compatibility domain from `-0.999999` to `10` in 32
intervals. The default absolute and relative tolerance is `1e-10`, and the
default per-bracket iteration limit is 50. These are implementation budgets,
not guarantees that every discontinuous or repeated-root equation is covered.
