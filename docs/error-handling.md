# Strict error handling

Strict financial APIs throw `FinancialError` for invalid domains. Legacy APIs
continue to return `NaN` for compatibility.

Use `error.code` for programmatic behavior. `error.message` is human-readable
guidance and is not a stable parsing interface. `error.details` is readonly
caller-facing metadata; it must contain field values or lengths relevant to the
failure, never private implementation objects or internal stack details.

## Public error codes

| Code                    | Meaning                                                         |
| ----------------------- | --------------------------------------------------------------- |
| `EMPTY_CASH_FLOW`       | A cash-flow array must contain at least one value.              |
| `MISMATCHED_LENGTHS`    | Array inputs that must correspond do not have matching lengths. |
| `INVALID_DATE`          | A date or date value is missing or invalid.                     |
| `DATES_NOT_ASCENDING`   | Dates are descending or duplicated.                             |
| `INVALID_RATE`          | A rate is non-finite or outside the supported domain.           |
| `INVALID_PERIOD`        | A period, frequency or integer count is invalid.                |
| `INVALID_NUMBER`        | A finite numeric or option value is invalid.                    |
| `NO_ROOT`               | A required root or sign pattern does not exist.                 |
| `MULTIPLE_ROOTS`        | Solver evidence found more than one distinct valid root.        |
| `MAX_ITERATIONS`        | A solver reached its iteration limit without convergence.       |
| `INVALID_LOCALE`        | A locale is missing or cannot be used for formatting.           |
| `INVALID_CURRENCY`      | A currency code or formatted currency option is invalid.        |
| `INVALID_SCALE`         | A scale or precision option is outside the supported domain.    |
| `INVALID_ROUNDING_MODE` | A rounding mode is unsupported.                                 |
| `INVALID_OPTION`        | A named option combination is invalid or incomplete.            |

## Detail conventions

Common detail keys use public input names, for example `rate`, `period`,
`cashFlowLength`, `datesLength`, `locale`, `currency`, `scale` or `index`.
Arrays and `Date` values should be interpreted according to the documented
public API. Details may be absent when no safe caller-facing value is available.

Adding a detail key is additive. Removing or changing the meaning of an existing
public key requires a major-release compatibility review.
