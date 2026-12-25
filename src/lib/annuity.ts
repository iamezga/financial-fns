import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber } from '../core/validation'

/** `0` selects end-of-period payments; `1` selects beginning-of-period payments. */
export type DueDate = 0 | 1

/**
 * Validates shared annuity arguments.
 * @throws {FinancialError} When rate, periods or payment timing are invalid.
 */
export const assertAnnuityArguments = (
	rate: number,
	totalPeriods: number,
	dueDateType: number,
): void => {
	assertFiniteNumber(rate, 'INVALID_RATE', 'rate')
	if (rate <= -1) {
		throw new FinancialError('INVALID_RATE', 'rate must be greater than -1', {
			rate,
		})
	}
	assertFiniteNumber(totalPeriods, 'INVALID_PERIOD', 'totalPeriods')
	if (!Number.isInteger(totalPeriods) || totalPeriods < 1) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'totalPeriods must be a positive integer',
			{ totalPeriods },
		)
	}
	if (dueDateType !== 0 && dueDateType !== 1) {
		throw new FinancialError('INVALID_NUMBER', 'dueDateType must be 0 or 1', {
			dueDateType,
		})
	}
}

/**
 * Calculates the periodic payment from present value and optional future value.
 * @returns The constant payment per period.
 * @throws {FinancialError} When a shared annuity argument is invalid.
 */
export const paymentAtPeriod = (
	rate: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number,
	dueDateType: DueDate,
): number => {
	assertAnnuityArguments(rate, totalPeriods, dueDateType)
	assertFiniteNumber(presentValue, 'INVALID_NUMBER', 'presentValue')
	assertFiniteNumber(futureValue, 'INVALID_NUMBER', 'futureValue')

	if (rate === 0) {
		return -new Decimal(presentValue)
			.add(futureValue)
			.div(totalPeriods)
			.toNumber()
	}

	const rateDecimal = new Decimal(rate)
	const growth = rateDecimal.add(1).pow(totalPeriods)
	const dueFactor = dueDateType === 1 ? rateDecimal.add(1) : new Decimal(1)
	return -new Decimal(presentValue)
		.mul(growth)
		.add(futureValue)
		.mul(rateDecimal)
		.div(growth.minus(1).mul(dueFactor))
		.toNumber()
}
