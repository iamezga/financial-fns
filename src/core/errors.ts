/** Stable public error codes returned by strict financial APIs. */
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
 */
export class FinancialError extends Error {
	readonly code: FinancialErrorCode
	readonly details: Readonly<Record<string, unknown>>

	constructor(
		code: FinancialErrorCode,
		message: string,
		details: Readonly<Record<string, unknown>> = {},
	) {
		super(message)
		this.name = 'FinancialError'
		this.code = code
		this.details = details
	}
}
