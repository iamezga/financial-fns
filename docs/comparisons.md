# Comparison scope and alternatives

This page describes common alternatives and the scope in which
`financial-fns` can be compared with them. It does not claim full correctness,
feature parity, spreadsheet parity or benchmark superiority.

The repository's own support statements are based on the exported API,
documented conventions and the tested conformance vectors. Third-party behavior
can differ by product version, locale, file format, decimal model, date basis
or selected payment convention.

## Summary

| Option                                             | Primary use                                                   | Comparison scope                                                                                     | Main limitations                                                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `financial-fns`                                    | TypeScript financial calculations with legacy and strict APIs | Exported functions, public conventions, conformance vectors, package smoke tests and Node.js support | Compatibility behavior and exact coverage depend on the documented 1.x contract; some edge domains are intentionally limited |
| Spreadsheet applications                           | Interactive formulas and financial modeling                   | Individual public formulas, worked examples and documented spreadsheet behavior                      | Results depend on product/version, locale, precision, day-count choice and workbook settings                                 |
| Financial libraries in other languages or runtimes | Embedding calculations outside JavaScript                     | One formula, convention and input domain at a time                                                   | API names, rounding, dates, sign conventions and error behavior are not automatically compatible                             |
| Hand calculation or standards                      | Independent definition and publication of a formula           | Normative text, worked examples and independently derived expected values                            | Standards and textbooks do not necessarily define every spreadsheet implementation edge                                      |

No row establishes that one option is universally more accurate or complete.
Assess each function, convention and domain separately.

## Spreadsheet alternatives

### Microsoft Excel

Excel is a documented spreadsheet alternative for formulas such as NPV, IRR,
XIRR, PMT, FV, depreciation and fixed-income calculations. Use
[Microsoft Learn Excel functions](https://support.microsoft.com/en-us/office/excel-functions-alphabetical-b3944572-255d-4efb-bb96-c6d90033e188)
for stable function discovery.

Comparison boundaries:

- Record the Excel function, version, locale and formula text.
- Record whether the expected value uses end or beginning period timing.
- Record day-count, sign, rounding and date conventions.
- Test a public golden vector rather than copying a private workbook.
- Do not infer complete function parity from one matching example.

Excel is useful as a reference for established spreadsheet behavior, but its
product behavior is not a substitute for a normative standard or an independent
proof of numerical correctness.

### LibreOffice Calc

LibreOffice Calc is a public spreadsheet alternative for reproducible formulas
and offline conformance work. Use the
[LibreOffice documentation](https://documentation.libreoffice.org/) as the
versioned source for the function and file format under test.

Comparison boundaries:

- Record the LibreOffice release and imported/exported file format.
- Record locale and spreadsheet calculation settings.
- Verify which compatibility mode is in use for legacy spreadsheet names.
- Keep separately named alternatives when behavior differs from Microsoft Excel.

Calc can provide independent observations, but no LibreOffice result should be
presented as a universal market or standards result without further evidence.

### Google Sheets

Google Sheets is a browser spreadsheet alternative whose public behavior should
be checked through its
[Sheets documentation](https://support.google.com/docs/topic/9054603).

Comparison boundaries:

- Record the function name, locale and calculation context.
- Separate browser behavior from a formula documented for another product.
- Preserve signed inputs and exact date formatting in the fixture.
- Verify whether the implementation uses 1900/1904 or another workbook date
  convention only when the fixture is date-sensitive.

Google Sheets is useful for public worked examples, but it is not an automatic
proof of conformance with Excel or a published financial standard.

## Standards and reference implementations

Standards and independent implementations can serve different purposes:

- Standards define normative concepts or formats.
- Vendor documentation defines product behavior.
- Public reference implementations can generate independent observations.
- Published worked examples provide small, reviewable expected values.

ISO 8601, RFC 3339 and CLDR are relevant to dates and presentation but do not
define every financial formula or rounding policy. See the
[supported conformance reference register](conformance-references.md) for the
expected source classes and fixture policy.

A standards or reference implementation link does not make a formula supported
by `financial-fns`. Support requires a public export, documented convention,
fixture and test mapping.

## Capability comparison

The repository currently provides broad coverage across annuity and time-value
functions, internal return rates, depreciation, day counts, cash flows,
fixed-income calculations and decimal/money helpers. The README API index and
conformance vectors are the authoritative local evidence for that coverage.

Do not compare feature lists by name alone. A shared function name can differ
in:

- Initial or terminal cash-flow inclusion.
- Payment timing.
- Day-count basis.
- Sign convention.
- Rounding and precision.
- Number of roots or root-selection behavior.
- Legacy `NaN` and strict `FinancialError` behavior.
- Date parsing, timezone and locale.

Use the following as the minimal comparison matrix:

| Area                     | Evidence required                                                 |
| ------------------------ | ----------------------------------------------------------------- |
| Formula coverage         | Public API names and implementation semantics                     |
| Convention support       | Named option or documented compatibility default                  |
| Numerical precision      | Reproducible values, tolerance and decimal behavior               |
| Date behavior            | UTC or timezone context, calendar and day-count basis             |
| Error behavior           | Legacy, strict and solver result contracts                        |
| Package compatibility    | Node.js, ESM/CJS, TypeScript declarations and package smoke tests |
| Independent verification | Public source, fixture, result and review date                    |

## Performance and accuracy

Benchmark reports are environment observations. They include Node.js, platform
and architecture metadata and do not establish a universal performance
guarantee. The repository's benchmark policy is not a cross-package benchmark.

Accuracy comparisons must include:

- Identical inputs and units.
- Identical signs and payment timing.
- Identical rounding and precision.
- Identical date bases.
- The expected value and tolerance.
- The product or implementation version.
- Repeated measurements for performance claims.

No comparison in this document replaces independent conformance tests or the
repository's 100% coverage policy.

## Adding a comparison

A new comparison must include:

1. A public source or reproducible setup.
2. The exact product or implementation version.
3. The review date.
4. The formula, convention and input domain.
5. The expected value or observable behavior.
6. Explicit unsupported cases and limitations.
7. A link to a fixture or documented result.

Do not add language such as "more accurate", "faster", "complete" or "fully
compatible" without repeated reproducible evidence and an explicit scope.
