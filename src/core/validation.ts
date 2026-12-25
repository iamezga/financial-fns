import { DecimalLike } from './decimal'
import { FinancialError } from './errors'

/**
 * Throws when a decimal-like value is not finite.
 * @param value Value to validate.
 * @param code Error code to use for the validation failure.
 * @param name Human-readable field name included in error details.
 */
export const assertFiniteNumber = (
	value: DecimalLike,
	code: 'INVALID_NUMBER' | 'INVALID_RATE' | 'INVALID_PERIOD' = 'INVALID_NUMBER',
	name = 'value',
): void => {
	const numberValue =
		typeof value === 'bigint'
			? Number(value)
			: typeof value === 'string'
				? Number(value)
				: value instanceof Object && 'toNumber' in value
					? value.toNumber()
					: value

	if (typeof numberValue !== 'number' || !Number.isFinite(numberValue)) {
		throw new FinancialError(code, `${name} must be a finite number`, {
			[name]: value,
		})
	}
}

/**
 * Throws when a value is not a positive integer.
 * @param value Period or integer count to validate.
 * @param name Human-readable field name included in error details.
 */
export const assertPositiveInteger = (
	value: DecimalLike,
	name = 'value',
): void => {
	assertFiniteNumber(value, 'INVALID_PERIOD', name)
	const numberValue =
		typeof value === 'bigint'
			? Number(value)
			: typeof value === 'string'
				? Number(value)
				: value instanceof Object && 'toNumber' in value
					? value.toNumber()
					: value
	if (
		typeof numberValue !== 'number' ||
		!Number.isSafeInteger(numberValue) ||
		numberValue < 1
	) {
		throw new FinancialError(
			'INVALID_PERIOD',
			`${name} must be a positive integer`,
			{ [name]: value },
		)
	}
}

/**
 * Throws when a financial rate is not finite or is at or below -1.
 * @param rate Rate to validate.
 * @param name Human-readable field name included in error details.
 */
export const assertRateAboveMinusOne = (
	rate: DecimalLike,
	name = 'rate',
): void => {
	assertFiniteNumber(rate, 'INVALID_RATE', name)
	const numberValue =
		typeof rate === 'bigint'
			? Number(rate)
			: typeof rate === 'string'
				? Number(rate)
				: rate instanceof Object && 'toNumber' in rate
					? rate.toNumber()
					: rate
	if (typeof numberValue !== 'number' || numberValue <= -1) {
		throw new FinancialError(
			'INVALID_RATE',
			`${name} must be greater than -1`,
			{ [name]: rate },
		)
	}
}

/**
 * Throws when a cash-flow array is empty or contains a non-finite value.
 * @param cashFlow Cash-flow values to validate.
 */
export const assertCashFlow = (cashFlow: readonly number[]): void => {
	if (cashFlow.length === 0) {
		throw new FinancialError('EMPTY_CASH_FLOW', 'Cash flow cannot be empty')
	}
	cashFlow.forEach((value, index) => {
		assertFiniteNumber(value, 'INVALID_NUMBER', `cashFlow[${index}]`)
	})
}

/**
 * Throws when a date is missing or invalid.
 * @param date Date to validate.
 * @param name Human-readable field name included in error details.
 */
export const assertDate = (date: Date, name = 'date'): void => {
	if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
		throw new FinancialError('INVALID_DATE', `${name} must be a valid Date`, {
			[name]: date,
		})
	}
}

/**
 * Throws when dates are invalid, descending or duplicated.
 * @param dates Ascending date series to validate.
 */
export const assertAscendingDates = (dates: readonly Date[]): void => {
	dates.forEach((date, index) => assertDate(date, `dates[${index}]`))
	for (let index = 1; index < dates.length; index += 1) {
		if (dates[index].getTime() < dates[index - 1].getTime()) {
			throw new FinancialError(
				'DATES_NOT_ASCENDING',
				'Dates must be in ascending order',
				{ index },
			)
		}
		if (dates[index].getTime() === dates[index - 1].getTime()) {
			throw new FinancialError(
				'DATES_NOT_ASCENDING',
				'Duplicate dates are not allowed',
				{ index },
			)
		}
	}
}
