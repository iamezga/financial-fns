# Deprecation policy

This policy applies to public package exports, function signatures, result
types, options and runtime support.

## When deprecation is appropriate

Deprecate a public surface only when there is an approved replacement or a
documented migration path that preserves user choice. Avoid deprecation when a
bug or documentation issue can be corrected without changing the public contract.

No public symbol is deprecated merely because a strict or newer API exists. The
existing 1.x compatibility API remains supported unless a separate major
migration is approved.

## Required stages

1. **Proposal**
   - Record the affected surface and replacement.
   - Identify affected callers, semver impact and migration behavior.
   - Confirm whether the change is additive, major or removal-only.
2. **Notice**
   - Add JSDoc `@deprecated` metadata only when a public declaration is actually
     deprecated.
   - Update this policy and the API stability table.
   - Add migration examples and explain the compatibility period.
   - Run API Extractor and retain the reviewed API snapshot.
3. **Maintenance**
   - Keep the deprecated surface working according to its existing contract.
   - Do not silently change formulas or return types.
   - Fix security and compatibility defects that affect deprecated users.
4. **Removal**
   - Removal is a major-release decision.
   - The migration and removal are documented before release.
   - Update all README, JSDoc, declarations and API report entries.
   - Regenerate and review package smoke coverage.

## Minimum notice

Use the longest of the approved project's required release notice and one
published minor or major release cycle. The notice must include:

- The deprecation start version
- The replacement or migration option
- The final removal target
- Signature and behavior differences
- Legacy behavior, if it remains available
- The migration test or validation path

No removal date or replacement behavior may be inferred without an approved
release decision.
