import { Decimal } from '../core/decimal'
import { assertFiniteNumber } from '../core/validation'

/**
 * Rounds a finite number to a fixed number of decimal places.
 * @param num Finite number to round.
 * @param places Non-negative integer number of decimal places. Defaults to 2.
 * @returns The rounded number, or `NaN` for non-finite values or invalid places.
 * @example
 * ```ts
 * round(135.155555, 2)
 * ```
 */
export const round = (num: number, places: number = 2): number => {
	try {
		assertFiniteNumber(num, 'INVALID_NUMBER', 'num')
		assertFiniteNumber(places, 'INVALID_PERIOD', 'places')
		if (!Number.isSafeInteger(places) || places < 0) {
			return NaN
		}
		return new Decimal(num).toDecimalPlaces(places).toNumber()
	} catch {
		return NaN
	}
}
