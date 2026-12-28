/** Readonly public metadata attached to a structured financial error. */
export type FinancialErrorDetails = Readonly<Record<string, unknown>>

/**
 * Stable public error codes returned by strict financial APIs.
 *
 * Codes identify the validation or solver failure category; callers should not
 * parse the human-readable `message` to select behavior.
 */
export type FinancialErrorCode =
	| 'EMPTY_CASH_FLOW'
	| 'MISMATCHED_LENGTHS'
	| 'INVALID_DATE'
	| 'DATES_NOT_ASCENDING'
	| 'INVALID_RATE'
	| 'INVALID_PERIOD'
	| 'INVALID_NUMBER'
	| 'NO_ROOT'
	| 'MULTIPLE_ROOTS'
	| 'MAX_ITERATIONS'
	| 'INVALID_LOCALE'
	| 'INVALID_CURRENCY'
	| 'INVALID_SCALE'
	| 'INVALID_ROUNDING_MODE'
	| 'INVALID_OPTION'

/**
 * Structured error thrown for invalid financial domains and solver states.
 *
 * The `code` is the stable programmatic category and `details` contains only
 * caller-facing field values or lengths relevant to the failure.
 */
export class FinancialError extends Error {
	readonly code: FinancialErrorCode
	readonly details: FinancialErrorDetails

	constructor(
		code: FinancialErrorCode,
		message: string,
		details: FinancialErrorDetails = {},
	) {
		super(message)
		this.name = 'FinancialError'
		this.code = code
		this.details = details
	}
}
