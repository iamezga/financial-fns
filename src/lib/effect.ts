import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber, assertPositiveInteger } from '../core/validation'

/**
 * Calculates the effective annual interest rate for a nominal rate and
 * compounding periods per year.
 * Excel: `EFFECT`; Spanish: `INT.EFECTIVO`.
 * @param rate Nominal annual decimal interest rate. It must be finite and greater than zero.
 * @param nPeriods Positive integer number of compounding periods per year.
 * @returns The effective annual rate, or `NaN` for invalid inputs.
 * @example
 * ```ts
 * effect(0.1, 12)
 * ```
 * @see https://support.microsoft.com/en-us/office/effect-function-910d4e4c-79e2-4009-95e6-507e04f11bc4
 */
export const effect = (rate: number, nPeriods: number): number => {
	try {
		assertFiniteNumber(rate, 'INVALID_RATE', 'rate')
		if (rate <= 0) {
			throw new FinancialError(
				'INVALID_RATE',
				'rate must be greater than zero',
				{ rate },
			)
		}
		assertPositiveInteger(nPeriods, 'nPeriods')
		return new Decimal(new Decimal(rate).div(nPeriods).add(1))
			.pow(nPeriods)
			.minus(1)
			.toNumber()
	} catch {
		return NaN
	}
}
