import { Decimal } from '../core/decimal'
import { round } from './round'
/**
 * Counts elapsed days between two dates including their time components.
 * The result is rounded to two decimal places by the library-compatible API.
 * @param from Starting date.
 * @param to Ending date.
 * @param abs When `true`, returns the absolute day count.
 * @returns The elapsed day count, or `NaN` for invalid dates.
 * @example
 * Return 3.15 (days)
 */
export const dayCountByDateTime = (
	from: Date,
	to: Date,
	abs: boolean = false,
): number => {
	if (
		!(from instanceof Date) ||
		!(to instanceof Date) ||
		!Number.isFinite(from.getTime()) ||
		!Number.isFinite(to.getTime())
	) {
		return NaN
	}
	const difference = round(
		new Decimal(to.getTime())
			.minus(from.getTime())
			.div(1000 * 60 * 60 * 24)
			.toNumber(),
	)
	return abs ? Math.abs(difference) : difference
}
