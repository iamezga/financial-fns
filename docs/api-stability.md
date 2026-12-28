# API stability

The `financial-fns` 1.x public contract is the package root export:
`financial-fns`. Subpath exports are not currently public.

| Surface                                   | Stability                    | SemVer treatment                                                                                                                   |
| ----------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Root export names and existing signatures | Stable in 1.x                | Patch for bug fixes; breaking signature or return-type changes require a major release                                             |
| Existing legacy `number`/`NaN` APIs       | Compatibility stable         | Preserve for 1.x; removal or replacement requires a major decision                                                                 |
| Strict APIs                               | Stable additive APIs         | Existing signatures remain compatible; additive options and fields may be added in minor releases                                  |
| `SolverResult` statuses and fields        | Stable public result shape   | Adding statuses or fields requires documentation and a minor or major review; removing or changing fields requires a major release |
| `FinancialError.code` and `details`       | Stable public error contract | Adding codes may be minor; changing or removing codes requires a major release                                                     |
| Exact `Decimal` and `DecimalLike`         | Stable additive API          | Signature and conversion changes require a major review                                                                            |
| Public options and convention unions      | Compatibility stable         | Adding conventions may be minor; removing or changing defaults requires a major release                                            |
| Package metadata                          | Informational and changeable | Do not imply public API identity, exports or runtime support changes                                                               |
| Node.js `engines.node`                    | Public runtime contract      | Raising or removing support floors requires explicit roadmap approval                                                              |
| Package exports                           | Compatibility stable         | Adding exports may be minor; changing or removing the root or existing conditions requires a major release                         |
| JSDoc and documentation                   | Current public guidance      | Corrections and clarifications may ship in patch releases                                                                          |

The complete public code and detail conventions are documented in
[Strict error handling](./error-handling.md).

## SemVer expectations

- **Patch:** bug fixes, documentation corrections, test additions and no
  signature or compatibility behavior changes.
- **Minor:** backward-compatible exports, named options or documented additive
  behavior that preserves existing defaults.
- **Major:** removal of exports or existing behavior, signature changes,
  return-type changes, runtime support removal or compatibility behavior changes.

## Compatibility baseline

Version 1.0.0 is the compatibility baseline. Existing 1.x calls continue to
preserve their legacy return types unless a separately approved migration
defines a new contract.

Strict APIs and explicit convention options are additive. They must not silently
replace legacy behavior or reinterpret existing defaults.
