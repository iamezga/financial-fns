# API contracts

The 1.x package has two public compatibility families:

- Legacy APIs preserve `number`/`NaN` behavior.
- Strict APIs expose `FinancialError` and structured `SolverResult` values.

They are additive: strict APIs do not replace legacy exports.

## Contract matrix

| API family                | Invalid or non-finite input                   | No converged root            | Public result  |
| ------------------------- | --------------------------------------------- | ---------------------------- | -------------- |
| Legacy numeric APIs       | Return `NaN` intentionally                    | Return `NaN` when applicable | `number`       |
| Strict IRR, XIRR and RATE | Throw `FinancialError`                        | Return `SolverResult.status` | `SolverResult` |
| Strict domain APIs        | Throw `FinancialError`                        | Not applicable               | Strict result  |
| Shared validation helpers | Throw `FinancialError`                        | Not applicable               | `void`         |
| Solver core               | Return an invalid-domain or no-bracket result | Return `SolverResult.status` | `SolverResult` |

## Legacy and strict behavior

| Situation                             | Legacy API behavior                    | Strict IRR/XIRR/RATE behavior                                          |
| ------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------- |
| Empty cash flow                       | Return `NaN`                           | Throw `FinancialError(code: "EMPTY_CASH_FLOW")`                        |
| Non-finite number                     | Return `NaN`                           | Throw `FinancialError(code: "INVALID_NUMBER")`                         |
| Invalid or below-minus-one rate       | Return `NaN`                           | Throw `FinancialError(code: "INVALID_RATE")`                           |
| Invalid period or mismatch            | Return `NaN`                           | Throw `FinancialError(code: "INVALID_PERIOD" or "MISMATCHED_LENGTHS")` |
| Invalid, duplicate or descending date | Return `NaN`                           | Throw `FinancialError(code: "INVALID_DATE" or "DATES_NOT_ASCENDING")`  |
| Missing sign or required root         | Return `NaN`                           | Throw `FinancialError(code: "NO_ROOT")`                                |
| Valid bracket with no convergence     | Return `NaN`                           | Return `SolverResult(status: "no-bracket" or "max-iterations")`        |
| Multiple roots found                  | Return one compatibility root or `NaN` | Return `SolverResult(status: "multiple-roots")`                        |

Legacy adapters catch strict-domain failures and preserve `NaN` where 1.x
compatibility requires it. This is a compatibility policy, not silent success.

## Solver policy

The solver core preserves the 1.x fixed scan domain `[-0.999999, 10]` with 32
scan intervals.

- Default per-bracket iteration limit: 50.
- Default absolute tolerance: `1e-10`.
- Default relative tolerance: `1e-10`.
- Absolute tolerance is a residual magnitude.
- Relative tolerance is multiplied by bracket scale.
- Non-positive or unsafe iteration limits preserve the compatibility fallback.

These are numerical budgets, not guarantees that every discontinuous or
repeated-root function has a sign-changing solution.

## IRR, XIRR and RATE

```ts
irr(cashFlows, guess?) // number | NaN
irrStrict(cashFlows, guess?, options?) // SolverResult

xirr(cashFlows, dates, guess?) // number | NaN
xirrStrict(cashFlows, dates, guess?, options?) // SolverResult

rate(nPeriods, payment, presentValue, futureValue?, dueDateType?, guess?) // number | NaN
rateStrict(nPeriods, payment, presentValue, futureValue?, dueDateType?, guess?, options?) // SolverResult
```

Legacy solver APIs remain 1.x compatibility exports. Strict APIs may become
preferred only through a separately approved migration that documents
deprecation, formula boundaries and replacement behavior.

## NPV conventions

The compatibility APIs preserve existing behavior:

- `npv(cashFlows, rate)` defaults to `period-zero`.
- The first flow is not discounted.
- Later flows use their period index.
- `xnpv(cashFlows, dates, rate)` keeps the first dated flow at period zero.
- XNPV uses actual elapsed days divided by 365 by default.

The period-one alternative is additive:

```ts
npv([-100, 110], 0.1, { convention: 'period-zero' })
npv([-100, 110], 0.1, { convention: 'period-one' })
```

## Day-count conventions

```ts
dayCountFraction(from, to, { convention: 'actual/365-fixed' })
dayCountFraction(from, to, { convention: 'actual/360' })
dayCountFraction(from, to, { convention: 'actual/actual-isda' })
dayCountFraction(from, to, { convention: '30/360-us' })
dayCountFraction(from, to, { convention: '30/360-eu' })
dayCountFraction(from, to, { convention: '30e/360' })

xnpv(cashFlows, dates, rate, { convention: 'actual/360' })
```

Rules for named conventions are documented in
[Financial conventions](./conventions.md).
