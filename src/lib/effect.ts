import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber, assertPositiveInteger } from '../core/validation'

/**
 * ### Effective annual interest rate
 * Returns the effective annual interest rate, given the
 * nominal annual interest rate and the number of compounding periods per year.
 * **Excel**:
 * - =EFFECT (English)
 * - =INT.EFECTIVO (Spanish)
 *
 * ### Reference: [Microsoft Support - EFFECT Function](https://support.microsoft.com/en-us/office/effect-function-910d4e4c-79e2-4009-95e6-507e04f11bc4)
 * @param rate Nominal annual interest rate, greater than zero.
 * @param nPeriods Number of compounding periods per year, at least one.
 * @returns The effective annual rate, or `NaN` for invalid inputs.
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
