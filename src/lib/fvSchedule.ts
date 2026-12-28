import { Decimal } from '../core/decimal'
import { assertFiniteNumber } from '../core/validation'

/**
 * ### Future value (applying a series of compound interest rates)
 *
 * Calculates the future value of principal after applying a sequence of
 * period-specific decimal rates. Use this for variable-rate projections,
 * but record each period and rate explicitly.
 *
 * @param principal The present value
 * @param schedule Array of interest rates to apply.
 * @returns The future value, or `NaN` for an empty, non-array or invalid schedule.
 * @example
 * ```ts
 * // Apply 2%, 5% and 3% successively to the same principal.
 * fvSchedule(336, [0.02, 0.05, 0.03]) // 370.65168
 * ```
 * Excel compatibility: `=FVSCHEDULE(principal, schedule)` or `=VF.PLAN(...)`
 * can verify an explicitly configured fixture.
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
