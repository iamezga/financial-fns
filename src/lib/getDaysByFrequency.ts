import { Frequency } from '../types'

/**
 * Returns the approximate number of days represented by a frequency code.
 * @param frequency Frequency code: 7, 14, 1, 2, 3, 4, 6 or 12.
 * @returns The approximate day count, or `NaN` for an unsupported code.
 * @example
 * weekly: 7,
 * biWeekly: 14,
 * monthly: 1,
 * everyTwoMonths: 2,
 * everyThreeMonths: 3,
 * everyFourMonths: 4,
 * everySixMonths: 6,
 * yearly: 12,
 */
export const getDaysByFrequency = (frequency: Frequency): number => {
	switch (frequency) {
		case 7:
			return frequency
		case 14:
			return 14
		case 1:
		case 2:
		case 3:
		case 4:
		case 6:
		case 12:
			return frequency * 30
		default:
			// Incorrect frequency
			return NaN
	}
}
