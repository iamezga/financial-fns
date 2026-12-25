import { LastDateOfMonth } from '../types'

/**
 * Returns the last calendar day of a month.
 * @param month Zero-based month index from 0 through 11.
 * @param year Four-digit Gregorian year used to account for leap years.
 * @returns 28, 29, 30 or 31 for a valid month and year.
 */
export const getLastDateOfMonth = (
	month: number,
	year: number,
): LastDateOfMonth => {
	const date = new Date(year, month + 1, 0)
	return <LastDateOfMonth>date.getDate()
}
