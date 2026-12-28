import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber, assertPositiveInteger } from '../core/validation'

/**
 * Calculates the effective annual interest rate for a nominal annual decimal
 * rate and a number of compounding periods per year. For example, `0.10`
 * represents 10% nominal annually.
 * @param rate Nominal annual decimal interest rate. It must be finite and greater than zero.
 * @param nPeriods Positive integer number of compounding periods per year.
 * @returns The effective annual rate, or `NaN` for invalid inputs.
 * @example
 * ```ts
 * // 10% nominal annual rate compounded monthly.
 * effect(0.1, 12) // 0.10471306744129724
 * ```
 * Excel compatibility: `=EFFECT(0.1,12)` or `=INT.EFECTIVO(0.1,12)` can verify
 * the result when the conventions match.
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
