# Supported conformance references

This register identifies public sources that can support independent
conformance testing. It is a maintainer policy document, not a guarantee that
every formula or spreadsheet behavior is identical across products.

Contributions must map each golden vector to one or more sources with the
exact formula, convention, units, sign, date basis, rounding and edge scope
used to derive it. Never copy an implementation-only result and present it as
independent evidence.

## Reference classes

| Class                           | Meaning                                                              | Maintenance requirement                                              |
| ------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Normative standard              | A formal published specification or technical standard               | Record identifier and edition; state clauses or sections used        |
| Vendor documentation            | Product documentation for a defined product and version              | Record product, version, documentation URL and compatibility caveats |
| Public reference implementation | An independently maintained implementation with source and test data | Record commit or release, license and scope                          |
| Published example               | A public worked example or fixture                                   | Record the publication, edition and exercised assumptions            |

References can be combined when they clarify different parts of a result.
A vendor example is not normative merely because it is a spreadsheet result.

## Supported spreadsheet platforms

The following documentation sources are supported for independent fixture
discovery. Inclusion does not claim full equivalence or identical precision.

| Platform         | Stable source                                                                                                                                    | Conformance scope                                                    | Limitations                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Microsoft Excel  | [Microsoft Learn: Excel functions](https://support.microsoft.com/en-us/office/excel-functions-alphabetical-b3944572-255d-4efb-bb96-c6d90033e188) | Public function descriptions, function names and worked examples     | Behavior can vary by function, locale, file format and version; vendor examples require a documented convention and independent expected value |
| LibreOffice Calc | [LibreOffice: Documentation](https://documentation.libreoffice.org/)                                                                             | Public formula documentation and reproducible spreadsheet behavior   | Verify the exact release and imported/exported file format; not every Microsoft-compatible function is identical                               |
| Google Sheets    | [Google Docs Editors Help: Sheets](https://support.google.com/docs/topic/9054603)                                                                | Public function documentation and browser-based spreadsheet behavior | Record locale, spreadsheet calculation behavior and release context; do not infer Excel parity                                                 |

Spreadsheet vectors should include the platform version or product release,
the exact formula text, input cells, output value and tolerance.

## Standards and public specifications

| Standard or specification | Stable identifier                                  | Applicable scope                                            | Limitations                                                                                                |
| ------------------------- | -------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| ISO 8601                  | `ISO 8601` date and time representation standard   | Date text, calendar dates and unambiguous date/time parsing | Standards may have editions and profile differences; JavaScript `Date` behavior is not the standard itself |
| ISO 4217                  | `ISO 4217` currency codes                          | Currency-independent code naming and currency metadata      | It does not define rounding, minor-unit scale or accounting presentation                                   |
| IETF RFC 3339             | [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) | Internet date/time syntax and UTC offset notation           | It is narrower than general calendar date handling                                                         |
| Unicode Consortium        | [CLDR](https://cldr.unicode.org/)                  | Locale presentation, symbols and formatting data            | CLDR does not define exact decimal arithmetic or financial rounding                                        |

Standards links are references for public conventions only. They do not make
an implementation compliant unless the relevant part is tested and documented.

## Financial references

| Reference                                                | Identifier                                   | Applicable scope                                                        | Limitations                                                                                   |
| -------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Securities and Exchange Commission investor publications | Official public market and security guidance | Definitions and worked examples for fixed-income and cash-flow concepts | Educational material is not necessarily a calculation standard or software conformance oracle |
| International Monetary Fund publications                 | Official public statistics and documentation | Financial terminology, market data and methodological context           | Aggregated public data is not a deterministic function oracle                                 |
| Treasury and central-bank documentation                  | Official publication or instrument terms     | Date conventions, instrument formulas and market practices              | Jurisdiction and instrument terms are mandatory scope inputs                                  |
| Microsoft Excel and LibreOffice formula documentation    | Vendor function documentation                | Independent spreadsheet formulas and edge behavior                      | Product versions and implementation conventions must be recorded                              |

Before relying on a public reference, verify that it is official or
authoritative for the claimed jurisdiction and instrument. A textbook or article
can inform a fixture but should not be the sole source for a contested result.

## Existing conformance vectors

The repository maintains public golden vectors under
[`tests/conformance/v1/`](https://github.com/iamezga/financial-fns/tree/main/tests/conformance/v1).
The JSON files currently
provide internal, deterministic vectors and public compatibility vectors. A new
or revised fixture should add its independent source and edition metadata when
the existing schema can represent that information. Do not silently replace a
fixture without a source review and compatibility check.

Relevant conventions already established in the project include:

- [Financial conventions](conventions.md)
- [Migration and compatibility](migration.md)
- [API stability](api-stability.md)
- [Strict error handling](error-handling.md)
- [Financial semantics](financial-semantics.md)

## Fixture contribution policy

For each fixture, record:

1. Reference class and stable identifier or product version.
2. Formula or source section used.
3. Input units and sign convention.
4. Date basis or day-count convention.
5. Payment timing and rounding mode.
6. Expected value and tolerance.
7. Unsupported edge cases or known differences.
8. Review date.

The fixture is suitable for conformance only when the source and public
behavior are independently documented. Implementation-specific constants,
private test helpers and output-only test names are not independent evidence.
