import { Decimal } from '../core/decimal'
import { assertFiniteNumber } from '../core/validation'

/**
 * Round a number (default places = 2)
 * @param num Number to round.
 * @param places Non-negative integer number of decimal places.
 * @returns The rounded number, or `NaN` for invalid inputs.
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
