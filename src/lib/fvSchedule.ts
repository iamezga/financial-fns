import { Decimal } from '../core/decimal'
import { assertFiniteNumber } from '../core/validation'

/**
 * ### Future value (applying a series of compound interest rates)
 *
 * **Excel**:
 * - =FVSCHEDULE (English)
 * - =VF.PLAN (Spanish)
 *
 * Returns the future value of an initial principal after applying a series
 * of compound interest rates. Use FVSCHEDULE to calculate the future value of an
 * investment with a variable or adjustable rate.
 *- Reference: [Microsoft Support - FVSCHEDULE Function](https://support.microsoft.com/en-us/office/fvschedule-function-bec29522-bd87-4082-bab9-a241f3fb251d)
 *
 * @param principal The present value
 * @param schedule Array of interest rates to apply.
 * @returns The future value, or `NaN` for an empty, non-array or invalid schedule.
 * @example
 * ```ts
 * const principal = 1 //investment
 * const schedule = [0.02, 0.05, 0.03]
 * const FV_FinancialFns = fvSchedule(principal, schedule) // 1.10313
 * const FV_Excel = 1.10313
 * ```
 */
export const fvSchedule = (
	principal: number,
	schedule: readonly number[],
): number => {
	if (!Array.isArray(schedule) || !schedule.length) {
		return NaN
	}

	try {
		assertFiniteNumber(principal, 'INVALID_NUMBER', 'principal')
		let futureValue = new Decimal(principal)
		for (let i = 0; i < schedule.length; i++) {
			assertFiniteNumber(schedule[i], 'INVALID_NUMBER', `schedule[${i}]`)
			futureValue = futureValue.mul(1 + schedule[i])
		}
		const result = futureValue.toNumber()
		return Number.isFinite(result) ? result : NaN
	} catch {
		return NaN
	}
}
