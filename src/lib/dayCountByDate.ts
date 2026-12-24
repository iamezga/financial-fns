import { Decimal } from '../core/decimal'
import { round } from './round'
/**
 * Counts whole elapsed calendar days between two dates.
 * The input dates are copied and normalized to UTC midnight; neither date is mutated.
 * @param from Starting date.
 * @param to Ending date.
 * @param abs When `true`, returns the absolute day count.
 * @returns An integer day count, or `NaN` for invalid dates.
 */
export const dayCountByDate = (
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
	const normalizedFrom = new Date(from.getTime())
	const normalizedTo = new Date(to.getTime())
	const difference = round(
		new Decimal(normalizedTo.setUTCHours(0, 0, 0, 0))
			.minus(new Decimal(normalizedFrom.setUTCHours(0, 0, 0, 0)))
			.div(1000 * 60 * 60 * 24)
			.toNumber(),
		0,
	)
	return abs ? Math.abs(difference) : difference
}
